"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getEmbedUrl, resolveMediaKind } from "@/lib/media-utils";
import type { MediaAsset } from "@/lib/types";

function LiveVideoTile({
  asset,
  featured = false,
  onExpand,
}: {
  asset: MediaAsset;
  featured?: boolean;
  onExpand: (asset: MediaAsset) => void;
}) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(true);

  const kind = resolveMediaKind(asset.url, asset.kind);
  const embedUrl = kind === "embed" ? getEmbedUrl(asset.url) : null;

  const toggleMute = () => {
    const v = videoRef.current;
    if (!v) return;
    const next = !v.muted;
    v.muted = next;
    setMuted(next);
    if (!next && v.paused) {
      void v.play().catch(() => {});
      setPlaying(true);
    }
  };

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      void v.play().catch(() => {});
      setPlaying(true);
    } else {
      v.pause();
      setPlaying(false);
    }
  };

  return (
    <article
      style={{
        border: "1px solid var(--obsidian-rule)",
        background: "#070708",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          position: "relative",
          aspectRatio: featured ? "16 / 9" : "16 / 10",
          background: "#000",
          overflow: "hidden",
        }}
      >
        {kind === "embed" && embedUrl ? (
          <iframe
            src={embedUrl}
            title={asset.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{
              width: "100%",
              height: "100%",
              border: 0,
              display: "block",
            }}
          />
        ) : (
          <>
            <video
              ref={videoRef}
              src={asset.url}
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
              onClick={togglePlay}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
                cursor: "pointer",
              }}
            />

            {/* Minimal Live Overlay Controls */}
            <div
              style={{
                position: "absolute",
                inset: "auto 0 0 0",
                padding: "0.85rem 1rem",
                background:
                  "linear-gradient(to top, rgba(7,7,8,0.88) 0%, rgba(7,7,8,0.22) 65%, transparent 100%)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "0.65rem",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <button
                  type="button"
                  onClick={togglePlay}
                  className="inst-label"
                  style={{
                    background: "rgba(11,11,12,0.82)",
                    color: "#f6f5f2",
                    border: "1px solid rgba(244,243,239,0.28)",
                    padding: "0.35rem 0.65rem",
                    fontSize: "0.58rem",
                    cursor: "pointer",
                  }}
                >
                  {playing ? "Pause" : "Play"}
                </button>
                <button
                  type="button"
                  onClick={toggleMute}
                  className="inst-label"
                  style={{
                    background: muted ? "rgba(11,11,12,0.82)" : "#f6f5f2",
                    color: muted ? "#f6f5f2" : "#0b0b0c",
                    border: "1px solid rgba(244,243,239,0.28)",
                    padding: "0.35rem 0.65rem",
                    fontSize: "0.58rem",
                    cursor: "pointer",
                  }}
                >
                  {muted ? "Sound Off" : "Sound On"}
                </button>
              </div>
              <button
                type="button"
                onClick={() => onExpand(asset)}
                className="inst-label"
                style={{
                  background: "rgba(11,11,12,0.82)",
                  color: "#f6f5f2",
                  border: "1px solid rgba(244,243,239,0.28)",
                  padding: "0.35rem 0.68rem",
                  fontSize: "0.58rem",
                  cursor: "pointer",
                }}
              >
                Cinema ↗
              </button>
            </div>
          </>
        )}
      </div>

      <div
        style={{
          padding: featured ? "1.35rem 1.65rem" : "1.1rem 1.25rem",
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "baseline",
          gap: "0.75rem",
          borderTop: "1px solid var(--obsidian-rule)",
          color: "var(--obsidian-ink)",
        }}
      >
        <div style={{ minWidth: 0, flex: "1 1 200px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.55rem" }}>
            <span
              className="pulse-dot"
              style={{
                width: "6px",
                height: "6px",
                background: "#f6f5f2",
                display: "inline-block",
                flexShrink: 0,
              }}
            />
            <span className="inst-label" style={{ fontSize: "0.58rem", color: "var(--obsidian-muted)" }}>
              {featured ? "Featured Reel" : "Motion Video"}
            </span>
          </div>
          <h3
            className="font-display"
            style={{
              fontSize: featured ? "clamp(1.75rem, 3vw, 2.35rem)" : "1.45rem",
              marginTop: "0.35rem",
              lineHeight: 1.08,
            }}
          >
            {asset.title}
          </h3>
          {asset.caption && (
            <p
              style={{
                marginTop: "0.4rem",
                fontSize: "0.86rem",
                color: "var(--obsidian-muted)",
                lineHeight: 1.55,
              }}
            >
              {asset.caption}
            </p>
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }} className="inst-label">
          {kind === "embed" && (
            <button
              type="button"
              onClick={() => onExpand(asset)}
              style={{
                background: "transparent",
                border: 0,
                color: "var(--obsidian-ink)",
                textDecoration: "underline",
                textUnderlineOffset: "4px",
                cursor: "pointer",
                fontSize: "0.62rem",
              }}
            >
              Cinema ↗
            </button>
          )}
          {asset.externalUrl && (
            <a
              href={asset.externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                color: "var(--obsidian-muted)",
                textDecoration: "underline",
                textUnderlineOffset: "4px",
                fontSize: "0.62rem",
              }}
            >
              Source ↗
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

export default function MotionShowcaseClient({
  videos,
  compact = false,
}: {
  videos: MediaAsset[];
  compact?: boolean;
}) {
  const [active, setActive] = useState<MediaAsset | null>(null);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [active]);

  if (videos.length === 0) {
    if (compact) return null;
    return (
      <div
        style={{
          border: "1px solid var(--obsidian-rule)",
          background: "#070708",
          padding: "clamp(3rem, 6vw, 5rem) 1.5rem",
          textAlign: "center",
          color: "var(--obsidian-muted)",
        }}
      >
        <p className="inst-label" style={{ color: "var(--obsidian-ink)", fontSize: "0.66rem" }}>
          No motion reels published yet
        </p>
        <p
          style={{
            marginTop: "0.75rem",
            maxWidth: "460px",
            marginInline: "auto",
            fontSize: "0.92rem",
            lineHeight: 1.65,
          }}
        >
          Upload MP4, WebM, or MOV motion videos — or paste a YouTube / Vimeo link — from the Media manager to showcase them playing live here.
        </p>
        <div style={{ marginTop: "1.75rem", display: "flex", justifyContent: "center", gap: "0.8rem", flexWrap: "wrap" }}>
          <Link href="/media" className="btn-obs-outline">
            Open Visual Media
          </Link>
          <Link href="/services" className="btn-obs-primary">
            Commission a Build →
          </Link>
        </div>
      </div>
    );
  }

  const ordered = [...videos].sort((a, b) => Number(b.featured) - Number(a.featured));
  const list = compact ? ordered.slice(0, 4) : ordered;

  // Smart balanced grid:
  // - 1 video  -> single full-width featured stage
  // - 2 videos -> balanced 2-column side-by-side stage (zero empty slot!)
  // - 3+ videos -> 1 full-width featured stage + balanced 2-column grid below
  const useTwoUpOnly = list.length === 2;
  const featuredVideo: MediaAsset | null = useTwoUpOnly ? null : list[0];
  const restVideos: MediaAsset[] = useTwoUpOnly ? list : list.slice(1);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
      {featuredVideo && (
        <LiveVideoTile asset={featuredVideo} featured onExpand={setActive} />
      )}

      {restVideos.length > 0 && (
        <div className="grid-2" style={{ gap: "1.75rem" }}>
          {restVideos.map((v) => (
            <LiveVideoTile key={v.id} asset={v} onExpand={setActive} />
          ))}
        </div>
      )}

      {/* Full-Screen Obsidian Cinema Modal */}
      {active && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={active.title}
          onClick={() => setActive(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 95,
            background: "rgba(7, 7, 8, 0.97)",
            color: "var(--obsidian-ink)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "1.25rem clamp(1rem, 4vw, 3rem)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "1rem",
            }}
            className="inst-label"
          >
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {active.title} · Motion
            </span>
            <button
              type="button"
              onClick={() => setActive(null)}
              className="btn-obs-primary"
              style={{ padding: "0.48rem 1rem", flexShrink: 0 }}
            >
              Close (Esc)
            </button>
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "1.25rem 0",
              minHeight: 0,
            }}
          >
            {resolveMediaKind(active.url, active.kind) === "embed" && getEmbedUrl(active.url) ? (
              <iframe
                src={getEmbedUrl(active.url) || undefined}
                title={active.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{
                  width: "min(1040px, 100%)",
                  aspectRatio: "16 / 9",
                  border: "1px solid var(--obsidian-rule)",
                  background: "#000",
                }}
              />
            ) : (
              <video
                src={active.url}
                controls
                autoPlay
                loop
                playsInline
                style={{
                  maxWidth: "100%",
                  maxHeight: "76vh",
                  border: "1px solid var(--obsidian-rule)",
                  background: "#000",
                }}
              />
            )}
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="inst-label"
            style={{
              borderTop: "1px solid var(--obsidian-rule)",
              paddingTop: "0.85rem",
              color: "var(--obsidian-muted)",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              gap: "0.75rem",
            }}
          >
            <span>{active.caption || active.title}</span>
            {active.externalUrl && (
              <a
                href={active.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: "var(--obsidian-ink)", textDecoration: "underline", textUnderlineOffset: "4px" }}
              >
                Open Source ↗
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
