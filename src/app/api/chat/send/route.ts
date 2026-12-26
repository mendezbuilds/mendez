import { NextRequest, NextResponse } from "next/server";
import {
  broadcastChatEvent,
  forwardVisitorMessageToTelegram,
  getServiceSupabase,
  mapMessage,
  mapThread,
  randomToken,
  timingSafeEqualStr,
  uploadChatFile,
} from "@/lib/chat-server";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  const svc = getServiceSupabase();
  if (!svc) {
    return NextResponse.json(
      { error: "Live chat backend is not configured yet (missing SUPABASE_SERVICE_ROLE_KEY)." },
      { status: 503 }
    );
  }

  const contentType = req.headers.get("content-type") || "";
  let threadId = "";
  let secretToken = "";
  let bodyText = "";
  let visitorName = "";
  let visitorContact = "";
  let sourcePage = "/";
  let file: File | null = null;

  if (contentType.includes("multipart/form-data")) {
    const fd = await req.formData();
    threadId = String(fd.get("threadId") || "").trim();
    secretToken = String(fd.get("secretToken") || "").trim();
    bodyText = String(fd.get("body") || "").trim().slice(0, 3000);
    visitorName = String(fd.get("visitorName") || "").trim().slice(0, 80);
    visitorContact = String(fd.get("visitorContact") || "").trim().slice(0, 120);
    sourcePage = String(fd.get("sourcePage") || "/").trim().slice(0, 120);
    const maybeFile = fd.get("file");
    if (maybeFile instanceof File && maybeFile.size > 0) file = maybeFile;
  } else {
    let json: Record<string, unknown> = {};
    try {
      json = (await req.json()) as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }
    threadId = String(json.threadId || "").trim();
    secretToken = String(json.secretToken || "").trim();
    bodyText = String(json.body || "").trim().slice(0, 3000);
    visitorName = String(json.visitorName || "").trim().slice(0, 80);
    visitorContact = String(json.visitorContact || "").trim().slice(0, 120);
    sourcePage = String(json.sourcePage || "/").trim().slice(0, 120);
  }

  if (!threadId || !secretToken) {
    return NextResponse.json({ error: "Missing chat session credentials." }, { status: 401 });
  }
  if (!bodyText && !file) {
    return NextResponse.json({ error: "Type a message or attach a file first." }, { status: 400 });
  }

  const { data: threadRow } = await svc
    .from("chat_threads")
    .select("*")
    .eq("id", threadId)
    .maybeSingle();

  if (!threadRow || !timingSafeEqualStr(String(threadRow.secret_token || ""), secretToken)) {
    return NextResponse.json({ error: "Invalid chat session." }, { status: 403 });
  }

  let uploaded: { url: string; name: string; type: string } | null = null;
  if (file) {
    try {
      uploaded = await uploadChatFile(svc, threadId, file);
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "File upload failed." },
        { status: 400 }
      );
    }
  }

  const msgId = `msg_${randomToken(8)}`;
  const now = new Date().toISOString();

  const { data: insertedMsg, error: msgErr } = await svc
    .from("chat_messages")
    .insert({
      id: msgId,
      thread_id: threadId,
      sender: "visitor",
      body: bodyText,
      attachment_url: uploaded?.url || "",
      attachment_name: uploaded?.name || "",
      attachment_type: uploaded?.type || "",
      created_at: now,
    })
    .select("*")
    .single();

  if (msgErr || !insertedMsg) {
    return NextResponse.json(
      { error: msgErr?.message || "Failed to send message." },
      { status: 500 }
    );
  }

  const nextName = visitorName || String(threadRow.visitor_name || "");
  const nextContact = visitorContact || String(threadRow.visitor_contact || "");
  const nextUnread = Number(threadRow.unread_for_admin || 0) + 1;
  const preview = (bodyText || (uploaded ? `Sent ${uploaded.name}` : "")).slice(0, 140);

  const { data: updatedThread } = await svc
    .from("chat_threads")
    .update({
      visitor_name: nextName,
      visitor_contact: nextContact,
      source_page: sourcePage || String(threadRow.source_page || "/"),
      status: "open",
      unread_for_admin: nextUnread,
      last_message_preview: preview,
      last_message_at: now,
      updated_at: now,
    })
    .eq("id", threadId)
    .select("*")
    .single();

  const message = mapMessage(insertedMsg);
  const thread = updatedThread ? mapThread(updatedThread) : mapThread(threadRow);

  // Push live over Supabase Realtime Broadcast to BOTH the visitor's private channel & Studio Live Inbox
  await Promise.all([
    broadcastChatEvent(`chat:${threadId}:${secretToken}`, "message", { message }),
    broadcastChatEvent("chat:admin-inbox", "message", { thread, message }),
  ]);

  // Forward instantaneously to Mendez's Telegram bot so he can swipe-reply from his phone
  const tgMsgId = await forwardVisitorMessageToTelegram({
    threadId,
    visitorName: nextName,
    visitorContact: nextContact,
    sourcePage: thread.sourcePage,
    body: bodyText,
    attachmentUrl: uploaded?.url,
    attachmentName: uploaded?.name,
    attachmentType: uploaded?.type,
  });

  if (tgMsgId) {
    await svc
      .from("chat_messages")
      .update({ telegram_message_id: tgMsgId })
      .eq("id", msgId);
  }

  return NextResponse.json({ ok: true, message, thread });
}
