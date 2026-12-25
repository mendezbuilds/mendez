"use client";

import { useEffect, useState } from "react";
import { getEmbedUrl, resolveMediaKind } from "@/lib/media-utils";

export interface GalleryItem {
  url: string;
  caption: string;
  kind?: "image" | "video";
  posterUrl?: string;
}

export default function VisualGallery({
  items,
  projectTitle,
}: {
  items: GalleryItem[];
  projectTitle: string;
}) {
  const [selected, setSelected] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const safeItems = items.filter((item) => item.url && item.url.trim() !== "");
  const current = safeItems[selected] || safeItems[0];

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      if (e.key === "ArrowRight") {
        setSelected((prev) => (prev + 1) % safeItems.length);
      }
      if (e.key === "ArrowLeft") {
        setSelected((prev) => (prev - 1 + safeItems.length) % safeItems.length);
      }
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [lightboxOpen, safeItems.length]);

  if (!current) return null;

  const currentKind = resolveMediaKind(current.url, current.kind);
  const currentEmbed = currentKind === "embed" ? getEmbedUrl(current.url) : null;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
      {/* Primary Stage */}
      <div
        className="media-plate"
        style={{
          position: "relative",
          aspectRatio: "16 / 9",
          border: "1px solid var(--ink)",
          background: "var(--obsidian)",
          overflow: "hidden",
        }}
      >
        {currentKind === "video" ? (
          <video
            src={current.url}
            poster={current.posterUrl}
            controls
            playsInline
            preload="metadata"
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
          />
        ) : currentKind === "embed" && currentEmbed ? (
          <iframe
            src={currentEmbed}
            title={current.caption || projectTitle}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            style={{ width: "100%", height: "100%", border: 0, display: "block" }}
          />
        ) : (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`Expand visual: ${current.caption || projectTitle}`}
            style={{
              width: "100%",
              height: "100%",
              padding: 0,
              border: 0,
              background: "transparent",
              cursor: "zoom-in",
              display: "block",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={current.url}
              alt={current.caption || projectTitle}
              className="media-plate-img mono-grade"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
          </button>
        )}

        {currentKind === "video" && (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="inst-label"
            style={{
              position: "absolute",
              top: "0.9rem",
              right: "0.9rem",
              padding: "0.35rem 0.7rem",
              background: "rgba(11,11,12,0.82)",
              color: "var(--obsidian-ink)",
              border: "1px solid rgba(244,243,239,0.28)",
              cursor: "pointer",
              fontSize: "0.62rem",
            }}
          >
            Cinema View ↗
          </button>
        )}

        {currentKind === "image" && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              padding: "0.75rem 1rem",
              background: "linear-gradient(to top, rgba(11,11,12,0.82), transparent)",
              color: "var(--obsidian-ink)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "1rem",
              pointerEvents: "none",
            }}
            className="inst-label"
          >
            <span>{current.caption || projectTitle}</span>
            <span style={{ color: "var(--obsidian-muted)" }}>
              {selected + 1} / {safeItems.length} · Click to Expand
            </span>
          </div>
        )}
      </div>

      {/* Thumbnail Strip */}
      {safeItems.length > 1 && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
            gap: "0.75rem",
          }}
        >
          {safeItems.map((item, idx) => {
            const active = idx === selected;
            const kind = resolveMediaKind(item.url, item.kind);
            return (
              <button
                key={`${item.url}-${idx}`}
                type="button"
                onClick={() => setSelected(idx)}
                style={{
                  padding: 0,
                  border: active ? "2px solid var(--ink)" : "1px solid var(--rule)",
                  background: "var(--obsidian)",
                  aspectRatio: "16 / 10",
                  overflow: "hidden",
                  cursor: "pointer",
                  opacity: active ? 1 : 0.65,
                  transition: "opacity 160ms ease, border-color 160ms ease",
                }}
                aria-label={`View visual ${idx + 1}: ${item.caption}`}
              >
                {kind === "video" || kind === "embed" ? (
                  <div
                    className="inst-label"
                    style={{
                      width: "100%",
                      height: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "var(--obsidian-ink)",
                      fontSize: "0.62rem",
                    }}
                  >
                    ▶ Playable
                  </div>
                ) : (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={item.url}
                    alt={item.caption || `${projectTitle} visual ${idx + 1}`}
                    className="mono-grade"
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* Full-Screen Obsidian Cinema / Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Visual viewer"
          onClick={() => setLightboxOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 95,
            background: "rgba(11, 11, 12, 0.96)",
            color: "var(--obsidian-ink)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "1.5rem clamp(1rem, 4vw, 3rem)",
          }}
        >
          <div
            style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}
            className="inst-label"
          >
            <span>
              {projectTitle} · {selected + 1} / {safeItems.length}
            </span>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="btn-obs-primary"
              style={{ padding: "0.5rem 1rem" }}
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
              padding: "1.5rem 0",
              minHeight: 0,
            }}
          >
            {currentKind === "video" ? (
              <video
                src={current.url}
                poster={current.posterUrl}
                controls
                autoPlay
                playsInline
                style={{
                  maxWidth: "100%",
                  maxHeight: "76vh",
                  border: "1px solid var(--obsidian-rule)",
                  background: "#000",
                }}
              />
            ) : currentKind === "embed" && currentEmbed ? (
              <iframe
                src={currentEmbed}
                title={current.caption || projectTitle}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                style={{
                  width: "min(960px, 100%)",
                  aspectRatio: "16 / 9",
                  border: "1px solid var(--obsidian-rule)",
                }}
              />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={current.url}
                alt={current.caption || projectTitle}
                style={{
                  maxWidth: "100%",
                  maxHeight: "76vh",
                  objectFit: "contain",
                  border: "1px solid var(--obsidian-rule)",
                }}
              />
            )}
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "1rem",
              borderTop: "1px solid var(--obsidian-rule)",
              paddingTop: "1rem",
            }}
          >
            <span className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
              {current.caption}
            </span>
            {safeItems.length > 1 && (
              <div style={{ display: "flex", gap: "0.5rem" }}>
                <button
                  type="button"
                  onClick={() =>
                    setSelected((prev) => (prev - 1 + safeItems.length) % safeItems.length)
                  }
                  className="btn-obs-outline"
                  style={{ padding: "0.45rem 0.9rem" }}
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  onClick={() => setSelected((prev) => (prev + 1) % safeItems.length)}
                  className="btn-obs-outline"
                  style={{ padding: "0.45rem 0.9rem" }}
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
