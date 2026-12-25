import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

const RATE_WINDOW_MS = 60_000;
const RATE_MAX = 5;
const hits = new Map<string, number[]>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX) return true;
  recent.push(now);
  hits.set(key, recent);
  return false;
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many enquiries. Please wait a minute and try again." },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }

  // Honeypot spam guard
  if (typeof body.website === "string" && body.website.trim() !== "") {
    return NextResponse.json({ ok: true });
  }

  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const organization = String(body.organization || "").trim();
  const enquiryType = String(body.enquiryType || "General").trim();
  const message = String(body.message || "").trim();

  if (!name || name.length < 2) {
    return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { error: "Please provide a valid email address." },
      { status: 400 }
    );
  }
  if (!message || message.length < 10) {
    return NextResponse.json(
      { error: "Please share at least a short note (10+ characters)." },
      { status: 400 }
    );
  }

  const id = `ENQ-${Date.now()}`;
  let persisted = false;
  let emailed = false;

  if (supabase) {
    const { error } = await supabase.from("enquiries").insert({
      id,
      name,
      email,
      organization,
      enquiry_type: enquiryType,
      message,
      status: "new",
    });
    if (!error) persisted = true;
  }

  // Optional server-side Web3Forms forwarding when key is set in env
  const web3Key = process.env.WEB3FORMS_ACCESS_KEY;
  if (web3Key) {
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: web3Key,
          name,
          email,
          subject: `[MENDEZ · ${enquiryType}] ${organization || name}`,
          message,
        }),
      });
      emailed = res.ok;
    } catch {
      emailed = false;
    }
  }

  return NextResponse.json({
    ok: true,
    id,
    persisted,
    emailed,
    message:
      persisted || emailed
        ? "Enquiry received by the Private Office."
        : "Enquiry validated locally. Configure Supabase or WEB3FORMS_ACCESS_KEY in env for live persistence.",
  });
}
