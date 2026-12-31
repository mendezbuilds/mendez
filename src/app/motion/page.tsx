import type { Metadata } from "next";
import Link from "next/link";
import MotionShowcaseClient from "@/components/MotionShowcaseClient";
import OpenChatButton from "@/components/OpenChatButton";
import { resolveMediaKind } from "@/lib/media-utils";
import { BRAND, SITE_URL } from "@/lib/site";
import { getMediaAssets } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Motion & Films",
  description:
    "Live-playing motion videos, launch films, product reels, and visual edits produced by Mendez.",
  openGraph: {
    title: `Motion & Films | ${BRAND.name}`,
    description:
      "Live-playing motion videos, launch films, product reels, and visual edits produced by Mendez.",
    url: `${SITE_URL}/motion`,
    images: [{ url: "/images/og-banner.jpg", width: 1200, height: 675, alt: BRAND.name }],
  },
};

export const revalidate = 60;

export default async function MotionPage() {
  const allMedia = await getMediaAssets(false);
  const videos = allMedia.filter(
    (item) => item.kind === "video" || resolveMediaKind(item.url, item.kind) !== "image"
  );

  return (
    <div>
      <section
        className="band-obsidian"
        style={{ padding: "clamp(4.5rem, 8vw, 7rem) 0 clamp(3rem, 5vw, 4.5rem)" }}
      >
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
            Screening Room · {videos.length} {videos.length === 1 ? "Reel" : "Reels"}
          </p>
          <h1
            className="page-display"
            style={{ marginTop: "1rem", color: "var(--obsidian-ink)" }}
          >
            Motion &amp; Films.
          </h1>
          <p
            style={{
              marginTop: "1.35rem",
              maxWidth: "600px",
              color: "var(--obsidian-muted)",
              fontSize: "1.02rem",
              lineHeight: 1.72,
            }}
          >
            Made motion videos, product launch reels, and visual edits playing live.
            Tap <strong>Sound On</strong> or <strong>Cinema ↗</strong> on any reel to watch full-screen with audio.
          </p>
          <div style={{ marginTop: "2rem", display: "flex", flexWrap: "wrap", gap: "0.85rem" }}>
            <Link href="/media" className="btn-obs-outline">
              Full Media Archive →
            </Link>
            <Link href="/services" className="btn-obs-primary">
              Commission a Build →
            </Link>
          </div>
        </div>
      </section>

      <section
        className="band-obsidian"
        style={{
          padding: "0 0 clamp(4.5rem, 8vw, 7rem)",
          borderTop: "1px solid var(--obsidian-rule)",
          paddingTop: "clamp(2.5rem, 5vw, 4rem)",
        }}
      >
        <div className="shell">
          <MotionShowcaseClient videos={videos} />
        </div>
      </section>

      <section
        className="band-light"
        style={{ padding: "clamp(3.5rem, 6vw, 5.5rem) 0", textAlign: "center" }}
      >
        <div className="shell" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.1rem" }}>
          <p className="inst-label" style={{ color: "var(--muted)" }}>
            Direct Production
          </p>
          <h2 className="section-display" style={{ maxWidth: "600px" }}>
            Want a motion reel or product launch video?
          </h2>
          <p style={{ color: "var(--ink-soft)", maxWidth: "480px", lineHeight: 1.65 }}>
            Send a brief, reference clip, or product link directly in live chat.
          </p>
          <OpenChatButton
            label="Discuss a motion project →"
            prefill="Hey Mendez — I'd like to discuss a motion video / launch reel:"
            className="btn-primary"
            style={{ marginTop: "0.4rem" }}
          />
        </div>
      </section>
    </div>
  );
}
