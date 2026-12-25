import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { fetchGitHubRepoDetail } from "@/lib/github";
import { BRAND } from "@/lib/site";
import { getVentures } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Holdings & Ventures — Mendez Empire",
  description:
    "Centerpiece directory of businesses, flagship platforms, developing initiatives, and future operations inside Mendez Empire.",
};

export const revalidate = 60;

export default async function VenturesPage() {
  const [ventures, hafnirRepo] = await Promise.all([
    getVentures(false),
    fetchGitHubRepoDetail("hafnir-gate"),
  ]);

  const flagship = ventures.find((v) => v.isFlagship) || ventures[0];
  const others = ventures.filter((v) => v.slug !== flagship?.slug);
  const activeCount = ventures.filter((v) => v.status === "active").length;
  const devCount = ventures.filter((v) => v.status === "developing").length;
  const plannedCount = ventures.filter((v) => v.status === "planned").length;

  return (
    <div>
      {/* Header Band */}
      <section className="band-obsidian" style={{ padding: "clamp(4.5rem, 9vw, 7.5rem) 0" }}>
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
            02 / {BRAND.ecosystem} · Centerpiece
          </p>
          <h1 className="page-display" style={{ marginTop: "1rem", color: "var(--obsidian-ink)" }}>
            Holdings.
          </h1>
          <p
            style={{
              marginTop: "1.5rem",
              maxWidth: "660px",
              color: "var(--obsidian-muted)",
              fontSize: "1.06rem",
              lineHeight: 1.72,
            }}
          >
            {BRAND.ecosystem} is the parent ecosystem housing Mendez&apos;s operating
            ventures, platforms, and future initiatives. Each division carries its own
            identity, technical architecture, and honest development stage.
          </p>

          <div
            className="grid-3"
            style={{
              marginTop: "3rem",
              borderTop: "1px solid var(--obsidian-rule)",
              borderLeft: "1px solid var(--obsidian-rule)",
              maxWidth: "680px",
            }}
          >
            {[
              { label: "Active", value: String(activeCount) },
              { label: "Developing", value: String(devCount) },
              { label: "Planned", value: String(plannedCount) },
            ].map((s) => (
              <div
                key={s.label}
                style={{
                  padding: "1.25rem 1.4rem",
                  borderRight: "1px solid var(--obsidian-rule)",
                  borderBottom: "1px solid var(--obsidian-rule)",
                }}
              >
                <p className="inst-label" style={{ color: "var(--obsidian-muted)", fontSize: "0.6rem" }}>
                  {s.label}
                </p>
                <p className="font-display" style={{ fontSize: "2.1rem", marginTop: "0.25rem" }}>
                  {s.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Flagship Venture Deep Spotlight */}
      {flagship && (
        <section className="band-pure" style={{ padding: "4.5rem 0 3.5rem" }}>
          <div className="shell">
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", gap: "1rem", marginBottom: "1.5rem" }}>
              <p className="inst-label" style={{ color: "var(--muted)" }}>
                Division 01 · Flagship Operation
              </p>
              <span className="inst-label" style={{ fontSize: "0.64rem" }}>
                Status: {flagship.status}
              </span>
            </div>

            <div className="flagship-grid">
              <div className="flagship-media">
                <Image
                  src={flagship.coverUrl || "/images/hafnir-monolith.jpg"}
                  alt={flagship.name}
                  fill
                  sizes="(max-width: 900px) 100vw, 55vw"
                  style={{ objectFit: "cover" }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    padding: "2rem",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    background:
                      "linear-gradient(to top, rgba(11,11,12,0.86) 0%, rgba(11,11,12,0.16) 65%)",
                  }}
                >
                  <div className="inst-label" style={{ display: "flex", justifyContent: "space-between", color: "var(--obsidian-muted)" }}>
                    <span>{flagship.category}</span>
                    <span>{BRAND.ecosystem}</span>
                  </div>
                  <h2 className="font-display" style={{ fontSize: "clamp(3.2rem, 8vw, 6.2rem)" }}>
                    {flagship.name}
                  </h2>
                </div>
              </div>

              <div
                style={{
                  padding: "clamp(2rem, 4vw, 3rem)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "1.75rem",
                }}
              >
                <div>
                  <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
                    Live Architectural Summary
                  </p>
                  <p
                    style={{
                      marginTop: "0.9rem",
                      color: "var(--obsidian-ink)",
                      fontSize: "0.98rem",
                      lineHeight: 1.75,
                    }}
                  >
                    {hafnirRepo?.readmeSummary[0] || flagship.summary}
                  </p>
                  {hafnirRepo?.readmeSummary[1] && (
                    <p
                      style={{
                        marginTop: "0.75rem",
                        color: "var(--obsidian-muted)",
                        fontSize: "0.9rem",
                        lineHeight: 1.7,
                      }}
                    >
                      {hafnirRepo.readmeSummary[1]}
                    </p>
                  )}

                  {hafnirRepo && hafnirRepo.detectedStack.length > 0 && (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "1.35rem" }}>
                      {hafnirRepo.detectedStack.slice(0, 6).map((tech) => (
                        <span
                          key={tech}
                          className="inst-label"
                          style={{
                            padding: "0.3rem 0.6rem",
                            border: "1px solid var(--obsidian-rule)",
                            fontSize: "0.58rem",
                            color: "var(--obsidian-muted)",
                          }}
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
                  <Link href={`/ventures/${flagship.slug}`} className="btn-obs-primary">
                    Open {flagship.name} Dossier →
                  </Link>
                  {(flagship.externalUrl || hafnirRepo?.homepage) && (
                    <a
                      href={flagship.externalUrl || hafnirRepo?.homepage || "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-obs-outline"
                    >
                      Live Site ↗
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Remaining Divisions */}
      <section className="band-pure" style={{ padding: "2rem 0 5rem" }}>
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "1.5rem" }}>
            Ecosystem Divisions &amp; Developing Initiatives
          </p>
          <div className="grid-2" style={{ gap: "1.75rem" }}>
            {others.map((v, idx) => (
              <Link
                key={v.slug}
                href={`/ventures/${v.slug}`}
                style={{
                  border: "1px solid var(--ink)",
                  background: "var(--canvas)",
                  color: "var(--ink)",
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                }}
              >
                <div style={{ position: "relative", aspectRatio: "16 / 9", overflow: "hidden" }}>
                  <Image
                    src={v.coverUrl || "/images/archive-corridor.jpg"}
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
                        color: "var(--muted)",
                      }}
                    >
                      <span>Division 0{idx + 2} · {v.category}</span>
                      <span>{v.status}</span>
                    </div>
                    <h2 className="font-display" style={{ fontSize: "clamp(2.1rem, 4vw, 3rem)", marginTop: "0.85rem" }}>
                      {v.name}
                    </h2>
                    <p
                      style={{
                        marginTop: "0.75rem",
                        fontSize: "0.94rem",
                        lineHeight: 1.7,
                        color: "var(--ink-soft)",
                      }}
                    >
                      {v.summary}
                    </p>
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }} className="inst-label">
                    <span>Open Dossier →</span>
                    {v.externalUrl && <span style={{ color: "var(--muted)", fontSize: "0.6rem" }}>Live Build</span>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Future Holdings & Mandate */}
      <section className="band-light" style={{ padding: "4.5rem 0 6rem" }}>
        <div className="shell">
          <div style={{ maxWidth: "620px", marginBottom: "2.5rem" }}>
            <p className="inst-label" style={{ color: "var(--muted)" }}>
              Expansion Mandate
            </p>
            <h2 className="section-display" style={{ marginTop: "0.75rem" }}>
              Future Ventures<br />&amp; Operations.
            </h2>
            <p style={{ marginTop: "1rem", color: "var(--ink-soft)", lineHeight: 1.75 }}>
              The structure of {BRAND.ecosystem} is intentionally built to expand without
              rewriting Mendez&apos;s personal brand. Future products, acquisitions, and
              partnerships plug straight in as standalone dossiers.
            </p>
          </div>

          <div
            className="grid-3"
            style={{
              borderTop: "1px solid var(--rule)",
              borderLeft: "1px solid var(--rule)",
            }}
          >
            {[
              {
                num: "01",
                title: "Incubated Products",
                body: "Software, Web3 infrastructure, AI workflows, and consumer tools built in-house from concept through live deployment.",
              },
              {
                num: "02",
                title: "Strategic Investments",
                body: "Long-horizon exposure across digital assets, early-stage teams, and asymmetric ideas aligned with the core thesis.",
              },
              {
                num: "03",
                title: "Partnerships & Media",
                body: "Joint ventures, distribution deals, brand partnerships, and selective advisory mandates under the Mendez Empire umbrella.",
              },
            ].map((item) => (
              <div
                key={item.num}
                style={{
                  padding: "2rem",
                  borderRight: "1px solid var(--rule)",
                  borderBottom: "1px solid var(--rule)",
                  background: "var(--canvas-pure)",
                }}
              >
                <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.62rem" }}>
                  Track {item.num}
                </p>
                <p className="font-display" style={{ fontSize: "1.65rem", marginTop: "0.65rem" }}>
                  {item.title}
                </p>
                <p style={{ marginTop: "0.65rem", fontSize: "0.9rem", color: "var(--ink-soft)", lineHeight: 1.7 }}>
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
