import { NextRequest, NextResponse } from "next/server";
import {
  getServiceSupabase,
  mapMessage,
  mapThread,
  randomToken,
  timingSafeEqualStr,
} from "@/lib/chat-server";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const svc = getServiceSupabase();
  if (!svc) {
    return NextResponse.json(
      {
        error:
          "Live chat backend needs SUPABASE_SERVICE_ROLE_KEY in Vercel Environment Variables.",
      },
      { status: 503 }
    );
  }

  let body: {
    threadId?: string;
    secretToken?: string;
    sourcePage?: string;
    visitorName?: string;
    visitorContact?: string;
  } = {};
  try {
    body = (await req.json()) as typeof body;
  } catch {
    body = {};
  }

  const reqThreadId = (body.threadId || "").trim();
  const reqToken = (body.secretToken || "").trim();

  // Resume existing private thread if both ID and matching secretToken are valid
  if (reqThreadId && reqToken) {
    const { data: threadRow } = await svc
      .from("chat_threads")
      .select("*")
      .eq("id", reqThreadId)
      .maybeSingle();

    if (threadRow && timingSafeEqualStr(String(threadRow.secret_token || ""), reqToken)) {
      const { data: msgs } = await svc
        .from("chat_messages")
        .select("*")
        .eq("thread_id", reqThreadId)
        .order("created_at", { ascending: true })
        .limit(150);

      // Clear visitor unread counter when resuming
      if (Number(threadRow.unread_for_visitor || 0) > 0) {
        await svc
          .from("chat_threads")
          .update({ unread_for_visitor: 0, updated_at: new Date().toISOString() })
          .eq("id", reqThreadId);
      }

      return NextResponse.json({
        ok: true,
        threadId: reqThreadId,
        secretToken: reqToken,
        thread: mapThread(threadRow),
        messages: (msgs || []).map(mapMessage),
      });
    }
  }

  // Create fresh private thread (only returned to this visitor's browser)
  const newId = `cht_${randomToken(8)}`;
  const newSecret = randomToken(20);
  const now = new Date().toISOString();

  const { data: inserted, error } = await svc
    .from("chat_threads")
    .insert({
      id: newId,
      secret_token: newSecret,
      visitor_name: (body.visitorName || "").trim().slice(0, 80),
      visitor_contact: (body.visitorContact || "").trim().slice(0, 120),
      source_page: (body.sourcePage || "/").trim().slice(0, 120),
      status: "open",
      unread_for_admin: 0,
      unread_for_visitor: 0,
      last_message_preview: "",
      last_message_at: now,
      created_at: now,
      updated_at: now,
    })
    .select("*")
    .single();

  if (error || !inserted) {
    return NextResponse.json(
      { error: error?.message || "Could not initialize live chat thread." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    threadId: newId,
    secretToken: newSecret,
    thread: mapThread(inserted),
    messages: [],
  });
}
