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

let cachedModels: { at: number; models: string[] } | null = null;
const MODEL_CACHE_MS = 10 * 60 * 1000;

const STATIC_MODEL_CANDIDATES = [
  "gemini-3-flash-preview",
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.1-flash-lite",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
];

function extractModelVersion(id: string): number {
  const m = id.match(/gemini-(\d+(?:\.\d+)?)/i);
  return m ? Number(m[1]) : 0;
}

function isUsableTextVisionFlash(id: string): boolean {
  const low = id.toLowerCase();
  if (!low.startsWith("gemini-")) return false;
  if (!low.includes("flash")) return false;
  // Skip specialized non-JSON/non-general endpoints
  const blocked = ["tts", "image", "audio", "live", "native", "embedding", "robotics", "computer-use", "thinking", "exp-image"];
  if (blocked.some((b) => low.includes(b))) return false;
  // Skip retired 1.x / 2.0 checkpoints
  const ver = extractModelVersion(low);
  if (ver > 0 && ver < 2.5) return false;
  return true;
}

async function getCandidateModels(apiKey: string): Promise<string[]> {
  const envModel = (process.env.GEMINI_MODEL || "").trim();
  const discovered: string[] = [];

  if (cachedModels && Date.now() - cachedModels.at < MODEL_CACHE_MS) {
    discovered.push(...cachedModels.models);
  } else {
    try {
      const listRes = await fetch("https://generativelanguage.googleapis.com/v1beta/models", {
        headers: { "x-goog-api-key": apiKey },
      });
      if (listRes.ok) {
        const listJson = (await listRes.json()) as {
          models?: Array<{ name?: string; supportedGenerationMethods?: string[] }>;
        };
        const found = (listJson.models || [])
          .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent"))
          .map((m) => String(m.name || "").replace(/^models\//, ""))
          .filter(isUsableTextVisionFlash)
          .sort((a, b) => {
            const va = extractModelVersion(a);
            const vb = extractModelVersion(b);
            if (vb !== va) return vb - va;
            // Prefer standard flash before flash-lite
            const aLite = a.includes("lite") ? 1 : 0;
            const bLite = b.includes("lite") ? 1 : 0;
            if (aLite !== bLite) return aLite - bLite;
            // Prefer non-preview before preview within same version
            const aPrev = a.includes("preview") ? 1 : 0;
            const bPrev = b.includes("preview") ? 1 : 0;
            return aPrev - bPrev;
          });
        discovered.push(...found);
        cachedModels = { at: Date.now(), models: found };
      }
    } catch {
      // Fall back to static list below
    }
  }

  const ordered = [
    ...(envModel ? [envModel] : []),
    ...discovered,
    ...STATIC_MODEL_CANDIDATES,
  ];
  return Array.from(new Set(ordered)).slice(0, 8);
}

function shouldTryNextModel(status: number, message: string): boolean {
  if (status === 404 || status === 403) return true;
  const low = message.toLowerCase();
  return (
    low.includes("no longer available") ||
    low.includes("not available") ||
    low.includes("free user") ||
    low.includes("free tier") ||
    low.includes("retired") ||
    low.includes("deprecated") ||
    low.includes("not found") ||
    low.includes("not supported") ||
    low.includes("quota exceeded") ||
    low.includes("limit: 0")
  );
}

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

  const candidates = await getCandidateModels(apiKey);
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
    let lastError = "No available Gemini Flash model responded.";
    const attempted: string[] = [];

    for (const model of candidates) {
      attempted.push(model);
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
        lastError = payload.error?.message || `Gemini API returned HTTP ${geminiRes.status}.`;
        if (shouldTryNextModel(geminiRes.status, lastError)) {
          continue;
        }
        return NextResponse.json({ error: lastError, modelTried: model }, { status: 502 });
      }

      const rawText = payload.candidates?.[0]?.content?.parts?.[0]?.text || "";
      if (!rawText) {
        lastError = `Model ${model} returned an empty response.`;
        continue;
      }

      const parsed = extractJsonObject(rawText);
      return NextResponse.json({ ok: true, modelUsed: model, result: parsed });
    }

    return NextResponse.json(
      {
        error: `${lastError} (tried: ${attempted.join(", ")}). You can pin an active model via GEMINI_MODEL in Vercel.`,
      },
      { status: 502 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "AI request failed." },
      { status: 500 }
    );
  }
}
