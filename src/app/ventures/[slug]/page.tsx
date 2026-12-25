import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { fetchGitHubRepoDetail } from "@/lib/github";
import { BRAND } from "@/lib/site";
import { getVentureBySlug } from "@/lib/supabase";

const VENTURE_REPO_MAP: Record<string, string> = {
  hafnir: "hafnir-gate",
  "empire-talent-global": "empiretalentglb",
};

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const venture = await getVentureBySlug(slug);
  if (!venture) return { title: "Venture Not Found" };
  return {
    title: `${venture.name} — ${BRAND.ecosystem}`,
    description: venture.summary,
  };
}

export default async function VentureDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const venture = await getVentureBySlug(slug);
  if (!venture) notFound();

  const linkedRepoName = VENTURE_REPO_MAP[slug.toLowerCase()];
  const linkedRepo = linkedRepoName ? await fetchGitHubRepoDetail(linkedRepoName) : null;
  const isPlaceholderDesc =
    venture.description.includes("[Editable Venture Copy]") ||
    slug.toLowerCase() === "hafnir";
  const liveSiteUrl = venture.externalUrl || linkedRepo?.homepage || "";

  return (
    <div>
      <div className="band-light" style={{ padding: "1.25rem 0" }}>
        <div
          className="shell inst-label"
          style={{
            display: "flex",
            justifyContent: "space-between",
            color: "var(--muted)",
          }}
        >
          <Link href="/ventures">← All Holdings</Link>
          <span>{BRAND.ecosystem} · Venture Dossier</span>
        </div>
      </div>

      <section className="band-obsidian" style={{ padding: "clamp(4.5rem, 9vw, 7.5rem) 0" }}>
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
            {venture.category} · {venture.status}
          </p>
          <h1 className="page-display" style={{ marginTop: "1rem", color: "var(--obsidian-ink)" }}>
            {venture.name}
          </h1>
          <p
            style={{
              marginTop: "1.5rem",
              maxWidth: "680px",
              fontSize: "1.12rem",
              color: "var(--obsidian-muted)",
              lineHeight: 1.65,
            }}
          >
            {isPlaceholderDesc && linkedRepo ? linkedRepo.autoSummary : venture.summary}
          </p>

          <div style={{ marginTop: "2rem", display: "flex", flexWrap: "wrap", gap: "0.85rem" }}>
            {liveSiteUrl && (
              <a
                href={liveSiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-obs-primary"
              >
                Visit Live Platform ↗
              </a>
            )}
            {linkedRepo && (
              <Link href={`/projects/${encodeURIComponent(linkedRepo.name)}`} className="btn-obs-outline">
                Full Engineering Dossier →
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="band-pure" style={{ padding: "4.5rem 0 6rem" }}>
        <div className="shell split-dossier">
          <div style={{ display: "flex", flexDirection: "column", gap: "2.25rem", minWidth: 0 }}>
            <div
              style={{
                position: "relative",
                aspectRatio: "16 / 9",
                border: "1px solid var(--ink)",
                overflow: "hidden",
              }}
            >
              <Image
                src={venture.coverUrl || "/images/hafnir-monolith.jpg"}
                alt={venture.name}
                fill
                sizes="(max-width: 960px) 100vw, 60vw"
                style={{ objectFit: "cover" }}
              />
            </div>

            <div>
              <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.9rem" }}>
                Overview &amp; Mandate
              </p>
              {isPlaceholderDesc && linkedRepo && linkedRepo.readmeSummary.length > 0 ? (
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  {linkedRepo.readmeSummary.map((line, idx) => (
                    <p
                      key={idx}
                      style={{ fontSize: "1.02rem", lineHeight: 1.8, color: "var(--ink-soft)" }}
                    >
                      {line}
                    </p>
                  ))}
                </div>
              ) : (
                <p style={{ fontSize: "1.02rem", lineHeight: 1.8, color: "var(--ink-soft)", whiteSpace: "pre-wrap" }}>
                  {isPlaceholderDesc && linkedRepo ? linkedRepo.autoSummary : venture.description}
                </p>
              )}
            </div>

            {linkedRepo && linkedRepo.detectedCapabilities.length > 0 && (
              <div>
                <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.9rem" }}>
                  Live System Capabilities (Synced from {linkedRepo.name})
                </p>
                <div
                  style={{
                    borderTop: "1px solid var(--rule)",
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  }}
                >
                  {linkedRepo.detectedCapabilities.map((cap, i) => (
                    <div
                      key={cap}
                      style={{
                        padding: "1rem 1rem 1rem 0",
                        borderBottom: "1px solid var(--rule)",
                        display: "flex",
                        gap: "0.75rem",
                        alignItems: "baseline",
                        fontSize: "0.92rem",
                      }}
                    >
                      <span className="inst-label" style={{ color: "var(--muted)", fontSize: "0.6rem" }}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>{cap}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {linkedRepo && linkedRepo.recentCommits.length > 0 && (
              <div>
                <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.9rem" }}>
                  Recent Shipped Updates
                </p>
                <div style={{ borderTop: "1px solid var(--rule)" }}>
                  {linkedRepo.recentCommits.map((c, idx) => (
                    <div
                      key={`${c.date}-${idx}`}
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        gap: "0.5rem 1.5rem",
                        padding: "0.9rem 0",
                        borderBottom: "1px solid var(--rule)",
                        fontSize: "0.92rem",
                      }}
                    >
                      <span>{c.message}</span>
                      <span className="inst-label" style={{ color: "var(--muted)", fontSize: "0.62rem" }}>
                        {c.date}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <div style={{ borderTop: "1px solid var(--rule)", paddingTop: "1.25rem" }}>
              <p className="inst-label" style={{ color: "var(--muted)" }}>Parent Ecosystem</p>
              <p style={{ fontSize: "1.15rem", fontWeight: 600, marginTop: "0.4rem" }}>
                {BRAND.ecosystem}
              </p>
            </div>
            <div style={{ borderTop: "1px solid var(--rule)", paddingTop: "1.25rem" }}>
              <p className="inst-label" style={{ color: "var(--muted)" }}>Status</p>
              <p className="inst-label" style={{ marginTop: "0.4rem" }}>{venture.status}</p>
            </div>
            {linkedRepo && linkedRepo.detectedStack.length > 0 && (
              <div style={{ borderTop: "1px solid var(--rule)", paddingTop: "1.25rem" }}>
                <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.75rem" }}>
                  Core Stack
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
                  {linkedRepo.detectedStack.map((tech) => (
                    <span
                      key={tech}
                      className="inst-label"
                      style={{
                        padding: "0.35rem 0.65rem",
                        border: "1px solid var(--rule-strong)",
                        fontSize: "0.64rem",
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {liveSiteUrl && (
              <a
                href={liveSiteUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
              >
                Visit Official Site ↗
              </a>
            )}
            <Link href="/contact" className="btn-primary">
              Enquire About {venture.name} →
            </Link>
          </aside>
        </div>
      </section>
    </div>
  );
}
