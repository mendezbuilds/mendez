import { NextRequest, NextResponse } from "next/server";
import { sendEnquiryEmails } from "@/lib/email";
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
  let autoReplied = false;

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

  // Primary email provider: Resend (instant 24-hour auto-reply to sender + notification to Mendez)
  const resendResult = await sendEnquiryEmails({
    id,
    name,
    email,
    organization,
    enquiryType,
    message,
  });
  if (resendResult.configured) {
    emailed = resendResult.adminSent;
    autoReplied = resendResult.autoReplySent;
  }

  // Optional fallback/secondary Web3Forms forwarding if configured and Resend didn't send admin alert
  const web3Key = process.env.WEB3FORMS_ACCESS_KEY;
  if (web3Key && !emailed) {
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
    autoReplied,
    message: autoReplied
      ? "Enquiry received — a confirmation email is on its way. You'll hear from me within 24 hours."
      : persisted || emailed
      ? "Enquiry received by the Private Office. You'll hear from me within 24 hours."
      : "Enquiry validated locally. Configure Supabase or RESEND_API_KEY in env for live delivery.",
  });
}
