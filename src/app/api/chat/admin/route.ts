import { NextRequest, NextResponse } from "next/server";
import {
  getServiceSupabase,
  mapMessage,
  mapThread,
  verifyStudioAdmin,
} from "@/lib/chat-server";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  if (!(await verifyStudioAdmin(req))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const svc = getServiceSupabase();
  if (!svc) {
    return NextResponse.json(
      { error: "SUPABASE_SERVICE_ROLE_KEY is missing in Vercel Environment Variables." },
      { status: 503 }
    );
  }

  const threadId = (req.nextUrl.searchParams.get("threadId") || "").trim();
  if (threadId) {
    const { data: msgs, error } = await svc
      .from("chat_messages")
      .select("*")
      .eq("thread_id", threadId)
      .order("created_at", { ascending: true })
      .limit(250);
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    // Clear unread count for admin when opened
    await svc
      .from("chat_threads")
      .update({ unread_for_admin: 0, updated_at: new Date().toISOString() })
      .eq("id", threadId);

    return NextResponse.json({ ok: true, messages: (msgs || []).map(mapMessage) });
  }

  const { data: threads, error } = await svc
    .from("chat_threads")
    .select("*")
    .order("last_message_at", { ascending: false })
    .limit(100);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ ok: true, threads: (threads || []).map(mapThread) });
}

export async function PATCH(req: NextRequest) {
  if (!(await verifyStudioAdmin(req))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const svc = getServiceSupabase();
  if (!svc) {
    return NextResponse.json({ error: "Missing SUPABASE_SERVICE_ROLE_KEY." }, { status: 503 });
  }
  const body = (await req.json()) as { threadId?: string; status?: "open" | "closed" };
  if (!body.threadId || (body.status !== "open" && body.status !== "closed")) {
    return NextResponse.json({ error: "Invalid status update." }, { status: 400 });
  }
  const { error } = await svc
    .from("chat_threads")
    .update({ status: body.status, updated_at: new Date().toISOString() })
    .eq("id", body.threadId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  if (!(await verifyStudioAdmin(req))) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  const svc = getServiceSupabase();
  if (!svc) {
    return NextResponse.json({ error: "Missing SUPABASE_SERVICE_ROLE_KEY." }, { status: 503 });
  }
  const threadId = (req.nextUrl.searchParams.get("threadId") || "").trim();
  if (!threadId) return NextResponse.json({ error: "Missing threadId." }, { status: 400 });
  const { error } = await svc.from("chat_threads").delete().eq("id", threadId);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
