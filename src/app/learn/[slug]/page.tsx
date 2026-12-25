import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import CoursePlayerClient from "@/components/CoursePlayerClient";
import { BRAND, SITE_URL } from "@/lib/site";
import { getCourseBySlug } from "@/lib/supabase";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const course = await getCourseBySlug(slug);
  if (!course) return { title: "Course Not Found" };
  const ogImg = course.coverUrl || "/images/og-banner.jpg";
  return {
    title: `${course.title} — Learn`,
    description: course.summary,
    openGraph: {
      title: `${course.title} | ${BRAND.name}`,
      description: course.summary,
      url: `${SITE_URL}/learn/${course.slug}`,
      images: [{ url: ogImg, width: 1200, height: 675, alt: course.title }],
      type: "video.other",
    },
    twitter: {
      card: "summary_large_image",
      title: `${course.title} | ${BRAND.name}`,
      description: course.summary,
      images: [ogImg],
    },
  };
}

export default async function CourseDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lesson?: string }>;
}) {
  const { slug } = await params;
  const sp = await searchParams;
  const course = await getCourseBySlug(slug);
  if (!course) notFound();

  const parsedLesson = Number(sp.lesson || "1");
  const initialLessonIndex = Number.isFinite(parsedLesson) && parsedLesson > 0 ? parsedLesson - 1 : 0;

  return (
    <div>
      <div className="band-light" style={{ padding: "1.25rem 0" }}>
        <div
          className="shell inst-label"
          style={{ display: "flex", justifyContent: "space-between", color: "var(--muted)" }}
        >
          <Link href="/learn">← All Courses</Link>
          <span>
            {course.category} · {course.level}
          </span>
        </div>
      </div>

      <section className="band-obsidian" style={{ padding: "clamp(3.25rem, 6vw, 5rem) 0" }}>
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
            {course.category} · {course.lessons.length}{" "}
            {course.lessons.length === 1 ? "Lesson" : "Lessons"}
          </p>
          <h1
            className="page-display"
            style={{
              marginTop: "0.8rem",
              color: "var(--obsidian-ink)",
              fontSize: "clamp(2.4rem, 6vw, 4.6rem)",
            }}
          >
            {course.title}
          </h1>
          <p
            style={{
              marginTop: "1rem",
              maxWidth: "680px",
              color: "var(--obsidian-muted)",
              fontSize: "1rem",
              lineHeight: 1.68,
            }}
          >
            {course.summary}
          </p>
        </div>
      </section>

      <section className="band-pure" style={{ padding: "3.5rem 0 5.5rem" }}>
        <div className="shell">
          <CoursePlayerClient course={course} initialLessonIndex={initialLessonIndex} />
        </div>
      </section>
    </div>
  );
}
