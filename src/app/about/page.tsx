import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { BRAND } from "@/lib/site";
import { getSiteSettings } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "The Principal",
  description:
    "Who Mendez is, personal philosophy, core interests, and the distinction between Mendez and Mendez Empire.",
};

export const revalidate = 60;

export default async function AboutPage() {
  const settings = await getSiteSettings();
  const paragraphs = settings.aboutText.split("\n\n").filter((p) => p.trim() !== "");

  return (
    <div>
      <section className="band-light" style={{ padding: "clamp(4rem, 8vw, 7rem) 0" }}>
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--muted)" }}>
            01 / The Principal
          </p>
          <h1 className="page-display" style={{ marginTop: "1rem" }}>
            Mendez.
          </h1>
        </div>
      </section>

      <section className="band-pure">
        <div
          className="shell"
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "3.5rem",
            paddingTop: "4rem",
            paddingBottom: "5rem",
          }}
        >
          <div>
            <div
              style={{
                position: "relative",
                aspectRatio: "4 / 5",
                border: "1px solid var(--ink)",
                overflow: "hidden",
                background: "var(--obsidian)",
              }}
            >
              <Image
                src={settings.avatarUrl || "/images/hero-architecture.jpg"}
                alt="Mendez visual frame"
                fill
                sizes="(max-width: 768px) 100vw, 42vw"
                style={{ objectFit: "cover" }}
              />
            </div>

            <div
              style={{
                marginTop: "1.75rem",
                borderTop: "1px solid var(--rule)",
                paddingTop: "1.25rem",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "1rem",
              }}
              className="inst-label"
            >
              <div>
                <span style={{ display: "block", color: "var(--muted)" }}>Identity</span>
                <span style={{ display: "block", marginTop: "0.25rem" }}>Mendez</span>
              </div>
              <div>
                <span style={{ display: "block", color: "var(--muted)" }}>Ecosystem</span>
                <span style={{ display: "block", marginTop: "0.25rem" }}>{BRAND.ecosystem}</span>
              </div>
              <div>
                <span style={{ display: "block", color: "var(--muted)" }}>Base</span>
                <span style={{ display: "block", marginTop: "0.25rem" }}>{BRAND.location}</span>
              </div>
              <div>
                <span style={{ display: "block", color: "var(--muted)" }}>Handle</span>
                <span style={{ display: "block", marginTop: "0.25rem" }}>{BRAND.handle}</span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            {paragraphs.map((p, i) => (
              <p
                key={i}
                className={i === 0 ? "font-display-upright" : undefined}
                style={{
                  fontSize: i === 0 ? "clamp(1.6rem, 3vw, 2.3rem)" : "1.05rem",
                  lineHeight: i === 0 ? 1.28 : 1.8,
                  color: i === 0 ? "var(--ink)" : "var(--ink-soft)",
                }}
              >
                {p}
              </p>
            ))}

            <div
              className="grid-2"
              style={{
                marginTop: "1.5rem",
                paddingTop: "2rem",
                borderTop: "1px solid var(--rule)",
              }}
            >
              {[
                {
                  title: "Entrepreneurship",
                  note: "Building products, brands, and durable ventures inside Mendez Empire.",
                },
                {
                  title: "Software, AI & Games",
                  note: "Web platforms, automation, Web3 systems, and Godot experiments.",
                },
                {
                  title: "Markets & Web3",
                  note: "Decentralized finance, financial markets, and asymmetric research.",
                },
                {
                  title: "Media & Collaborations",
                  note: "Writing, content, brand partnerships, and long-term alliances.",
                },
              ].map((d) => (
                <div
                  key={d.title}
                  style={{
                    border: "1px solid var(--rule)",
                    padding: "1.5rem",
                    background: "var(--canvas)",
                  }}
                >
                  <p className="font-display" style={{ fontSize: "1.5rem" }}>
                    {d.title}
                  </p>
                  <p style={{ fontSize: "0.88rem", color: "var(--muted)", marginTop: "0.5rem" }}>
                    {d.note}
                  </p>
                </div>
              ))}
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.9rem", marginTop: "1rem" }}>
              <Link href="/ventures" className="btn-primary">
                Explore {BRAND.ecosystem} →
              </Link>
              <Link href="/contact" className="btn-outline">
                Private Enquiries
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
