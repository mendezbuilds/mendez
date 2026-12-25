"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { GitHubRepo, ProjectRecord } from "@/lib/types";

const CATEGORIES = [
  "All",
  "Active",
  "Archived / Paused",
  "Godot / Games",
  "Web3",
  "AI & Automation",
  "Software",
] as const;

export default function WorkArchiveClient({
  projects,
  initialRepos,
  githubUsername,
}: {
  projects: ProjectRecord[];
  initialRepos: GitHubRepo[];
  githubUsername: string;
}) {
  const [filter, setFilter] = useState<(typeof CATEGORIES)[number]>("All");
  const [query, setQuery] = useState("");
  const [repos, setRepos] = useState<GitHubRepo[]>(initialRepos);
  const [syncing, setSyncing] = useState(false);

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await fetch("/api/github/repos?refresh=1");
      if (res.ok) {
        const data = (await res.json()) as { repos: GitHubRepo[] };
        setRepos(data.repos || []);
      }
    } finally {
      setSyncing(false);
    }
  };

  const activeRepos = useMemo(() => repos.filter((r) => !r.isPaused), [repos]);

  const filteredRepos = useMemo(() => {
    const q = query.trim().toLowerCase();
    return repos.filter((r) => {
      if (filter === "Active" && r.isPaused) return false;
      if (filter === "Archived / Paused" && !r.isPaused) return false;
      if (
        filter !== "All" &&
        filter !== "Active" &&
        filter !== "Archived / Paused" &&
        r.category !== filter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        (r.language || "").toLowerCase().includes(q) ||
        r.topics.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [repos, filter, query]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "5rem" }}>
      {/* Active Projects Visual Showcase Grid */}
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            flexWrap: "wrap",
            gap: "1rem",
            marginBottom: "1.75rem",
          }}
        >
          <div>
            <p className="inst-label" style={{ color: "var(--muted)" }}>
              Active Builds — Dedicated Pages &amp; Visuals
            </p>
            <h2 className="section-display" style={{ marginTop: "0.4rem" }}>
              Active Projects.
            </h2>
          </div>
          <span className="inst-label" style={{ color: "var(--muted)" }}>
            {projects.length + activeRepos.length} Active Entries
          </span>
        </div>

        <div className="grid-3" style={{ gap: "1.25rem" }}>
          {projects.map((p) => (
            <Link
              key={p.slug}
              href={`/projects/${p.slug}`}
              style={{
                border: "1px solid var(--ink)",
                background: "var(--obsidian)",
                color: "var(--obsidian-ink)",
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
              }}
            >
              <div style={{ aspectRatio: "16 / 9", overflow: "hidden", background: "#121214" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={p.thumbnailUrl || "/images/hafnir-monolith.jpg"}
                  alt={p.title}
                  className="media-plate-img mono-grade"
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
              </div>
              <div
                style={{
                  padding: "1.35rem",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "1rem",
                  flex: 1,
                }}
              >
                <div>
                  <p className="inst-label" style={{ color: "var(--obsidian-muted)", fontSize: "0.62rem" }}>
                    Featured · {p.status.replace(/-/g, " ")}
                  </p>
                  <p className="font-display" style={{ fontSize: "1.8rem", marginTop: "0.35rem" }}>
                    {p.title}
                  </p>
                  <p style={{ fontSize: "0.84rem", color: "var(--obsidian-muted)", marginTop: "0.4rem" }}>
                    {p.oneLiner}
                  </p>
                </div>
                <span className="inst-label" style={{ fontSize: "0.64rem" }}>
                  Open Project Page →
                </span>
              </div>
            </Link>
          ))}

          {activeRepos.slice(0, 5).map((repo) => (
            <Link
              key={repo.id}
              href={`/projects/${encodeURIComponent(repo.name)}`}
              style={{
                border: "1px solid var(--rule-strong)",
                background: "var(--canvas)",
                color: "var(--ink)",
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
              }}
            >
              <div style={{ aspectRatio: "16 / 9", overflow: "hidden", background: "var(--obsidian)" }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`https://opengraph.githubassets.com/1/${encodeURIComponent(githubUsername)}/${encodeURIComponent(repo.name)}`}
                  alt={`${repo.name} visual preview`}
                  className="media-plate-img mono-grade"
                  style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  loading="lazy"
                />
              </div>
              <div
                style={{
                  padding: "1.35rem",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "1rem",
                  flex: 1,
                }}
              >
                <div>
                  <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.62rem" }}>
                    Active · {repo.category}
                  </p>
                  <p className="font-display" style={{ fontSize: "1.65rem", marginTop: "0.35rem", wordBreak: "break-word" }}>
                    {repo.name}
                  </p>
                  <p style={{ fontSize: "0.84rem", color: "var(--ink-soft)", marginTop: "0.4rem" }}>
                    {repo.description}
                  </p>
                </div>
                <span className="inst-label" style={{ fontSize: "0.64rem" }}>
                  Open Visual Dossier →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Live GitHub Auto-Sync Index (incl. Godot & paused/archived builds!) */}
      <div>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "1.5rem",
            marginBottom: "2rem",
          }}
        >
          <div>
            <p className="inst-label" style={{ color: "var(--muted)" }}>
              Complete Index · @{githubUsername}
            </p>
            <h2 className="section-display" style={{ marginTop: "0.5rem" }}>
              Open &amp; Paused Archive.
            </h2>
            <p style={{ marginTop: "0.75rem", color: "var(--ink-soft)", maxWidth: "600px" }}>
              Click any project below to open its dedicated page with live visuals, README
              screenshots, documentation, and links.
            </p>
          </div>

          <button
            type="button"
            onClick={handleSync}
            disabled={syncing}
            className="btn-outline"
          >
            {syncing ? "Syncing..." : "Refresh from GitHub ↻"}
          </button>
        </div>

        {/* Filters + Search */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
            paddingBottom: "1.5rem",
            borderBottom: "1px solid var(--rule)",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
            {CATEGORIES.map((cat) => {
              const active = filter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilter(cat)}
                  className={active ? "btn-primary" : "btn-outline"}
                  style={{ padding: "0.45rem 0.9rem", fontSize: "0.68rem" }}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter repos (e.g. godot, solidity)..."
            className="office-input"
            style={{ maxWidth: "260px", padding: "0.45rem 0", fontSize: "0.86rem" }}
          />
        </div>

        {filteredRepos.length === 0 ? (
          <div
            style={{
              padding: "3.5rem 1.5rem",
              borderBottom: "1px solid var(--rule)",
              textAlign: "center",
              color: "var(--muted)",
            }}
          >
            <p className="inst-label">No matching repositories found</p>
            <p style={{ fontSize: "0.9rem", marginTop: "0.5rem" }}>
              Push a repo to github.com/{githubUsername} (add topic <code>godot</code> for
              games) and click Refresh.
            </p>
          </div>
        ) : (
          <div>
            {filteredRepos.map((repo, idx) => (
              <Link
                key={repo.id}
                href={`/projects/${encodeURIComponent(repo.name)}`}
                className="division-row"
              >
                <span className="inst-label row-muted">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <div>
                  <span
                    className="font-display"
                    style={{ fontSize: "clamp(1.5rem, 2.6vw, 2.15rem)", display: "block" }}
                  >
                    {repo.name}
                  </span>
                  <span className="inst-label row-muted" style={{ fontSize: "0.65rem" }}>
                    {repo.language || "Mixed"} · {repo.category}
                  </span>
                </div>
                <span className="row-muted" style={{ fontSize: "0.92rem" }}>
                  {repo.description}
                </span>
                <span className="inst-label row-muted">
                  {repo.isPaused ? "Paused / Archived" : "Open Page"} →
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
