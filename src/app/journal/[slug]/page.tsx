import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getJournalBySlug, getJournalEntries } from "@/lib/supabase";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const entry = await getJournalBySlug(slug);
  if (!entry) return { title: "Entry Not Found" };
  return {
    title: entry.seoTitle || entry.title,
    description: entry.seoDescription || entry.excerpt,
  };
}

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [entry, all] = await Promise.all([
    getJournalBySlug(slug),
    getJournalEntries(false),
  ]);
  if (!entry) notFound();

  const related = all.filter((e) => e.slug !== entry.slug).slice(0, 2);
  const blocks = entry.content.split("\n\n").filter((b) => b.trim() !== "");

  return (
    <article>
      <div className="band-light" style={{ padding: "1.25rem 0" }}>
        <div
          className="shell inst-label"
          style={{ display: "flex", justifyContent: "space-between", color: "var(--muted)" }}
        >
          <Link href="/journal">← All Journal Entries</Link>
          <span>{entry.category}</span>
        </div>
      </div>

      <section className="band-pure" style={{ padding: "clamp(4rem, 7vw, 6.5rem) 0" }}>
        <div style={{ maxWidth: "780px", margin: "0 auto", padding: "0 var(--pad-x)" }}>
          <div
            className="inst-label"
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0.9rem",
              color: "var(--muted)",
              marginBottom: "1.5rem",
            }}
          >
            <span>{entry.publishedAt ? entry.publishedAt.slice(0, 10) : "Draft"}</span>
            <span>·</span>
            <span>{entry.readingTime} Read</span>
            <span>·</span>
            <span>By Mendez</span>
          </div>

          <h1 className="section-display" style={{ color: "var(--ink)" }}>
            {entry.title}
          </h1>
          <p
            style={{
              marginTop: "1.5rem",
              fontSize: "1.15rem",
              color: "var(--ink-soft)",
              lineHeight: 1.65,
            }}
          >
            {entry.excerpt}
          </p>

          {entry.coverUrl && (
            <div
              style={{
                position: "relative",
                aspectRatio: "16 / 9",
                border: "1px solid var(--ink)",
                margin: "3rem 0",
                overflow: "hidden",
              }}
            >
              <Image
                src={entry.coverUrl}
                alt={entry.title}
                fill
                priority
                sizes="(max-width: 820px) 100vw, 760px"
                style={{ objectFit: "cover" }}
              />
            </div>
          )}

          <div className="journal-prose">
            {blocks.map((block, i) =>
              block.trim().startsWith(">") ? (
                <blockquote key={i}>{block.replace(/^>\s*/, "")}</blockquote>
              ) : (
                <p key={i}>{block}</p>
              )
            )}
          </div>

          {related.length > 0 && (
            <div
              style={{
                marginTop: "4.5rem",
                paddingTop: "2.5rem",
                borderTop: "1px solid var(--rule)",
              }}
            >
              <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "1.5rem" }}>
                Continue Reading
              </p>
              <div className="grid-2">
                {related.map((r) => (
                  <Link
                    key={r.slug}
                    href={`/journal/${r.slug}`}
                    style={{
                      border: "1px solid var(--rule)",
                      padding: "1.5rem",
                      display: "flex",
                      flexDirection: "column",
                      gap: "0.75rem",
                    }}
                  >
                    <span className="inst-label" style={{ color: "var(--muted)" }}>
                      {r.category}
                    </span>
                    <span className="font-display" style={{ fontSize: "1.6rem" }}>
                      {r.title}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </article>
  );
}
