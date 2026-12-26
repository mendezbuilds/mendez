import crypto from "node:crypto";
import { NextRequest } from "next/server";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { ChatMessage, ChatThread } from "./types";

export const CHAT_BUCKET = "chat-uploads";
export const MAX_CHAT_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
export const ALLOWED_CHAT_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "application/pdf",
  "text/plain",
]);

export function getServiceSupabase(): SupabaseClient | null {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !serviceKey || url.includes("your-supabase-url")) return null;
  return createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export function timingSafeEqualStr(a: string, b: string): boolean {
  if (!a || !b) return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function verifyStudioAdmin(req: NextRequest): Promise<boolean> {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
  const anon = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "").trim();
  if (!url || !anon || url.includes("your-supabase-url")) return false;
  const auth = req.headers.get("authorization") || "";
  const token = auth.toLowerCase().startsWith("bearer ") ? auth.slice(7).trim() : "";
  if (!token) return false;
  const client = createClient(url, anon, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.getUser(token);
  return !error && Boolean(data.user);
}

export function mapThread(row: Record<string, unknown>): ChatThread {
  return {
    id: String(row.id || ""),
    visitorName: String(row.visitor_name || ""),
    visitorContact: String(row.visitor_contact || ""),
    sourcePage: String(row.source_page || "/"),
    status: row.status === "closed" ? "closed" : "open",
    unreadForAdmin: Number(row.unread_for_admin || 0),
    unreadForVisitor: Number(row.unread_for_visitor || 0),
    lastMessagePreview: String(row.last_message_preview || ""),
    lastMessageAt: String(row.last_message_at || row.created_at || new Date().toISOString()),
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

export function mapMessage(row: Record<string, unknown>): ChatMessage {
  return {
    id: String(row.id || ""),
    threadId: String(row.thread_id || ""),
    sender: row.sender === "mendez" ? "mendez" : "visitor",
    body: String(row.body || ""),
    attachmentUrl: row.attachment_url ? String(row.attachment_url) : undefined,
    attachmentName: row.attachment_name ? String(row.attachment_name) : undefined,
    attachmentType: row.attachment_type ? String(row.attachment_type) : undefined,
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

export function randomToken(bytes = 24): string {
  return crypto.randomBytes(bytes).toString("hex");
}

export function sanitizeFileName(name: string): string {
  const base = name.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/-+/g, "-").slice(-64);
  return base || "attachment";
}

/**
 * Sends a real-time Broadcast event over Supabase Realtime REST API so both the visitor's
 * private browser drawer and Studio Live Inbox update in <1s without anon DB table reads.
 */
export async function broadcastChatEvent(
  topic: string,
  event: string,
  payload: Record<string, unknown>
): Promise<void> {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim().replace(/\/$/, "");
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !serviceKey) return;
  try {
    await fetch(`${url}/realtime/v1/api/broadcast`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`,
      },
      body: JSON.stringify({
        messages: [{ topic, event, payload }],
      }),
    });
  } catch {
    // Non-fatal: clients also have lightweight fallback sync
  }
}

export async function forwardVisitorMessageToTelegram(opts: {
  threadId: string;
  visitorName: string;
  visitorContact: string;
  sourcePage: string;
  body: string;
  attachmentUrl?: string;
  attachmentName?: string;
  attachmentType?: string;
}): Promise<number | null> {
  const token = (process.env.TELEGRAM_BOT_TOKEN || "").trim();
  const chatId = (process.env.TELEGRAM_CHAT_ID || "").trim();
  if (!token || !chatId) return null;

  const headerLines = [
    `[MENDEZ LIVE CHAT · ${opts.threadId.slice(-6).toUpperCase()}]`,
    opts.visitorName ? `From: ${opts.visitorName}` : "From: Visitor",
    opts.visitorContact ? `Contact: ${opts.visitorContact}` : "",
    opts.sourcePage ? `Page: ${opts.sourcePage}` : "",
  ].filter(Boolean);

  const caption = [
    ...headerLines,
    "",
    opts.body || (opts.attachmentName ? `(Sent file: ${opts.attachmentName})` : "(New message)"),
    "",
    "Swipe-reply to this message to answer live on mendezbuilds.xyz.",
  ].join("\n");

  try {
    const isImage = Boolean(opts.attachmentUrl && opts.attachmentType?.startsWith("image/"));
    if (opts.attachmentUrl && isImage) {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendPhoto`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          photo: opts.attachmentUrl,
          caption: caption.slice(0, 1024),
        }),
      });
      const json = (await res.json()) as { ok?: boolean; result?: { message_id?: number } };
      if (json.ok && json.result?.message_id) return json.result.message_id;
    } else if (opts.attachmentUrl) {
      const res = await fetch(`https://api.telegram.org/bot${token}/sendDocument`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          document: opts.attachmentUrl,
          caption: caption.slice(0, 1024),
        }),
      });
      const json = (await res.json()) as { ok?: boolean; result?: { message_id?: number } };
      if (json.ok && json.result?.message_id) return json.result.message_id;
    }

    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: caption.slice(0, 4000),
      }),
    });
    const json = (await res.json()) as { ok?: boolean; result?: { message_id?: number } };
    return json.ok && json.result?.message_id ? json.result.message_id : null;
  } catch {
    return null;
  }
}

export async function uploadChatFile(
  svc: SupabaseClient,
  threadId: string,
  file: File
): Promise<{ url: string; name: string; type: string }> {
  if (!ALLOWED_CHAT_MIMES.has(file.type)) {
    throw new Error("Unsupported file type. Upload an image (JPG, PNG, WebP, GIF), PDF, or TXT file.");
  }
  if (file.size > MAX_CHAT_FILE_BYTES) {
    throw new Error("File is too large. Maximum attachment size is 5 MB.");
  }
  const safeName = sanitizeFileName(file.name || "file");
  const path = `${threadId}/${Date.now()}-${safeName}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  const { data, error } = await svc.storage
    .from(CHAT_BUCKET)
    .upload(path, buffer, {
      contentType: file.type,
      cacheControl: "3600",
      upsert: false,
    });
  if (error) throw error;
  const { data: pub } = svc.storage.from(CHAT_BUCKET).getPublicUrl(data.path);
  return { url: pub.publicUrl, name: safeName, type: file.type };
}
