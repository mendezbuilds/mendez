import { NextRequest, NextResponse } from "next/server";
import {
  broadcastChatEvent,
  CHAT_BUCKET,
  getServiceSupabase,
  mapMessage,
  mapThread,
  randomToken,
  sanitizeFileName,
  timingSafeEqualStr,
} from "@/lib/chat-server";

export const runtime = "nodejs";
export const maxDuration = 30;

interface TelegramMessage {
  message_id?: number;
  chat?: { id?: number | string };
  text?: string;
  caption?: string;
  reply_to_message?: { message_id?: number; text?: string; caption?: string };
  photo?: Array<{ file_id?: string; file_size?: number }>;
  document?: { file_id?: string; file_name?: string; mime_type?: string; file_size?: number };
}

async function mirrorTelegramFileToStorage(
  svc: NonNullable<ReturnType<typeof getServiceSupabase>>,
  botToken: string,
  threadId: string,
  fileId: string,
  fallbackName: string,
  mimeType: string
): Promise<{ url: string; name: string; type: string } | null> {
  try {
    const infoRes = await fetch(`https://api.telegram.org/bot${botToken}/getFile?file_id=${encodeURIComponent(fileId)}`);
    const infoJson = (await infoRes.json()) as { ok?: boolean; result?: { file_path?: string } };
    const filePath = infoJson.result?.file_path;
    if (!infoJson.ok || !filePath) return null;

    const dlRes = await fetch(`https://api.telegram.org/file/bot${botToken}/${filePath}`);
    if (!dlRes.ok) return null;
    const buffer = Buffer.from(await dlRes.arrayBuffer());
    if (buffer.length > 5 * 1024 * 1024) return null;

    const name = sanitizeFileName(fallbackName);
    const storagePath = `${threadId}/${Date.now()}-${name}`;
    const { data, error } = await svc.storage
      .from(CHAT_BUCKET)
      .upload(storagePath, buffer, { contentType: mimeType, upsert: false });
    if (error) return null;
    const { data: pub } = svc.storage.from(CHAT_BUCKET).getPublicUrl(data.path);
    return { url: pub.publicUrl, name, type: mimeType };
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const expectedSecret = (process.env.TELEGRAM_WEBHOOK_SECRET || "").trim();
  const botToken = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
  const allowedChatId = (process.env.TELEGRAM_CHAT_ID || "").trim();

  if (!expectedSecret || !botToken || !allowedChatId) {
    return NextResponse.json({ ok: false, error: "Telegram webhook not configured." }, { status: 503 });
  }

  const incomingSecret = req.headers.get("x-telegram-bot-api-secret-token") || "";
  if (!timingSafeEqualStr(incomingSecret, expectedSecret)) {
    return NextResponse.json({ ok: false, error: "Forbidden." }, { status: 403 });
  }

  let update: { message?: TelegramMessage } = {};
  try {
    update = (await req.json()) as typeof update;
  } catch {
    return NextResponse.json({ ok: true });
  }

  const msg = update.message;
  if (!msg || String(msg.chat?.id ?? "") !== allowedChatId) {
    return NextResponse.json({ ok: true });
  }

  const svc = getServiceSupabase();
  if (!svc) return NextResponse.json({ ok: true });

  // Match thread by reply_to_message.message_id first, then fall back to most recently active open thread
  let threadRow: Record<string, unknown> | null = null;
  const replyToId = msg.reply_to_message?.message_id;

  if (replyToId) {
    const { data: linkedMsg } = await svc
      .from("chat_messages")
      .select("thread_id")
      .eq("telegram_message_id", replyToId)
      .maybeSingle();
    if (linkedMsg?.thread_id) {
      const { data: t } = await svc
        .from("chat_threads")
        .select("*")
        .eq("id", linkedMsg.thread_id)
        .maybeSingle();
      threadRow = t || null;
    }
  }

  if (!threadRow) {
    const { data: latest } = await svc
      .from("chat_threads")
      .select("*")
      .eq("status", "open")
      .order("last_message_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    threadRow = latest || null;
  }

  if (!threadRow) {
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: allowedChatId,
        text: "No active website chat thread found to reply to.",
      }),
    });
    return NextResponse.json({ ok: true });
  }

  const threadId = String(threadRow.id);
  const bodyText = String(msg.text || msg.caption || "").trim().slice(0, 3000);
  let uploaded: { url: string; name: string; type: string } | null = null;

  if (msg.photo && msg.photo.length > 0) {
    const best = msg.photo[msg.photo.length - 1];
    if (best.file_id) {
      uploaded = await mirrorTelegramFileToStorage(svc, botToken, threadId, best.file_id, "photo.jpg", "image/jpeg");
    }
  } else if (msg.document?.file_id) {
    uploaded = await mirrorTelegramFileToStorage(
      svc,
      botToken,
      threadId,
      msg.document.file_id,
      msg.document.file_name || "file",
      msg.document.mime_type || "application/octet-stream"
    );
  }

  if (!bodyText && !uploaded) {
    return NextResponse.json({ ok: true });
  }

  const now = new Date().toISOString();
  const msgId = `msg_${randomToken(8)}`;
  const { data: inserted } = await svc
    .from("chat_messages")
    .insert({
      id: msgId,
      thread_id: threadId,
      sender: "mendez",
      body: bodyText,
      attachment_url: uploaded?.url || "",
      attachment_name: uploaded?.name || "",
      attachment_type: uploaded?.type || "",
      telegram_message_id: msg.message_id || null,
      created_at: now,
    })
    .select("*")
    .single();

  if (!inserted) return NextResponse.json({ ok: true });

  const preview = (bodyText || (uploaded ? `Mendez sent ${uploaded.name}` : "")).slice(0, 140);
  const { data: updatedThread } = await svc
    .from("chat_threads")
    .update({
      unread_for_admin: 0,
      unread_for_visitor: Number(threadRow.unread_for_visitor || 0) + 1,
      last_message_preview: preview,
      last_message_at: now,
      updated_at: now,
    })
    .eq("id", threadId)
    .select("*")
    .single();

  const message = mapMessage(inserted);
  const thread = updatedThread ? mapThread(updatedThread) : mapThread(threadRow);
  const secretToken = String(threadRow.secret_token || "");

  await Promise.all([
    broadcastChatEvent(`chat:${threadId}:${secretToken}`, "message", { message }),
    broadcastChatEvent("chat:admin-inbox", "message", { thread, message }),
  ]);

  return NextResponse.json({ ok: true });
}
