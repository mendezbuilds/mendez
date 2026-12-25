import type { Metadata } from "next";
import WorkArchiveClient from "@/components/WorkArchiveClient";
import { fetchGitHubRepos } from "@/lib/github";
import { GITHUB_USERNAME } from "@/lib/site";
import { getProjects } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Work & Archive",
  description:
    "A permanent record of Mendez's products, experiments, ideas, Godot prototypes, Web3 systems, and projects worth preserving.",
};

export const revalidate = 60;

export default async function WorkPage() {
  const [projects, repos] = await Promise.all([
    getProjects(),
    fetchGitHubRepos(false),
  ]);

  const deployedCount = repos.filter((r) => Boolean(r.homepage)).length;
  const pausedOrExp = repos.filter((r) => r.isPaused || r.category === "Godot / Games" || r.category === "Experiment").length;

  return (
    <div>
      <section className="band-light" style={{ padding: "clamp(4rem, 8vw, 7rem) 0" }}>
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--muted)" }}>
            03 / Permanent Record
          </p>
          <h1 className="page-display" style={{ marginTop: "1rem" }}>
            Archive.
          </h1>
          <p
            style={{
              marginTop: "1.5rem",
              maxWidth: "660px",
              color: "var(--ink-soft)",
              fontSize: "1.04rem",
              lineHeight: 1.7,
            }}
          >
            A living record of work, experiments, ideas, shipped deployments, and things
            worth preserving — synced directly from GitHub alongside curated case studies.
            Paused builds stay visible because real iteration leaves artifacts.
          </p>

          <div
            className="grid-3"
            style={{
              marginTop: "2.75rem",
              borderTop: "1px solid var(--rule)",
              borderLeft: "1px solid var(--rule)",
              maxWidth: "680px",
            }}
          >
            {[
              { label: "Case Studies", value: String(projects.length) },
              { label: "Live Deployments", value: String(deployedCount) },
              { label: "Paused / Experiments", value: String(pausedOrExp) },
            ].map((stat) => (
              <div
                key={stat.label}
                style={{
                  padding: "1.2rem 1.4rem",
                  borderRight: "1px solid var(--rule)",
                  borderBottom: "1px solid var(--rule)",
                  background: "var(--canvas-pure)",
                }}
              >
                <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.6rem" }}>
                  {stat.label}
                </p>
                <p className="font-display" style={{ fontSize: "2rem", marginTop: "0.25rem" }}>
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band-pure" style={{ padding: "4.5rem 0 6rem" }}>
        <div className="shell">
          <WorkArchiveClient
            projects={projects}
            initialRepos={repos}
            githubUsername={GITHUB_USERNAME}
          />
        </div>
      </section>
    </div>
  );
}
