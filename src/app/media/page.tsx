import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import MediaGalleryClient from "@/components/MediaGalleryClient";
import OpenChatButton from "@/components/OpenChatButton";
import { getMediaAssets } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Media & Motion",
  description:
    "Live-playing motion videos, launch films, photography, appearances, interviews, and selected publications.",
};

export const revalidate = 60;

export default async function MediaPage() {
  const assets = await getMediaAssets(false);

  return (
    <div>
      <section className="band-light" style={{ padding: "clamp(4rem, 8vw, 7rem) 0" }}>
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--muted)" }}>
            06 / Visual Record &amp; Motion
          </p>
          <h1 className="page-display" style={{ marginTop: "1rem" }}>
            Media &amp; Motion.
          </h1>
          <p
            style={{
              marginTop: "1.5rem",
              maxWidth: "600px",
              color: "var(--ink-soft)",
              fontSize: "1.02rem",
              lineHeight: 1.7,
            }}
          >
            Live-playing motion videos (MP4/WebM/MOV &amp; embeds), photography,
            architectural studies, appearances, and selected publications.
          </p>
          <div style={{ marginTop: "1.75rem", display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
            <OpenChatButton
              label="Discuss a motion project →"
              prefill="Hey Mendez — I'd like to discuss a motion video / launch reel:"
              className="btn-primary"
            />
            <Link href="/learn" className="btn-outline">
              Courses &amp; Build Tutorials (/learn) →
            </Link>
          </div>
        </div>
      </section>

      <section className="band-pure" style={{ padding: "4rem 0 6rem" }}>
        <div className="shell">
          <Suspense fallback={null}>
            <MediaGalleryClient assets={assets} />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
