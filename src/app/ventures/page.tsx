import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { BRAND } from "@/lib/site";
import { getVentures } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Holdings & Ventures",
  description: "Directory of businesses and initiatives inside the Mendez Empire ecosystem.",
};

export const revalidate = 60;

export default async function VenturesPage() {
  const ventures = await getVentures(false);

  return (
    <div>
      <section className="band-light" style={{ padding: "clamp(4rem, 8vw, 7rem) 0" }}>
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--muted)" }}>
            02 / {BRAND.ecosystem}
          </p>
          <h1 className="page-display" style={{ marginTop: "1rem" }}>
            Holdings.
          </h1>
          <p
            style={{
              marginTop: "1.5rem",
              maxWidth: "600px",
              color: "var(--ink-soft)",
              fontSize: "1.02rem",
            }}
          >
            Businesses, initiatives, and planned ventures operating under the{" "}
            <strong style={{ color: "var(--ink)" }}>{BRAND.ecosystem}</strong> parent
            ecosystem. Manage every division directly inside <code>/studio</code>.
          </p>
        </div>
      </section>

      <section className="band-pure" style={{ padding: "4.5rem 0 6rem" }}>
        <div className="shell">
          <div className="grid-2">
            {ventures.map((v, idx) => (
              <Link
                key={v.slug}
                href={`/ventures/${v.slug}`}
                style={{
                  border: "1px solid var(--ink)",
                  background: v.isFlagship ? "var(--obsidian)" : "var(--canvas)",
                  color: v.isFlagship ? "var(--obsidian-ink)" : "var(--ink)",
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                }}
              >
                <div style={{ position: "relative", aspectRatio: "16 / 9", overflow: "hidden" }}>
                  <Image
                    src={v.coverUrl || "/images/hafnir-monolith.jpg"}
                    alt={v.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    style={{ objectFit: "cover" }}
                  />
                </div>
                <div
                  style={{
                    padding: "2rem",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "1.5rem",
                    flex: 1,
                  }}
                >
                  <div>
                    <div
                      className="inst-label"
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        color: v.isFlagship ? "var(--obsidian-muted)" : "var(--muted)",
                      }}
                    >
                      <span>Division 0{idx + 1} · {v.category}</span>
                      <span>{v.status}</span>
                    </div>
                    <h2 className="font-display" style={{ fontSize: "clamp(2.2rem, 4vw, 3.2rem)", marginTop: "0.9rem" }}>
                      {v.name}
                    </h2>
                    <p
                      style={{
                        marginTop: "0.75rem",
                        fontSize: "0.94rem",
                        lineHeight: 1.65,
                        color: v.isFlagship ? "var(--obsidian-muted)" : "var(--ink-soft)",
                      }}
                    >
                      {v.summary}
                    </p>
                  </div>
                  <span className="inst-label">Open Dossier →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
