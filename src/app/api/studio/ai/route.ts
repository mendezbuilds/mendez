import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { SITE_URL } from "@/lib/site";

export const runtime = "nodejs";
export const maxDuration = 30;

const ALLOWED_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_BASE64_LEN = 4_500_000; // ~3.3 MB binary

interface PitchPayload {
  mode: "pitch";
  briefText?: string;
  platform?: string;
  tone?: string;
  clientName?: string;
  extraContext?: string;
  projectTitle?: string;
  projectOneLiner?: string;
  projectUrl?: string;
  imageBase64?: string;
  imageMimeType?: string;
}

interface TradeChartPayload {
  mode: "trade_chart";
  hint?: string;
  imageBase64?: string;
  imageMimeType?: string;
}

type StudioAIPayload = PitchPayload | TradeChartPayload;

function extractJsonObject(raw: string): Record<string, unknown> {
  const trimmed = raw.trim();
  const unfenced = trimmed
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();
  try {
    return JSON.parse(unfenced) as Record<string, unknown>;
  } catch {
    const start = unfenced.indexOf("{");
    const end = unfenced.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(unfenced.slice(start, end + 1)) as Record<string, unknown>;
    }
    throw new Error("AI returned malformed JSON. Please try again.");
  }
}

async function verifyAdminRequest(req: NextRequest): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

  if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes("your-supabase-url")) {
    return {
      ok: false,
      status: 503,
      error: "Supabase auth is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel.",
    };
  }

  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.toLowerCase().startsWith("bearer ")
    ? authHeader.slice(7).trim()
    : "";

  if (!token) {
    return { ok: false, status: 401, error: "Unauthorized. Sign in to /studio to use AI tools." };
  }

  const client = createClient(supabaseUrl, supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data, error } = await client.auth.getUser(token);
  if (error || !data.user) {
    return { ok: false, status: 401, error: "Session expired or invalid. Please sign in again." };
  }

  return { ok: true };
}

