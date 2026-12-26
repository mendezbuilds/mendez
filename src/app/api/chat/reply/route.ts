import { NextRequest, NextResponse } from "next/server";
import {
  broadcastChatEvent,
  getServiceSupabase,
  mapMessage,
  mapThread,
  randomToken,
  uploadChatFile,
  verifyStudioAdmin,
} from "@/lib/chat-server";

export const runtime = "nodejs";
export const maxDuration = 30;

export async function POST(req: NextRequest) {
  if (!(await verifyStudioAdmin(req))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const svc = getServiceSupabase();
  if (!svc) {
    return NextResponse.json({ error: "Missing SUPABASE_SERVICE_ROLE_KEY." }, { status: 503 });
  }

  const contentType = req.headers.get("content-type") || "";
  let threadId = "";
  let bodyText = "";
  let file: File | null = null;

  if (contentType.includes("multipart/form-data")) {
    const fd = await req.formData();
    threadId = String(fd.get("threadId") || "").trim();
    bodyText = String(fd.get("body") || "").trim().slice(0, 3000);
    const maybeFile = fd.get("file");
    if (maybeFile instanceof File && maybeFile.size > 0) file = maybeFile;
  } else {
    const json = (await req.json()) as { threadId?: string; body?: string };
    threadId = String(json.threadId || "").trim();
    bodyText = String(json.body || "").trim().slice(0, 3000);
  }

  if (!threadId || (!bodyText && !file)) {
    return NextResponse.json({ error: "Thread ID and message or file are required." }, { status: 400 });
  }

  const { data: threadRow } = await svc
    .from("chat_threads")
    .select("*")
    .eq("id", threadId)
    .maybeSingle();

  if (!threadRow) {
    return NextResponse.json({ error: "Chat thread not found." }, { status: 404 });
  }

  let uploaded: { url: string; name: string; type: string } | null = null;
  if (file) {
    try {
      uploaded = await uploadChatFile(svc, threadId, file);
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Upload failed." },
        { status: 400 }
      );
    }
  }

  const msgId = `msg_${randomToken(8)}`;
  const now = new Date().toISOString();

  const { data: inserted, error: msgErr } = await svc
    .from("chat_messages")
    .insert({
      id: msgId,
      thread_id: threadId,
      sender: "mendez",
      body: bodyText,
      attachment_url: uploaded?.url || "",
      attachment_name: uploaded?.name || "",
      attachment_type: uploaded?.type || "",
      created_at: now,
    })
    .select("*")
    .single();

  if (msgErr || !inserted) {
    return NextResponse.json(
      { error: msgErr?.message || "Could not send reply." },
      { status: 500 }
    );
  }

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

  return NextResponse.json({ ok: true, message, thread });
}
