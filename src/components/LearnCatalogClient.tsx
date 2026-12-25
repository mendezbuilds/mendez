"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { Course } from "@/lib/types";

const BASE_CATEGORIES = ["All", "Full-Stack", "Web3", "AI & Automation", "Godot", "Markets"];

export default function LearnCatalogClient({ courses }: { courses: Course[] }) {
  const [filter, setFilter] = useState("All");

  const categories = useMemo(() => {
    const extras = courses
      .map((c) => c.category)
      .filter((cat) => cat && !BASE_CATEGORIES.includes(cat));
    return [...BASE_CATEGORIES, ...Array.from(new Set(extras))];
  }, [courses]);

  const filtered = useMemo(() => {
    if (filter === "All") return courses;
    return courses.filter((c) => c.category.toLowerCase() === filter.toLowerCase());
  }, [courses, filter]);

  if (courses.length === 0) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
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
              title: "Build Tutorials",
              body: "End-to-end engineering walkthroughs broken into clear modules — pairing short X teasers with full HD lessons right here.",
            },
            {
              num: "02",
              title: "Web3, AI & Godot",
              body: "Deep dives across Solana/EVM systems, Next.js full-stack products, automation pipelines, and interactive Godot prototypes.",
            },
            {
              num: "03",
              title: "Code & Next Steps",
              body: "Every lesson pairs video playback with written notes, GitHub links, and Previous / Next progression so viewers learn in order.",
            },
          ].map((item) => (
            <div
              key={item.num}
              style={{
                padding: "2rem",
                borderRight: "1px solid var(--rule)",
                borderBottom: "1px solid var(--rule)",
                background: "var(--canvas)",
              }}
            >
              <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.62rem" }}>
                Track {item.num}
              </p>
              <h2 className="font-display" style={{ fontSize: "1.7rem", marginTop: "0.65rem" }}>
                {item.title}
              </h2>
              <p style={{ marginTop: "0.6rem", fontSize: "0.9rem", color: "var(--ink-soft)", lineHeight: 1.7 }}>
                {item.body}
              </p>
            </div>
          ))}
        </div>

        <div
          style={{
            border: "1px solid var(--rule)",
            background: "var(--canvas-pure)",
            padding: "1.75rem",
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1rem",
          }}
        >
          <div>
            <p className="inst-label" style={{ color: "var(--ink)" }}>
              First Modules In Production
            </p>
            <p style={{ fontSize: "0.9rem", color: "var(--muted)", marginTop: "0.35rem", maxWidth: "560px", lineHeight: 1.65 }}>
              Courses and build tutorials appear here automatically as soon as they are
              published. In the meantime, explore shipped builds in the Archive or recent
              essays in the Journal.
            </p>
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.7rem" }}>
            <Link href="/work" className="btn-primary">
              Browse Archive →
            </Link>
            <Link href="/media" className="btn-outline">
              Media &amp; Clips
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2.25rem" }}>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "1rem",
          paddingBottom: "1rem",
          borderBottom: "1px solid var(--ink)",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
          {categories.map((cat) => {
            const on = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={on ? "btn-primary" : "btn-outline"}
                style={{ padding: "0.45rem 0.9rem", fontSize: "0.66rem" }}
              >
                {cat}
              </button>
            );
          })}
        </div>
        <span className="inst-label" style={{ color: "var(--muted)", fontSize: "0.64rem" }}>
          {filtered.length} {filtered.length === 1 ? "Course" : "Courses"}
        </span>
      </div>

      {filtered.length === 0 ? (
        <div style={{ border: "1px solid var(--rule)", padding: "3rem 1.5rem", textAlign: "center", color: "var(--muted)" }}>
          <p className="inst-label">No published tutorials in {filter} yet.</p>
        </div>
      ) : (
        <div className="grid-2" style={{ gap: "1.75rem" }}>
          {filtered.map((course) => {
            const moduleCount = new Set(course.lessons.map((l) => l.module || "Core")).size;
            return (
              <Link
                key={course.slug}
                href={`/learn/${course.slug}`}
                style={{
                  border: "1px solid var(--ink)",
                  background: "var(--canvas)",
                  display: "flex",
                  flexDirection: "column",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    position: "relative",
                    aspectRatio: "16 / 9",
                    background: "var(--obsidian)",
                    overflow: "hidden",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={course.coverUrl || "/images/hafnir-monolith.jpg"}
                    alt={course.title}
                    style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                  <span
                    className="inst-label"
                    style={{
                      position: "absolute",
                      top: "0.85rem",
                      left: "0.85rem",
                      background: "var(--obsidian)",
                      color: "var(--obsidian-ink)",
                      padding: "0.3rem 0.6rem",
                      fontSize: "0.58rem",
                    }}
                  >
                    {course.level}
                  </span>
                </div>
                <div
                  style={{
                    padding: "1.85rem",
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
                      style={{ display: "flex", justifyContent: "space-between", color: "var(--muted)", fontSize: "0.62rem" }}
                    >
                      <span>{course.category}</span>
                      <span>
                        {moduleCount} {moduleCount === 1 ? "Module" : "Modules"} · {course.lessons.length}{" "}
                        {course.lessons.length === 1 ? "Lesson" : "Lessons"}
                      </span>
                    </div>
                    <h2 className="font-display" style={{ fontSize: "clamp(1.85rem, 3vw, 2.45rem)", marginTop: "0.75rem" }}>
                      {course.title}
                    </h2>
                    <p style={{ marginTop: "0.65rem", fontSize: "0.92rem", color: "var(--ink-soft)", lineHeight: 1.68 }}>
                      {course.summary}
                    </p>
                  </div>
                  <span className="inst-label">Start Watching →</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