export async function POST(req: NextRequest) {
  const authCheck = await verifyAdminRequest(req);
  if (!authCheck.ok) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  const apiKey = (process.env.GEMINI_API_KEY || "").trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error:
          "GEMINI_API_KEY is not set yet. Add it in Vercel → Project Settings → Environment Variables, then redeploy.",
      },
      { status: 503 }
    );
  }

  let body: StudioAIPayload;
  try {
    body = (await req.json()) as StudioAIPayload;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const imageBase64 = typeof body.imageBase64 === "string" ? body.imageBase64.trim() : "";
  const imageMimeType = typeof body.imageMimeType === "string" ? body.imageMimeType.trim() : "";

  if (imageBase64) {
    if (!ALLOWED_MIMES.has(imageMimeType)) {
      return NextResponse.json({ error: "Unsupported image format. Use PNG, JPEG, or WebP." }, { status: 400 });
    }
    if (imageBase64.length > MAX_BASE64_LEN) {
      return NextResponse.json({ error: "Screenshot is too large. Please upload a smaller image." }, { status: 413 });
    }
  }

  const model = (process.env.GEMINI_MODEL || "gemini-2.5-flash").trim();
  const parts: Array<{ text: string } | { inline_data: { mime_type: string; data: string } }> = [];

  if (body.mode === "pitch") {
    const brief = (body.briefText || "").trim();
    if (!brief && !imageBase64) {
      return NextResponse.json(
        { error: "Paste the client's brief or attach a screenshot first." },
        { status: 400 }
      );
    }

    const platform = (body.platform || "X DM").trim();
    const tone = (body.tone || "Direct").trim();
    const clientName = (body.clientName || "").trim();
    const extra = (body.extraContext || "").trim();
    const projectLine = body.projectTitle
      ? `Relevant verified build to reference (ONLY use facts stated here, never invent extras): ${body.projectTitle}${body.projectOneLiner ? ` — ${body.projectOneLiner}` : ""}${body.projectUrl ? ` (${body.projectUrl})` : ""}`
      : `Portfolio URL you may reference naturally if relevant: ${SITE_URL}`;

    const systemPrompt = [
      "You are writing outreach pitches AS Mendez — a solo founder, full-stack/Web3/AI builder, and trader (mendezbuilds.xyz).",
      "Your #1 priority is sounding 100% like a sharp, real human writing quickly from their phone or laptop — NOT an AI assistant or agency copywriter.",
      "STRICT ANTI-AI RULES:",
      "- NEVER use clichés like: 'I hope this finds you well', 'I came across your post', 'delve', 'leverage', 'elevate', 'seamless', 'game-changer', 'excited to collaborate', 'thrilled', 'tailored solution', 'comprehensive', 'rest assured', 'let's hop on a quick call', or 'synergy'.",
      "- Do NOT use markdown bolding, bullet lists, or corporate templates unless Email/Upwork genuinely needs 2 short lines.",
      "- Avoid excessive em dashes (—). Write clean, grounded sentences with natural rhythm.",
      "- NEVER fabricate metrics, years of experience, revenue numbers, client names, or skills not provided.",
      "PLATFORM CALIBRATION:",
      "- X DM / Telegram / Discord: 2 to 4 crisp, conversational sentences. Direct hook + proof/angle + tiny low-friction question.",
      "- Upwork: concise first-line hook addressing their exact problem, 1 short proof line, 1 specific question or next step. No fluff intro.",
      "- Email / LinkedIn: tight, respectful, under ~120 words with a clear human opener and one concrete next step.",
      "Return STRICT JSON ONLY with keys:",
      '{"summary":"1-line summary of what the client needs","primary":"the main pitch ready to copy and send","shorter":"a punchier 2-3 sentence version","followUp":"a polite, non-needy 2-sentence follow-up message for 2-3 days later"}',
    ].join("\n");

    parts.push({
      text: [
        systemPrompt,
        "",
        `Platform: ${platform}`,
        `Tone: ${tone}`,
        clientName ? `Client name/handle: ${clientName}` : "Client name/handle: unknown (do not invent a name)",
        projectLine,
        extra ? `Extra notes/instructions from Mendez: ${extra}` : "",
        brief ? `Client post / brief text:\n${brief}` : "Read the client post / job brief directly from the attached screenshot.",
      ]
        .filter(Boolean)
        .join("\n"),
    });

    if (imageBase64) {
      parts.push({ inline_data: { mime_type: imageMimeType, data: imageBase64 } });
    }
  } else if (body.mode === "trade_chart") {
    if (!imageBase64) {
      return NextResponse.json({ error: "Upload or paste a chart screenshot first." }, { status: 400 });
    }
    const hint = (body.hint || "").trim();
    const prompt = [
      "You are extracting structured trade levels from a trading chart screenshot (e.g., TradingView long/short position tool, entry/SL/TP lines, ticker header).",
      "Read ONLY what is clearly visible on the screenshot. Do NOT guess or fabricate hidden prices.",
      "If a field isn't clearly visible, return an empty string \"\" (or null for rMultiple).",
      "If both Entry, Stop Loss, and Take Profit are clearly numeric and direction is known, compute rMultiple = abs(TP - Entry) / abs(Entry - SL) rounded to 2 decimal places (positive for planned RR; note in notes if trade already stopped out or hit TP).",
      hint ? `Trader hint: ${hint}` : "",
      "Return STRICT JSON ONLY with keys:",
      '{"symbol":"e.g. BTC/USDT or EUR/USD or XAUUSD","market":"Crypto | FX | Index | Commodity | Stock","direction":"BUY or SELL","entryPrice":"plain price string","stopLoss":"plain price string","takeProfit":"plain price string","rMultiple":null,"notes":"concise 1-2 sentence objective setup observation from the visible chart structure"}',
    ]
      .filter(Boolean)
      .join("\n");

    parts.push({ text: prompt });
    parts.push({ inline_data: { mime_type: imageMimeType, data: imageBase64 } });
  } else {
    return NextResponse.json({ error: "Unsupported AI mode." }, { status: 400 });
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const geminiRes = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts }],
        generationConfig: {
          temperature: body.mode === "pitch" ? 0.72 : 0.1,
          responseMimeType: "application/json",
        },
      }),
    });

    const payload = (await geminiRes.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
      error?: { message?: string };
    };

    if (!geminiRes.ok) {
      return NextResponse.json(
        { error: payload.error?.message || `Gemini API returned HTTP ${geminiRes.status}.` },
        { status: 502 }
      );
    }

    const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text || "";
    if (!rawText) {
      return NextResponse.json({ error: "Gemini returned an empty response." }, { status: 502 });
    }

    const parsed = extractJsonObject(rawText);
    return NextResponse.json({ ok: true, result: parsed });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "AI request failed." },
      { status: 500 }
    );
  }
}
