import type { Metadata } from "next";
import WorkArchiveClient from "@/components/WorkArchiveClient";
import { fetchGitHubRepos } from "@/lib/github";
import { GITHUB_USERNAME } from "@/lib/site";
import { getProjects } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Work & Archive",
  description:
    "Curated projects plus live auto-synced GitHub repositories including Godot games, Web3 systems, AI experiments, and paused builds.",
};

export const revalidate = 60;

export default async function WorkPage() {
  const [projects, repos] = await Promise.all([
    getProjects(),
    fetchGitHubRepos(false),
  ]);

  return (
    <div>
      <section className="band-light" style={{ padding: "clamp(4rem, 8vw, 7rem) 0" }}>
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--muted)" }}>
            03 / Selected Archive
          </p>
          <h1 className="page-display" style={{ marginTop: "1rem" }}>
            Archive.
          </h1>
          <p
            style={{
              marginTop: "1.5rem",
              maxWidth: "620px",
              color: "var(--ink-soft)",
              fontSize: "1.02rem",
            }}
          >
            Products, case studies, Godot experiments, and paused repositories synced
            directly from GitHub.
          </p>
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
