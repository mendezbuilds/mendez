"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { getEmbedUrl, resolveMediaKind } from "@/lib/media-utils";
import type { Course, CourseLesson } from "@/lib/types";

export default function CoursePlayerClient({
  course,
  initialLessonIndex = 0,
}: {
  course: Course;
  initialLessonIndex?: number;
}) {
  const lessons = course.lessons;
  const safeInit = Math.max(0, Math.min(initialLessonIndex, Math.max(0, lessons.length - 1)));
  const [activeIndex, setActiveIndex] = useState(safeInit);
  const [completedIds, setCompletedIds] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);

  const storageKey = `mendez_course_done_${course.slug}`;

  useEffect(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          requestAnimationFrame(() =>
            setCompletedIds(parsed.filter((x): x is string => typeof x === "string"))
          );
        }
      }
    } catch {
      // ignore storage errors
    }
  }, [storageKey]);

  const activeLesson: CourseLesson | null = lessons[activeIndex] || null;
  const prevLesson = activeIndex > 0 ? activeIndex - 1 : null;
  const nextLesson = activeIndex < lessons.length - 1 ? activeIndex + 1 : null;

  // Group lessons by module while preserving absolute index for Prev/Next
  const groupedModules = useMemo(() => {
    const groups: { name: string; items: { lesson: CourseLesson; index: number }[] }[] = [];
    lessons.forEach((lesson, index) => {
      const name = lesson.module?.trim() || "Module 01 · Core Lessons";
      const existing = groups.find((g) => g.name === name);
      if (existing) {
        existing.items.push({ lesson, index });
      } else {
        groups.push({ name, items: [{ lesson, index }] });
      }
    });
    return groups;
  }, [lessons]);

  const goToLesson = (idx: number) => {
    setActiveIndex(idx);
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("lesson", String(idx + 1));
      window.history.replaceState({}, "", url.toString());
    } catch {
      // ignore
    }
  };

  const toggleCompleted = (lessonId: string) => {
    setCompletedIds((prev) => {
      const next = prev.includes(lessonId)
        ? prev.filter((id) => id !== lessonId)
        : [...prev, lessonId];
      try {
        localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleCopyShareLink = async () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("lesson", String(activeIndex + 1));
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  if (!activeLesson) {
    return (
      <div style={{ border: "1px solid var(--rule)", padding: "3rem 1.5rem", textAlign: "center" }}>
        <p className="inst-label" style={{ color: "var(--muted)" }}>
          No lessons uploaded yet
        </p>
        <p style={{ marginTop: "0.6rem", color: "var(--ink-soft)" }}>
          Video lessons and modules for this course are being added.
        </p>
        <Link href="/learn" className="btn-outline" style={{ marginTop: "1.25rem", display: "inline-flex" }}>
          ← Back to Learn
        </Link>
      </div>
    );
  }

  const embedUrl = getEmbedUrl(activeLesson.videoUrl);
  const mediaKind = resolveMediaKind(activeLesson.videoUrl, "video");
  const isDone = completedIds.includes(activeLesson.id);
  const progressPct =
    lessons.length > 0 ? Math.round((completedIds.length / lessons.length) * 100) : 0;

  return (
    <div className="split-dossier" style={{ gap: "2.5rem" }}>
      {/* Left: Video Player + Prev/Next Controls + Written Lesson Notes */}
      <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem", minWidth: 0 }}>
        {/* Video Frame */}
        <div
          style={{
            position: "relative",
            aspectRatio: "16 / 9",
            background: "#0B0B0C",
            border: "1px solid var(--ink)",
            overflow: "hidden",
          }}
        >
          {embedUrl ? (
            <iframe
              key={activeLesson.id}
              src={embedUrl}
              title={activeLesson.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
              allowFullScreen
              style={{ width: "100%", height: "100%", border: 0, display: "block" }}
            />
          ) : mediaKind === "video" && activeLesson.videoUrl ? (
            <video
              key={activeLesson.id}
              src={activeLesson.videoUrl}
              poster={course.coverUrl}
              controls
              playsInline
              preload="metadata"
              style={{ width: "100%", height: "100%", objectFit: "contain", display: "block", background: "#000" }}
            />
          ) : (
            <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--obsidian-muted)" }}>
              <span className="inst-label">No video source attached yet</span>
            </div>
          )}
        </div>

        {/* Lesson Meta & Action Bar */}
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-start", gap: "1rem" }}>
          <div style={{ minWidth: 0, flex: "1 1 260px" }}>
            <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.62rem" }}>
              {activeLesson.module || "Core Lesson"} · Lesson {activeIndex + 1} of {lessons.length}
              {activeLesson.duration ? ` · ${activeLesson.duration}` : ""}
            </p>
            <h2 className="font-display" style={{ fontSize: "clamp(1.75rem, 3vw, 2.45rem)", marginTop: "0.45rem" }}>
              {activeLesson.title}
            </h2>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem" }}>
            <button
              type="button"
              onClick={() => toggleCompleted(activeLesson.id)}
              className={isDone ? "btn-primary" : "btn-outline"}
              style={{ padding: "0.5rem 0.9rem", fontSize: "0.64rem" }}
            >
              {isDone ? "✓ Completed" : "Mark Complete"}
            </button>
            <button
              type="button"
              onClick={handleCopyShareLink}
              className="btn-outline"
              style={{ padding: "0.5rem 0.9rem", fontSize: "0.64rem" }}
            >
              {copied ? "Copied Link ✓" : "Copy X Link"}
            </button>
          </div>
        </div>

        {/* Previous / Next Navigation Buttons */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            gap: "0.75rem",
            padding: "1.1rem 0",
            borderTop: "1px solid var(--rule)",
            borderBottom: "1px solid var(--rule)",
          }}
        >
          {prevLesson !== null ? (
            <button
              type="button"
              onClick={() => goToLesson(prevLesson)}
              className="btn-outline"
            >
              ← Previous: {lessons[prevLesson].title.slice(0, 26)}
            </button>
          ) : (
            <span className="inst-label" style={{ color: "var(--muted)", alignSelf: "center", fontSize: "0.62rem" }}>
              Start of Course
            </span>
          )}

          {nextLesson !== null ? (
            <button
              type="button"
              onClick={() => {
                if (!isDone) toggleCompleted(activeLesson.id);
                goToLesson(nextLesson);
              }}
              className="btn-primary"
            >
              Next Lesson →
            </button>
          ) : (
            <Link href="/learn" className="btn-primary">
              All Courses &amp; Tutorials →
            </Link>
          )}
        </div>

        {/* Written Notes & Resources */}
        {(activeLesson.notes || activeLesson.resourceUrl) && (
          <div style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            {activeLesson.notes && (
              <div>
                <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.65rem" }}>
                  Lesson Notes &amp; Walkthrough
                </p>
                <p style={{ fontSize: "1rem", lineHeight: 1.82, color: "var(--ink-soft)", whiteSpace: "pre-wrap" }}>
                  {activeLesson.notes}
                </p>
              </div>
            )}
            {activeLesson.resourceUrl && (
              <a
                href={activeLesson.resourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
                style={{ width: "fit-content" }}
              >
                {activeLesson.resourceLabel || "Open Lesson Resource / Code"} ↗
              </a>
            )}
          </div>
        )}
      </div>

      {/* Right: Module & Lesson Playlist Sidebar */}
      <aside style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
        <div
          style={{
            border: "1px solid var(--ink)",
            background: "var(--canvas)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "1.1rem 1.25rem",
              background: "var(--obsidian)",
              color: "var(--obsidian-ink)",
            }}
          >
            <div className="inst-label" style={{ display: "flex", justifyContent: "space-between", fontSize: "0.62rem" }}>
              <span>Curriculum</span>
              <span>{progressPct}% Complete</span>
            </div>
            <div style={{ height: "3px", background: "rgba(246,245,242,0.18)", marginTop: "0.65rem" }}>
              <div style={{ height: "100%", width: `${progressPct}%`, background: "var(--obsidian-ink)", transition: "width 280ms ease" }} />
            </div>
          </div>

          <div>
            {groupedModules.map((group) => (
              <div key={group.name} style={{ borderTop: "1px solid var(--rule)" }}>
                <p
                  className="inst-label"
                  style={{
                    padding: "0.75rem 1.15rem",
                    background: "var(--surface)",
                    color: "var(--muted)",
                    fontSize: "0.6rem",
                    borderBottom: "1px solid var(--rule)",
                  }}
                >
                  {group.name}
                </p>
                {group.items.map(({ lesson, index }) => {
                  const isCurrent = index === activeIndex;
                  const lessonDone = completedIds.includes(lesson.id);
                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => goToLesson(index)}
                      style={{
                        width: "100%",
                        textAlign: "left",
                        border: 0,
                        borderBottom: "1px solid var(--rule)",
                        padding: "0.9rem 1.15rem",
                        cursor: "pointer",
                        background: isCurrent ? "var(--obsidian)" : "var(--canvas-pure)",
                        color: isCurrent ? "var(--obsidian-ink)" : "var(--ink)",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "0.75rem",
                      }}
                    >
                      <span style={{ fontSize: "0.88rem", fontWeight: isCurrent ? 600 : 500, lineHeight: 1.35 }}>
                        <span className="inst-label" style={{ opacity: 0.6, marginRight: "0.45rem", fontSize: "0.58rem" }}>
                          {lessonDone ? "✓" : String(index + 1).padStart(2, "0")}
                        </span>
                        {lesson.title}
                      </span>
                      {lesson.duration && (
                        <span className="inst-label" style={{ opacity: 0.6, fontSize: "0.58rem", whiteSpace: "nowrap" }}>
                          {lesson.duration}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        <Link href="/contact" className="btn-outline" style={{ textAlign: "center" }}>
          Questions or Project Enquiry →
        </Link>
      </aside>
    </div>
  );
}
