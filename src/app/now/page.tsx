import Link from "next/link";
import type { Metadata } from "next";
import { fetchGitHubRepos } from "@/lib/github";
import { getNowEntries } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Now",
  description:
    "What Mendez is currently building, exploring, researching, and prioritizing right now.",
};

export const revalidate = 60;

export default async function NowPage() {
  const [items, repos] = await Promise.all([
    getNowEntries(),
    fetchGitHubRepos(false),
  ]);

  const recentBuilds = repos.slice(0, 4);

  return (
    <div>
      <section className="band-obsidian" style={{ padding: "clamp(4.5rem, 9vw, 7.5rem) 0" }}>
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
            06 / Active Mandate
          </p>
          <h1 className="page-display" style={{ marginTop: "1rem", color: "var(--obsidian-ink)" }}>
            Now.
          </h1>
          <p
            style={{
              marginTop: "1.5rem",
              maxWidth: "600px",
              color: "var(--obsidian-muted)",
              fontSize: "1.04rem",
              lineHeight: 1.7,
            }}
          >
            A grounded snapshot of what Mendez is actively building, exploring, studying,
            and prioritizing right now — paired with live engineering momentum from GitHub.
          </p>
        </div>
      </section>

      <section className="band-pure" style={{ padding: "4.5rem 0 6rem" }}>
        <div className="shell split-dossier" style={{ gap: "3.5rem" }}>
          <div style={{ minWidth: 0 }}>
            <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "1rem" }}>
              Current Focus &amp; Priorities
            </p>
            <div style={{ borderTop: "1px solid var(--rule)" }}>
              {items.map((item, idx) => (
                <div key={item.id} className="now-ledger-row">
                  <span className="inst-label" style={{ color: "var(--muted)" }}>
                    {String(idx + 1).padStart(2, "0")} · {item.category}
                  </span>
                  <div>
                    <h2 className="font-display" style={{ fontSize: "clamp(1.85rem, 3vw, 2.5rem)" }}>
                      {item.title}
                    </h2>
                    <p
                      style={{
                        marginTop: "0.65rem",
                        color: "var(--ink-soft)",
                        lineHeight: 1.72,
                      }}
                    >
                      {item.note}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <div
              style={{
                border: "1px solid var(--ink)",
                background: "var(--canvas)",
                padding: "1.5rem",
              }}
            >
              <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.62rem" }}>
                Live Shipping Pulse (GitHub)
              </p>
              <p style={{ fontSize: "0.84rem", color: "var(--ink-soft)", marginTop: "0.45rem", lineHeight: 1.6 }}>
                Most recently updated backed repositories — proof of active building.
              </p>
              <div style={{ marginTop: "1.25rem", borderTop: "1px solid var(--rule)" }}>
                {recentBuilds.map((repo) => (
                  <Link
                    key={repo.id}
                    href={`/projects/${encodeURIComponent(repo.name)}`}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "baseline",
                      gap: "0.75rem",
                      padding: "0.85rem 0",
                      borderBottom: "1px solid var(--rule)",
                    }}
                  >
                    <span style={{ fontWeight: 600, fontSize: "0.92rem" }}>{repo.name}</span>
                    <span className="inst-label" style={{ color: "var(--muted)", fontSize: "0.58rem" }}>
                      {(repo.pushedAt || repo.updatedAt).slice(0, 10)}
                    </span>
                  </Link>
                ))}
              </div>
              <Link href="/work" className="btn-outline" style={{ marginTop: "1.25rem", width: "100%", textAlign: "center" }}>
                Open Full Archive →
              </Link>
            </div>

            <Link href="/ventures" className="btn-primary">
              Explore Mendez Empire →
            </Link>
          </aside>
        </div>
      </section>
    </div>
  );
}
