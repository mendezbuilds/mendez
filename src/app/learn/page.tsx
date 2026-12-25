import type { Metadata } from "next";
import LearnCatalogClient from "@/components/LearnCatalogClient";
import { getCourses } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Learn — Courses & Build Tutorials",
  description:
    "Full video tutorials, modular courses, walkthroughs, and build breakdowns from Mendez across Web3, full-stack software, AI, Godot, and markets.",
};

export const revalidate = 60;

export default async function LearnPage() {
  const courses = await getCourses(false);

  return (
    <div>
      <section className="band-obsidian" style={{ padding: "clamp(4.5rem, 9vw, 7.5rem) 0" }}>
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
            07 / Courses &amp; Build Tutorials
          </p>
          <h1 className="page-display" style={{ marginTop: "1rem", color: "var(--obsidian-ink)" }}>
            Learn.
          </h1>
          <p
            style={{
              marginTop: "1.5rem",
              maxWidth: "650px",
              color: "var(--obsidian-muted)",
              fontSize: "1.05rem",
              lineHeight: 1.72,
            }}
          >
            Full-length build tutorials and structured multi-module courses — designed so
            every short clip shared on X leads straight to the complete walkthrough, code,
            and step-by-step lessons here.
          </p>
        </div>
      </section>

      <section className="band-pure" style={{ padding: "4.5rem 0 6rem" }}>
        <div className="shell">
          <LearnCatalogClient courses={courses} />
        </div>
      </section>
    </div>
  );
}
