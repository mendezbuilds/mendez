import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { fetchGitHubRepos } from "@/lib/github";
import { BRAND } from "@/lib/site";
import { getSiteSettings, getVentures } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "The Principal",
  description:
    "Who Mendez is — philosophy, background, interests, ambitions, and the relationship between Mendez and Mendez Empire.",
};

export const revalidate = 60;

export default async function AboutPage() {
  const [settings, ventures, repos] = await Promise.all([
    getSiteSettings(),
    getVentures(false),
    fetchGitHubRepos(false),
  ]);

  const paragraphs = settings.aboutText.split("\n\n").filter((p) => p.trim() !== "");
  const liveDeployments = repos.filter((r) => Boolean(r.homepage)).length;
  const activeVentures = ventures.filter((v) => v.status === "active").length;
  const languages = Array.from(
    new Set(repos.map((r) => r.language).filter((l): l is string => Boolean(l)))
  ).slice(0, 5);

  return (
    <div>
      {/* Opening Header */}
      <section className="band-light" style={{ padding: "clamp(4rem, 8vw, 7rem) 0" }}>
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--muted)" }}>
            01 / The Principal
          </p>
          <h1 className="page-display" style={{ marginTop: "1rem" }}>
            Mendez.
          </h1>
          <p
            className="font-display"
            style={{
              fontSize: "clamp(1.7rem, 3.4vw, 2.75rem)",
              marginTop: "1.5rem",
              maxWidth: "700px",
              lineHeight: 1.12,
              color: "var(--ink)",
            }}
          >
            {settings.siteTagline || BRAND.tagline}
          </p>
        </div>
      </section>

      {/* Main Profile Split */}
      <section className="band-pure">
        <div
          className="shell split-dossier"
          style={{
            paddingTop: "4.5rem",
            paddingBottom: "5rem",
            gap: "3.5rem",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "2.25rem", minWidth: 0 }}>
            <div>
              <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "1rem" }}>
                Behind the Operation
              </p>
              <div style={{ display: "flex", flexDirection: "column", gap: "1.4rem" }}>
                {paragraphs.map((p, i) => (
                  <p
                    key={i}
                    className={i === 0 ? "font-display-upright" : undefined}
                    style={{
                      fontSize: i === 0 ? "clamp(1.5rem, 2.8vw, 2.15rem)" : "1.04rem",
                      lineHeight: i === 0 ? 1.3 : 1.82,
                      color: i === 0 ? "var(--ink)" : "var(--ink-soft)",
                    }}
                  >
                    {p}
                  </p>
                ))}
              </div>
            </div>

            {/* Real Computed Footprint — Zero Fabricated Numbers */}
            <div>
              <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.9rem" }}>
                Live Verified Footprint
              </p>
              <div
                className="grid-3"
                style={{
                  borderTop: "1px solid var(--rule)",
                  borderLeft: "1px solid var(--rule)",
                }}
              >
                {[
                  {
                    label: "Active Ventures",
                    value: String(activeVentures),
                    sub: `${ventures.length} total in Mendez Empire`,
                  },
                  {
                    label: "Backed Repositories",
                    value: String(repos.length),
                    sub: `Synced live from ${BRAND.handle}`,
                  },
                  {
                    label: "Live Deployments",
                    value: String(liveDeployments),
                    sub: languages.length > 0 ? languages.slice(0, 3).join(" · ") : "Multi-stack",
                  },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    style={{
                      padding: "1.4rem",
                      borderRight: "1px solid var(--rule)",
                      borderBottom: "1px solid var(--rule)",
                      background: "var(--canvas)",
                    }}
                  >
                    <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.6rem" }}>
                      {stat.label}
                    </p>
                    <p className="font-display" style={{ fontSize: "2.35rem", marginTop: "0.35rem" }}>
                      {stat.value}
                    </p>
                    <p style={{ fontSize: "0.78rem", color: "var(--muted)", marginTop: "0.3rem" }}>
                      {stat.sub}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Operating Philosophy */}
            <div>
              <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "1rem" }}>
                Operating Philosophy
              </p>
              <div style={{ borderTop: "1px solid var(--rule)" }}>
                {[
                  {
                    num: "01",
                    title: "Build real systems, not noise.",
                    body: "Ideas only matter once they survive contact with users, code, capital, or markets. Shipped work outranks slogans.",
                  },
                  {
                    num: "02",
                    title: "Compound across arenas.",
                    body: "Software sharpens venture execution. Markets sharpen risk discipline. Writing and media sharpen thinking. One individual can connect them deliberately.",
                  },
                  {
                    num: "03",
                    title: "Keep the record honest.",
                    body: "Paused experiments stay in the Archive. Empty ledgers stay empty until real trades are taken. Substance beats inflated optics.",
                  },
                  {
                    num: "04",
                    title: "Think in ecosystems, not gigs.",
                    body: "Every product, relationship, and partnership is evaluated against how it strengthens the long-horizon foundation of Mendez Empire.",
                  },
                ].map((item) => (
                  <div
                    key={item.num}
                    style={{
                      display: "grid",
                      gridTemplateColumns: "48px 1fr",
                      gap: "1rem",
                      padding: "1.35rem 0",
                      borderBottom: "1px solid var(--rule)",
                      alignItems: "baseline",
                    }}
                  >
                    <span className="inst-label" style={{ color: "var(--muted)", fontSize: "0.62rem" }}>
                      {item.num}
                    </span>
                    <div>
                      <h2 className="font-display" style={{ fontSize: "1.55rem" }}>
                        {item.title}
                      </h2>
                      <p style={{ marginTop: "0.45rem", fontSize: "0.94rem", color: "var(--ink-soft)", lineHeight: 1.7 }}>
                        {item.body}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Interests & Ambitions */}
            <div>
              <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "1rem" }}>
                Interests &amp; Direction
              </p>
              <div
                className="grid-2"
                style={{
                  borderTop: "1px solid var(--rule)",
                  borderLeft: "1px solid var(--rule)",
                }}
              >
                {[
                  {
                    title: "Entrepreneurship",
                    note: "Turning focused ideas into independent products, brands, and ventures under Mendez Empire.",
                  },
                  {
                    title: "Software, AI & Games",
                    note: "Full-stack platforms, applied automation, Web3 infrastructure, and Godot game experiments.",
                  },
                  {
                    title: "Markets & Research",
                    note: "Financial markets, macro structure, on-chain mechanics, and disciplined risk frameworks.",
                  },
                  {
                    title: "Media & Long-Term Ambition",
                    note: "Documenting the journey openly, building creative authority, and partnering with serious operators.",
                  },
                ].map((d) => (
                  <div
                    key={d.title}
                    style={{
                      borderRight: "1px solid var(--rule)",
                      borderBottom: "1px solid var(--rule)",
                      padding: "1.6rem",
                      background: "var(--canvas)",
                    }}
                  >
                    <p className="font-display" style={{ fontSize: "1.5rem" }}>
                      {d.title}
                    </p>
                    <p style={{ fontSize: "0.88rem", color: "var(--muted)", marginTop: "0.5rem", lineHeight: 1.65 }}>
                      {d.note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Sticky Dossier Column */}
          <aside style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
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
                src="/images/hero-architecture.jpg"
                alt="Mendez monochrome architectural study"
                fill
                sizes="(max-width: 960px) 100vw, 36vw"
                style={{ objectFit: "cover" }}
              />
            </div>

            <div
              style={{
                borderTop: "1px solid var(--rule)",
                paddingTop: "1.25rem",
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "1rem",
              }}
              className="inst-label"
            >
              <div>
                <span style={{ display: "block", color: "var(--muted)" }}>Individual</span>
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

            <div
              style={{
                border: "1px solid var(--ink)",
                background: "var(--obsidian)",
                color: "var(--obsidian-ink)",
                padding: "1.4rem",
              }}
            >
              <p className="inst-label" style={{ color: "var(--obsidian-muted)", fontSize: "0.6rem" }}>
                Identity vs. Ecosystem
              </p>
              <p style={{ fontSize: "0.88rem", lineHeight: 1.65, marginTop: "0.65rem", color: "var(--obsidian-ink)" }}>
                <strong>Mendez</strong> is the person — the builder, thinker, and trader.{" "}
                <strong>{BRAND.ecosystem}</strong> is the holding ecosystem where ventures
                like HAFNIR, Empire Talent Global, and MZ CLUB live independently.
              </p>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
              <Link href="/ventures" className="btn-primary">
                Explore {BRAND.ecosystem} →
              </Link>
              <Link href="/work" className="btn-outline">
                Inspect Archive &amp; Builds
              </Link>
              <Link href="/contact" className="btn-outline">
                Private Enquiries
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
