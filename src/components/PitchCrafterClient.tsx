"use client";

import { useState } from "react";
import { encodeImageForAI, type EncodedImage } from "@/lib/image-resize";
import { SITE_URL } from "@/lib/site";
import { deletePitch, isSupabaseConfigured, supabase, upsertPitch } from "@/lib/supabase";
import type { PitchRecord, ProjectRecord, Venture } from "@/lib/types";

interface Props {
  pitches: PitchRecord[];
  setPitches: React.Dispatch<React.SetStateAction<PitchRecord[]>>;
  ventures: Venture[];
  projects: ProjectRecord[];
  flash: (msg: string) => void;
}

const PLATFORMS: PitchRecord["platform"][] = [
  "X DM",
  "Upwork",
  "Email",
  "LinkedIn",
  "Telegram / Discord",
  "Other",
];

const TONES: PitchRecord["tone"][] = [
  "Direct",
  "Warm & Casual",
  "Short DM",
  "Executive",
];

type VariantKey = "primary" | "shorter" | "followUp";

export default function PitchCrafterClient({
  pitches,
  setPitches,
  ventures,
  projects,
  flash,
}: Props) {
  const [platform, setPlatform] = useState<PitchRecord["platform"]>("X DM");
  const [tone, setTone] = useState<PitchRecord["tone"]>("Direct");
  const [clientName, setClientName] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [briefText, setBriefText] = useState("");
  const [extraContext, setExtraContext] = useState("");
  const [selectedRef, setSelectedRef] = useState("");
  const [shot, setShot] = useState<EncodedImage | null>(null);
  const [loading, setLoading] = useState(false);

  const [summary, setSummary] = useState("");
  const [primaryDraft, setPrimaryDraft] = useState("");
  const [shorterDraft, setShorterDraft] = useState("");
  const [followUpDraft, setFollowUpDraft] = useState("");
  const [variant, setVariant] = useState<VariantKey>("primary");
  const [copiedKey, setCopiedKey] = useState<string>("");

  const referenceOptions = [
    ...ventures.map((v) => ({
      value: `venture:${v.slug}`,
      label: `Venture · ${v.name}`,
      title: v.name,
      oneLiner: v.summary,
      url: `${SITE_URL}/ventures/${v.slug}`,
    })),
    ...projects.map((p) => ({
      value: `project:${p.slug}`,
      label: `Build · ${p.title}`,
      title: p.title,
      oneLiner: p.oneLiner,
      url: p.liveUrl || `${SITE_URL}/projects/${p.slug}`,
    })),
  ];

  const handleImageFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      flash("Please choose a PNG, JPEG, or WebP screenshot.");
      return;
    }
    try {
      const encoded = await encodeImageForAI(file);
      setShot(encoded);
      flash(`Attached screenshot: ${file.name || "pasted image"}.`);
    } catch (err) {
      flash(err instanceof Error ? err.message : "Could not process screenshot.");
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      const item = items[i];
      if (item.type.startsWith("image/")) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          void handleImageFile(file);
          return;
        }
      }
    }
  };

  const handleDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!briefText.trim() && !shot) {
      flash("Paste the client's brief or attach a screenshot first.");
      return;
    }
    setLoading(true);
    try {
      let token = "";
      if (supabase) {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        token = session?.access_token || "";
      }
      const chosen = referenceOptions.find((x) => x.value === selectedRef);
      const res = await fetch("/api/studio/ai", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          mode: "pitch",
          briefText: briefText.trim(),
          platform,
          tone,
          clientName: clientName.trim(),
          extraContext: extraContext.trim(),
          projectTitle: chosen?.title || "",
          projectOneLiner: chosen?.oneLiner || "",
          projectUrl: chosen?.url || "",
          imageBase64: shot?.base64 || "",
          imageMimeType: shot?.mimeType || "",
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        result?: {
          summary?: string;
          primary?: string;
          shorter?: string;
          followUp?: string;
        };
      };
      if (!res.ok || !data.result) {
        throw new Error(data.error || "Could not generate pitch.");
      }
      setSummary(String(data.result.summary || ""));
      setPrimaryDraft(String(data.result.primary || ""));
      setShorterDraft(String(data.result.shorter || ""));
      setFollowUpDraft(String(data.result.followUp || ""));
      setVariant("primary");
      flash("Pitch drafted — review, tweak if needed, and copy.");
    } catch (err) {
      flash(err instanceof Error ? err.message : "Pitch drafting failed.");
    } finally {
      setLoading(false);
    }
  };

  const activeText =
    variant === "primary"
      ? primaryDraft
      : variant === "shorter"
      ? shorterDraft
      : followUpDraft;

  const setActiveText = (val: string) => {
    if (variant === "primary") setPrimaryDraft(val);
    else if (variant === "shorter") setShorterDraft(val);
    else setFollowUpDraft(val);
  };

  const copyText = async (text: string, key: string) => {
    if (!text.trim()) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      flash("Copied to clipboard.");
      setTimeout(() => setCopiedKey(""), 2000);
    } catch {
      flash("Clipboard blocked — select and copy manually.");
    }
  };

  const handleSavePitch = async (status: PitchRecord["status"] = "draft") => {
    if (!primaryDraft.trim()) {
      flash("Draft a pitch first before saving.");
      return;
    }
    const chosen = referenceOptions.find((x) => x.value === selectedRef);
    const rec: PitchRecord = {
      id: `PTC-${Date.now()}`,
      platform,
      tone,
      clientName: clientName.trim() || undefined,
      sourceUrl: sourceUrl.trim() || undefined,
      clientBrief: (briefText.trim() || summary || "Screenshot brief").slice(0, 1200),
      projectRef: chosen?.title || undefined,
      draft: primaryDraft.trim(),
      shorterDraft: shorterDraft.trim() || undefined,
      followUpDraft: followUpDraft.trim() || undefined,
      status,
      createdAt: new Date().toISOString(),
    };
    try {
      if (isSupabaseConfigured) {
        await upsertPitch(rec);
        flash(`Saved pitch (${status.toUpperCase()}) to private history.`);
      } else {
        flash("Saved pitch locally (connect Supabase to persist across devices).");
      }
      setPitches((prev) => [rec, ...prev]);
    } catch (err) {
      flash(err instanceof Error ? err.message : "Could not save pitch.");
    }
  };

  return (
    <div onPaste={handlePaste}>
      <div style={{ marginBottom: "2rem" }}>
        <p className="inst-label" style={{ color: "var(--muted)" }}>
          Private Outreach Tool · Never Public
        </p>
        <h1 className="section-display" style={{ marginTop: "0.5rem" }}>
          Pitch Crafter.
        </h1>
        <p style={{ color: "var(--muted)", marginTop: "0.65rem", maxWidth: "620px", lineHeight: 1.6, fontSize: "0.92rem" }}>
          Paste a client brief or drop/paste (<code style={{ fontFamily: "var(--font-mono)" }}>Ctrl+V</code>) a screenshot of an X post, Upwork job, or DM. Drafts come back natural, concise, and grounded strictly in your real builds.
        </p>
      </div>

      <div className="split-dossier" style={{ gap: "2rem", alignItems: "start", marginBottom: "3rem" }}>
        {/* Left: Input Form */}
        <form
          onSubmit={handleDraft}
          style={{
            border: "1px solid var(--rule-strong)",
            background: "var(--canvas)",
            padding: "1.5rem",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
          }}
        >
          <div className="grid-2" style={{ gap: "0.9rem" }}>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value as PitchRecord["platform"])}
              className="studio-input"
              aria-label="Platform"
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  Platform: {p}
                </option>
              ))}
            </select>
            <select
              value={tone}
              onChange={(e) => setTone(e.target.value as PitchRecord["tone"])}
              className="studio-input"
              aria-label="Tone"
            >
              {TONES.map((t) => (
                <option key={t} value={t}>
                  Tone: {t}
                </option>
              ))}
            </select>
          </div>

          <div className="grid-2" style={{ gap: "0.9rem" }}>
            <input
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Client name / @handle (optional)"
              className="studio-input"
            />
            <input
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="Post / job URL (optional)"
              className="studio-input"
            />
          </div>

          <select
            value={selectedRef}
            onChange={(e) => setSelectedRef(e.target.value)}
            className="studio-input"
            aria-label="Relevant build or venture"
          >
            <option value="">Attach relevant build/venture (optional)</option>
            {referenceOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <textarea
            value={briefText}
            onChange={(e) => setBriefText(e.target.value)}
            placeholder="Paste what the client posted — or leave blank if you attach a screenshot below..."
            rows={5}
            className="studio-input"
          />

          <input
            value={extraContext}
            onChange={(e) => setExtraContext(e.target.value)}
            placeholder="Extra angle / note (e.g. budget, deadline, 'keep it super casual')"
            className="studio-input"
          />

          {/* Screenshot upload / paste dropzone */}
          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const file = e.dataTransfer.files?.[0];
              if (file) void handleImageFile(file);
            }}
            style={{
              border: "1px dashed var(--rule-strong)",
              padding: "1rem",
              background: "var(--bg)",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "0.75rem",
            }}
          >
            <div style={{ minWidth: 0, flex: "1 1 200px" }}>
              <p className="inst-label" style={{ fontSize: "0.62rem", color: "var(--ink)" }}>
                Screenshot (Optional)
              </p>
              <p style={{ fontSize: "0.8rem", color: "var(--muted)", marginTop: "0.2rem" }}>
                Upload, drop, or press Ctrl+V with a screenshot of the post/DM.
              </p>
            </div>
            <div style={{ display: "flex", gap: "0.55rem", alignItems: "center" }}>
              {shot && (
                <button
                  type="button"
                  onClick={() => setShot(null)}
                  className="btn-outline"
                  style={{ padding: "0.45rem 0.75rem" }}
                >
                  Remove
                </button>
              )}
              <label className="btn-outline" style={{ padding: "0.45rem 0.85rem", cursor: "pointer" }}>
                {shot ? "Replace ↑" : "Upload Screenshot ↑"}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleImageFile(f);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>
            {shot && (
              <div style={{ width: "100%", marginTop: "0.4rem" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={shot.previewUrl}
                  alt="Client post screenshot preview"
                  style={{
                    maxHeight: "190px",
                    maxWidth: "100%",
                    objectFit: "contain",
                    border: "1px solid var(--rule)",
                  }}
                />
              </div>
            )}
          </div>

          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Drafting human pitch..." : "Draft Human Pitch →"}
          </button>
        </form>

        {/* Right: Output Box */}
        <div
          style={{
            border: "1px solid var(--rule-strong)",
            background: "var(--canvas)",
            padding: "1.5rem",
            display: "flex",
            flexDirection: "column",
            gap: "1rem",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "0.6rem", alignItems: "center" }}>
            <p className="inst-label" style={{ color: "var(--muted)" }}>
              Draft Output
            </p>
            <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap" }}>
              {([
                ["primary", "Primary"],
                ["shorter", "Shorter"],
                ["followUp", "Follow-Up"],
              ] as const).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setVariant(key)}
                  className={variant === key ? "btn-primary" : "btn-outline"}
                  style={{ padding: "0.38rem 0.72rem", fontSize: "0.62rem" }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {summary && (
            <p
              style={{
                fontSize: "0.82rem",
                color: "var(--ink-soft)",
                borderLeft: "2px solid var(--ink)",
                paddingLeft: "0.75rem",
                lineHeight: 1.5,
              }}
            >
              <strong>Brief:</strong> {summary}
            </p>
          )}

          <textarea
            value={activeText}
            onChange={(e) => setActiveText(e.target.value)}
            placeholder="Your drafted pitch will appear here. You can edit every word before copying."
            rows={9}
            className="studio-input"
            style={{ lineHeight: 1.65, fontSize: "0.94rem" }}
          />

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem" }}>
            <button
              type="button"
              className="btn-primary"
              disabled={!activeText.trim()}
              onClick={() => void copyText(activeText, "active")}
            >
              {copiedKey === "active" ? "Copied ✓" : "Copy Pitch"}
            </button>
            <button
              type="button"
              className="btn-outline"
              disabled={!primaryDraft.trim()}
              onClick={() => void handleSavePitch("sent")}
            >
              Save as Sent
            </button>
            <button
              type="button"
              className="btn-outline"
              disabled={!primaryDraft.trim()}
              onClick={() => void handleSavePitch("draft")}
            >
              Save Draft
            </button>
          </div>
        </div>
      </div>

      {/* Saved Pitch History */}
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: "1rem" }}>
          <h2 className="inst-label" style={{ color: "var(--ink)" }}>
            Saved Pitches ({pitches.length})
          </h2>
          <span className="inst-label" style={{ fontSize: "0.6rem", color: "var(--muted)" }}>
            Private · Supabase RLS
          </span>
        </div>

        {pitches.length === 0 ? (
          <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
            No saved pitches yet. Draft one above and click Save Draft or Save as Sent to track replies.
          </p>
        ) : (
          <div style={{ borderTop: "1px solid var(--rule)" }}>
            {pitches.map((p) => (
              <div
                key={p.id}
                style={{
                  padding: "1.1rem 0",
                  borderBottom: "1px solid var(--rule)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.6rem",
                }}
              >
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "0.75rem" }}>
                  <div style={{ minWidth: 0, flex: "1 1 220px" }}>
                    <p style={{ fontWeight: 600, fontSize: "0.94rem" }}>
                      {p.platform}
                      {p.clientName ? ` · ${p.clientName}` : ""}
                      {p.projectRef ? ` · ${p.projectRef}` : ""}
                    </p>
                    <p className="inst-label" style={{ fontSize: "0.6rem", color: "var(--muted)" }}>
                      {new Date(p.createdAt).toLocaleDateString()} · {p.tone}
                    </p>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem", alignItems: "center" }}>
                    <select
                      value={p.status}
                      onChange={async (e) => {
                        const status = e.target.value as PitchRecord["status"];
                        const updated = { ...p, status };
                        try {
                          if (isSupabaseConfigured) await upsertPitch(updated);
                          setPitches((prev) => prev.map((x) => (x.id === p.id ? updated : x)));
                          flash(`Updated pitch → ${status.toUpperCase()}.`);
                        } catch (err) {
                          flash(err instanceof Error ? err.message : "Update failed.");
                        }
                      }}
                      className="studio-input"
                      style={{ width: "128px", padding: "0.4rem 0.6rem" }}
                    >
                      <option value="draft">DRAFT</option>
                      <option value="sent">SENT</option>
                      <option value="replied">REPLIED</option>
                      <option value="won">WON</option>
                      <option value="archived">ARCHIVED</option>
                    </select>
                    <button
                      type="button"
                      className="btn-outline"
                      style={{ padding: "0.4rem 0.75rem" }}
                      onClick={() => void copyText(p.draft, p.id)}
                    >
                      {copiedKey === p.id ? "Copied ✓" : "Copy"}
                    </button>
                    <button
                      type="button"
                      className="btn-outline"
                      style={{ padding: "0.4rem 0.75rem" }}
                      onClick={async () => {
                        try {
                          if (isSupabaseConfigured) await deletePitch(p.id);
                          setPitches((prev) => prev.filter((x) => x.id !== p.id));
                          flash("Removed saved pitch.");
                        } catch (err) {
                          flash(err instanceof Error ? err.message : "Delete failed.");
                        }
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
                <p style={{ fontSize: "0.86rem", color: "var(--ink-soft)", lineHeight: 1.55, whiteSpace: "pre-wrap" }}>
                  {p.draft}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
