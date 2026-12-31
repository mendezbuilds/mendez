"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { getEmbedUrl, resolveMediaKind } from "@/lib/media-utils";
import type { MediaAsset } from "@/lib/types";

const KINDS = [
  "all",
  "video",
  "photography",
  "appearance",
  "interview",
  "publication",
] as const;

type KindFilter = (typeof KINDS)[number];

export default function MediaGalleryClient({ assets }: { assets: MediaAsset[] }) {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get("filter");
  const initialFilter: KindFilter =
    initialParam && (KINDS as readonly string[]).includes(initialParam)
      ? (initialParam as KindFilter)
      : "all";

  const [filter, setFilter] = useState<KindFilter>(initialFilter);
  const [active, setActive] = useState<MediaAsset | null>(null);

  const filtered =
    filter === "all"
      ? assets
      : filter === "video"
      ? assets.filter((a) => a.kind === "video" || resolveMediaKind(a.url, a.kind) !== "image")
      : assets.filter((a) => a.kind === filter);

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [active]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
      {/* Filter Bar */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.5rem",
          paddingBottom: "1.5rem",
          borderBottom: "1px solid var(--rule)",
        }}
      >
        {KINDS.map((k) => {
          const on = filter === k;
          return (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k)}
              className={on ? "btn-primary" : "btn-outline"}
              style={{ padding: "0.45rem 0.9rem", fontSize: "0.68rem" }}
            >
              {k === "all" ? `All (${assets.length})` : k === "video" ? "Motion & Video" : k}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div
          style={{
            padding: "4rem 1.5rem",
            border: "1px solid var(--rule)",
            textAlign: "center",
            color: "var(--muted)",
          }}
        >
          <p className="inst-label">No entries in this category yet</p>
          <p style={{ fontSize: "0.9rem", marginTop: "0.5rem" }}>
            Photography, films, and visual records appear here as they are published.
          </p>
        </div>
      ) : (
        <div className="grid-2" style={{ gap: "1.75rem" }}>
          {filtered.map((asset, idx) => {
            const mediaKind = resolveMediaKind(asset.url, asset.kind);
            const embedUrl = mediaKind === "embed" ? getEmbedUrl(asset.url) : null;
            const spanFull = idx === 0 && filter === "all" && filtered.length % 2 === 1;

            return (
              <figure
                key={asset.id}
                className="media-plate"
                style={{
                  border: "1px solid var(--ink)",
                  background: "var(--canvas)",
                  gridColumn: spanFull ? "1 / -1" : undefined,
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  style={{
                    position: "relative",
                    aspectRatio: spanFull ? "21 / 9" : "16 / 10",
                    background: "var(--obsidian)",
                    overflow: "hidden",
                  }}
                >
                  {mediaKind === "video" ? (
                    <video
                      src={asset.url}
                      controls
                      autoPlay
                      muted
                      loop
                      playsInline
                      preload="auto"
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  ) : mediaKind === "embed" && embedUrl ? (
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
                    <button
                      type="button"
                      onClick={() => setActive(asset)}
                      aria-label={`Open ${asset.title}`}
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
                        src={asset.url}
                        alt={asset.title}
                        className="media-plate-img"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                    </button>
                  )}

                  {mediaKind === "video" && (
                    <button
                      type="button"
                      onClick={() => setActive(asset)}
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
                </div>

                <figcaption
                  style={{
                    padding: "1.25rem 1.5rem",
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    gap: "0.75rem",
                    alignItems: "baseline",
                  }}
                >
                  <div>
                    <p className="font-display" style={{ fontSize: "1.55rem" }}>
                      {asset.title}
                    </p>
                    {asset.caption && (
                      <p
                        style={{
                          fontSize: "0.86rem",
                          color: "var(--muted)",
                          marginTop: "0.25rem",
                        }}
                      >
                        {asset.caption}
                      </p>
                    )}
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
                    <span className="inst-label" style={{ color: "var(--muted)" }}>
                      {mediaKind === "video" || mediaKind === "embed"
                        ? "Playable Video"
                        : asset.kind}
                    </span>
                    {asset.externalUrl && (
                      <a
                        href={asset.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inst-label"
                        style={{ textDecoration: "underline", textUnderlineOffset: "4px" }}
                      >
                        Source ↗
                      </a>
                    )}
                  </div>
                </figcaption>
              </figure>
            );
          })}
        </div>
      )}

      {/* Full-Screen Obsidian Cinema / Lightbox Modal */}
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
            background: "rgba(11, 11, 12, 0.96)",
            color: "var(--obsidian-ink)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "1.5rem clamp(1rem, 4vw, 3rem)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
            className="inst-label"
          >
            <span>
              {active.title} · {active.kind}
            </span>
            <button
              type="button"
              onClick={() => setActive(null)}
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
            {resolveMediaKind(active.url, active.kind) === "video" ? (
              <video
                src={active.url}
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
            ) : getEmbedUrl(active.url) ? (
              <iframe
                src={getEmbedUrl(active.url) || undefined}
                title={active.title}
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
                src={active.url}
                alt={active.title}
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
            className="inst-label"
            style={{
              borderTop: "1px solid var(--obsidian-rule)",
              paddingTop: "1rem",
              color: "var(--obsidian-muted)",
            }}
          >
            {active.caption || active.title}
          </div>
        </div>
      )}
    </div>
  );
}
