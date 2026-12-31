import Link from "next/link";
import type { Metadata } from "next";
import MediaGalleryClient from "@/components/MediaGalleryClient";
import { getMediaAssets } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Media",
  description:
    "Curated photography, playable videos, appearances, interviews, and selected publications.",
};

export const revalidate = 60;

export default async function MediaPage() {
  const assets = await getMediaAssets(false);

  return (
    <div>
      <section className="band-light" style={{ padding: "clamp(4rem, 8vw, 7rem) 0" }}>
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--muted)" }}>
            06 / Visual Record
          </p>
          <h1 className="page-display" style={{ marginTop: "1rem" }}>
            Media.
          </h1>
          <p
            style={{
              marginTop: "1.5rem",
              maxWidth: "580px",
              color: "var(--ink-soft)",
              fontSize: "1.02rem",
            }}
          >
            Curated photography, playable videos (MP4/WebM &amp; embeds), architectural
            studies, appearances, and selected publications.
          </p>
          <div style={{ marginTop: "1.75rem", display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
            <Link href="/motion" className="btn-primary">
              Motion &amp; Films (/motion) →
            </Link>
            <Link href="/learn" className="btn-outline">
              Courses &amp; Build Tutorials (/learn) →
            </Link>
          </div>
        </div>
      </section>

      <section className="band-pure" style={{ padding: "4rem 0 6rem" }}>
        <div className="shell">
          <MediaGalleryClient assets={assets} />
        </div>
      </section>
    </div>
  );
}
