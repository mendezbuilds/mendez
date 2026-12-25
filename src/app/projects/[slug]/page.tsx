import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import VisualGallery, { type GalleryItem } from "@/components/VisualGallery";
import { fetchGitHubRepoDetail } from "@/lib/github";
import { getProjectBySlug } from "@/lib/supabase";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (project) {
    return {
      title: project.title,
      description: project.oneLiner,
    };
  }
  const repo = await fetchGitHubRepoDetail(slug);
  if (repo) {
    return {
      title: repo.name,
      description: repo.description,
      openGraph: {
        images: [{ url: repo.extractedImages[0]?.url || repo.previewImageUrl }],
      },
    };
  }
  return { title: "Project Not Found" };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);

  /* ==================== 1. CURATED CASE STUDY (Supabase / Default) ==================== */
  if (project) {
    const galleryItems: GalleryItem[] = [];
    if (project.videoUrl) {
      galleryItems.push({
        url: project.videoUrl,
        caption: `${project.title} — Product Demo`,
        kind: "video",
      });
    }
    if (project.thumbnailUrl) {
      galleryItems.push({
        url: project.thumbnailUrl,
        caption: `${project.title} — Visual Plate`,
        kind: "image",
      });
    }

    // Pull any extra live visuals straight from the linked GitHub repo README
    const repoName = project.githubUrl
      ? project.githubUrl.replace(/\/+$/, "").split("/").pop()
      : null;
    if (repoName) {
      const gh = await fetchGitHubRepoDetail(repoName);
      if (gh) {
        for (const img of gh.extractedImages) {
          if (!galleryItems.some((g) => g.url === img.url)) {
            galleryItems.push({
              url: img.url,
              caption: img.caption,
              kind: img.kind || "image",
              posterUrl: project.thumbnailUrl || undefined,
            });
          }
        }
        if (galleryItems.length === 0) {
          galleryItems.push({
            url: gh.previewImageUrl,
            caption: `${project.title} — Repository Preview`,
            kind: "image",
          });
        }
      }
    }

    if (galleryItems.length === 0) {
      galleryItems.push({
        url: "/images/hafnir-monolith.jpg",
        caption: `${project.title} — Visual Study`,
        kind: "image",
      });
    }

    return (
      <div>
        <div className="band-light" style={{ padding: "1.25rem 0" }}>
          <div
            className="shell inst-label"
            style={{ display: "flex", justifyContent: "space-between", color: "var(--muted)" }}
          >
            <Link href="/work">← Back to Archive</Link>
            <span>Curated Case Study</span>
          </div>
        </div>

        <section className="band-obsidian" style={{ padding: "clamp(4.5rem, 8vw, 7rem) 0" }}>
          <div className="shell">
            <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
              {project.status.replace(/-/g, " ")} {project.category ? `· ${project.category}` : ""}
            </p>
            <h1 className="page-display" style={{ marginTop: "1rem", color: "var(--obsidian-ink)" }}>
              {project.title}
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
              {project.oneLiner}
            </p>
            <div style={{ marginTop: "2rem", display: "flex", flexWrap: "wrap", gap: "0.85rem" }}>
              {project.liveUrl && (
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="btn-obs-primary">
                  Visit Live Site ↗
                </a>
              )}
              {project.githubUrl && (
                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="btn-obs-outline">
                  View Source ↗
                </a>
              )}
            </div>
          </div>
        </section>

        <section className="band-pure" style={{ padding: "4.5rem 0 6rem" }}>
          <div className="shell split-dossier">
            <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem", minWidth: 0 }}>
              <div>
                <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.9rem" }}>
                  Viewable Visuals ({galleryItems.length})
                </p>
                <VisualGallery items={galleryItems} projectTitle={project.title} />
              </div>

              {project.problem && (
                <div>
                  <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.75rem" }}>
                    The Problem
                  </p>
                  <p style={{ fontSize: "1rem", lineHeight: 1.8, color: "var(--ink-soft)" }}>
                    {project.problem}
                  </p>
                </div>
              )}

              <div>
                <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.75rem" }}>
                  The Approach &amp; Build
                </p>
                <p style={{ fontSize: "1rem", lineHeight: 1.8, color: "var(--ink-soft)" }}>
                  {project.description}
                </p>
              </div>

              {project.phases.length > 0 && (
                <div>
                  <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "1rem" }}>
                    Development Phases
                  </p>
                  <div style={{ borderTop: "1px solid var(--rule)" }}>
                    {project.phases.map((phase, i) => (
                      <div
                        key={i}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: "1rem",
                          padding: "0.95rem 0",
                          borderBottom: "1px solid var(--rule)",
                          fontSize: "0.92rem",
                        }}
                      >
                        <span>{phase.name}</span>
                        <span className="inst-label" style={{ color: "var(--muted)" }}>
                          {phase.status === "deferred-paid-addon" ? "Add-on" : phase.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <aside style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
              <div style={{ borderTop: "1px solid var(--rule)", paddingTop: "1.25rem" }}>
                <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.75rem" }}>
                  Technology Stack
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="inst-label"
                      style={{
                        padding: "0.35rem 0.65rem",
                        border: "1px solid var(--rule-strong)",
                        fontSize: "0.66rem",
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {project.contracts.length > 0 && (
                <div style={{ borderTop: "1px solid var(--rule)", paddingTop: "1.25rem" }}>
                  <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.75rem" }}>
                    Deployed Contracts
                  </p>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.9rem" }}>
                    {project.contracts.map((c, idx) => (
                      <div key={idx} style={{ border: "1px solid var(--rule)", padding: "0.9rem" }}>
                        <p style={{ fontWeight: 600, fontSize: "0.88rem" }}>{c.name}</p>
                        <p className="inst-label" style={{ color: "var(--muted)", marginTop: "0.25rem", fontSize: "0.62rem" }}>
                          {c.network}
                        </p>
                        <code
                          style={{
                            display: "block",
                            marginTop: "0.5rem",
                            fontSize: "0.72rem",
                            fontFamily: "var(--font-mono)",
                            wordBreak: "break-all",
                            color: "var(--ink-soft)",
                          }}
                        >
                          {c.address}
                        </code>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <Link href="/contact" className="btn-primary">
                Enquire About Similar Work →
              </Link>
            </aside>
          </div>
        </section>
      </div>
    );
  }

  /* ==================== 2. LIVE GITHUB REPOSITORY PAGE ==================== */
  const repo = await fetchGitHubRepoDetail(slug);
  if (!repo) notFound();

  const ghGallery: GalleryItem[] = [
    ...repo.extractedImages.map((img) => ({
      url: img.url,
      caption: img.caption,
      kind: img.kind || ("image" as const),
      posterUrl: img.kind === "video" ? repo.previewImageUrl : undefined,
    })),
    {
      url: repo.previewImageUrl,
      caption: `${repo.name} — Live GitHub Snapshot`,
      kind: "image",
    },
  ];

  const pushedDate = new Date(repo.pushedAt || repo.updatedAt).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <div>
      <div className="band-light" style={{ padding: "1.25rem 0" }}>
        <div
          className="shell inst-label"
          style={{ display: "flex", justifyContent: "space-between", color: "var(--muted)" }}
        >
          <Link href="/work">← Back to Archive</Link>
          <span>Live GitHub Dossier · {repo.category}</span>
        </div>
      </div>

      <section className="band-obsidian" style={{ padding: "clamp(4.5rem, 8vw, 7rem) 0" }}>
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
            {repo.isPaused ? "Paused / Archived" : "Active"} · {repo.category}
            {repo.language ? ` · ${repo.language}` : ""}
          </p>
          <h1
            className="page-display"
            style={{
              marginTop: "1rem",
              color: "var(--obsidian-ink)",
              wordBreak: "break-word",
            }}
          >
            {repo.name}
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
            {repo.description}
          </p>

          <div style={{ marginTop: "2rem", display: "flex", flexWrap: "wrap", gap: "0.85rem" }}>
            {repo.homepage && (
              <a
                href={repo.homepage}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-obs-primary"
              >
                Visit Live Deployment ↗
              </a>
            )}
            <a
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className={repo.homepage ? "btn-obs-outline" : "btn-obs-primary"}
            >
              Open GitHub Repository ↗
            </a>
          </div>
        </div>
      </section>

      <section className="band-pure" style={{ padding: "4.5rem 0 6rem" }}>
        <div className="shell split-dossier">
          <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem", minWidth: 0 }}>
            <div>
              <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.9rem" }}>
                Project Visuals ({ghGallery.length})
              </p>
              <VisualGallery items={ghGallery} projectTitle={repo.name} />
              <p style={{ fontSize: "0.82rem", color: "var(--muted)", marginTop: "0.65rem" }}>
                Tip: Add screenshots or GIFs to this repo&apos;s <code>README.md</code> on GitHub and
                they automatically appear in this gallery.
              </p>
            </div>

            <div>
              <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.75rem" }}>
                What This Project Is About
              </p>
              <p style={{ fontSize: "1.06rem", lineHeight: 1.82, color: "var(--ink)" }}>
                {repo.autoSummary}
              </p>
            </div>

            {repo.detectedCapabilities.length > 0 && (
              <div>
                <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.9rem" }}>
                  Detected Capabilities &amp; Architecture
                </p>
                <div
                  style={{
                    borderTop: "1px solid var(--rule)",
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  }}
                >
                  {repo.detectedCapabilities.map((cap, idx) => (
                    <div
                      key={cap}
                      style={{
                        padding: "1.1rem 1rem 1.1rem 0",
                        borderBottom: "1px solid var(--rule)",
                        display: "flex",
                        gap: "0.75rem",
                        alignItems: "baseline",
                        fontSize: "0.92rem",
                      }}
                    >
                      <span className="inst-label" style={{ color: "var(--muted)", fontSize: "0.6rem" }}>
                        0{idx + 1}
                      </span>
                      <span>{cap}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {repo.readmeSummary.length > 0 && (
              <div>
                <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.9rem" }}>
                  Documentation Highlights
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
                  {repo.readmeSummary.map((line, i) => (
                    <p
                      key={i}
                      style={{
                        fontSize: "1rem",
                        lineHeight: 1.8,
                        color: "var(--ink-soft)",
                      }}
                    >
                      {line}
                    </p>
                  ))}
                </div>
              </div>
            )}

            {repo.recentCommits.length > 0 && (
              <div>
                <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.9rem" }}>
                  Recent Shipped Updates
                </p>
                <div style={{ borderTop: "1px solid var(--rule)" }}>
                  {repo.recentCommits.map((c, idx) => (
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

            {repo.structureHighlights.length > 0 && (
              <div>
                <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.75rem" }}>
                  Repository Structure
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                  {repo.structureHighlights.map((item) => (
                    <code
                      key={item}
                      style={{
                        fontFamily: "var(--font-mono)",
                        fontSize: "0.76rem",
                        padding: "0.35rem 0.65rem",
                        border: "1px solid var(--rule)",
                        background: "var(--canvas)",
                      }}
                    >
                      {item}
                    </code>
                  ))}
                </div>
              </div>
            )}
          </div>

          <aside style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            {repo.detectedStack.length > 0 && (
              <div style={{ borderTop: "1px solid var(--rule)", paddingTop: "1.25rem" }}>
                <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.75rem" }}>
                  Auto-Detected Stack
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
                  {repo.detectedStack.map((tech) => (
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

            {repo.languagesBreakdown.length > 0 && (
              <div style={{ borderTop: "1px solid var(--rule)", paddingTop: "1.25rem" }}>
                <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.75rem" }}>
                  Language Breakdown
                </p>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                  {repo.languagesBreakdown.map((l) => (
                    <div key={l.name}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.78rem", marginBottom: "0.25rem" }}>
                        <span>{l.name}</span>
                        <span style={{ color: "var(--muted)", fontFamily: "var(--font-mono)" }}>{l.pct}%</span>
                      </div>
                      <div style={{ height: "3px", background: "var(--rule)" }}>
                        <div style={{ height: "100%", width: `${l.pct}%`, background: "var(--ink)" }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div style={{ borderTop: "1px solid var(--rule)", paddingTop: "1.25rem" }}>
              <p className="inst-label" style={{ color: "var(--muted)" }}>Repository Stats</p>
              <div
                style={{
                  marginTop: "0.85rem",
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1rem",
                }}
              >
                <div>
                  <span className="font-display" style={{ fontSize: "2rem" }}>{repo.stars}</span>
                  <span className="inst-label" style={{ display: "block", color: "var(--muted)", fontSize: "0.62rem" }}>Stars</span>
                </div>
                <div>
                  <span className="font-display" style={{ fontSize: "2rem" }}>{repo.forks}</span>
                  <span className="inst-label" style={{ display: "block", color: "var(--muted)", fontSize: "0.62rem" }}>Forks</span>
                </div>
              </div>
            </div>

            <div style={{ borderTop: "1px solid var(--rule)", paddingTop: "1.25rem" }}>
              <p className="inst-label" style={{ color: "var(--muted)" }}>Last Push</p>
              <p style={{ marginTop: "0.35rem", fontWeight: 500 }}>{pushedDate}</p>
            </div>

            <div style={{ borderTop: "1px solid var(--rule)", paddingTop: "1.25rem" }}>
              <p className="inst-label" style={{ color: "var(--muted)" }}>Primary Language</p>
              <p style={{ marginTop: "0.35rem", fontWeight: 500 }}>{repo.language || "Mixed / Multi-stack"}</p>
            </div>

            {repo.topics.length > 0 && (
              <div style={{ borderTop: "1px solid var(--rule)", paddingTop: "1.25rem" }}>
                <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.75rem" }}>
                  Topics
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
                  {repo.topics.map((topic) => (
                    <span
                      key={topic}
                      className="inst-label"
                      style={{
                        padding: "0.35rem 0.65rem",
                        border: "1px solid var(--rule-strong)",
                        fontSize: "0.64rem",
                      }}
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <Link href="/contact" className="btn-primary">
              Discuss This Project →
            </Link>
          </aside>
        </div>
      </section>
    </div>
  );
}
