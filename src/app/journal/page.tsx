import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { getJournalEntries } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Journal",
  description:
    "Essays, research notes, market observations, technology thoughts, and dispatches by Mendez.",
};

export const revalidate = 60;

export default async function JournalPage() {
  const entries = await getJournalEntries(false);

  return (
    <div>
      <section className="band-light" style={{ padding: "clamp(4rem, 8vw, 7rem) 0" }}>
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--muted)" }}>
            04 / Publications
          </p>
          <h1 className="page-display" style={{ marginTop: "1rem" }}>
            Journal.
          </h1>
          <p
            style={{
              marginTop: "1.5rem",
              maxWidth: "600px",
              color: "var(--ink-soft)",
              fontSize: "1.02rem",
            }}
          >
            Thoughts, opinions, research, Web3 insights, markets, entrepreneurship, and
            lessons published from <code>/studio</code>.
          </p>
        </div>
      </section>

      <section className="band-pure" style={{ padding: "4.5rem 0 6rem" }}>
        <div className="shell">
          <div
            className="grid-3"
            style={{ borderTop: "1px solid var(--rule)", borderLeft: "1px solid var(--rule)" }}
          >
            {entries.map((entry) => (
              <Link
                key={entry.slug}
                href={`/journal/${entry.slug}`}
                style={{
                  borderRight: "1px solid var(--rule)",
                  borderBottom: "1px solid var(--rule)",
                  display: "flex",
                  flexDirection: "column",
                  background: "var(--canvas)",
                }}
              >
                {entry.coverUrl && (
                  <div style={{ position: "relative", aspectRatio: "16 / 10", overflow: "hidden" }}>
                    <Image
                      src={entry.coverUrl}
                      alt={entry.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      style={{ objectFit: "cover" }}
                    />
                  </div>
                )}
                <div
                  style={{
                    padding: "2rem",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "2rem",
                    flex: 1,
                  }}
                >
                  <div>
                    <p className="inst-label" style={{ color: "var(--muted)" }}>
                      {entry.category} · {entry.readingTime}
                    </p>
                    <h2
                      className="font-display"
                      style={{ fontSize: "clamp(1.6rem, 2.5vw, 2.15rem)", marginTop: "0.9rem" }}
                    >
                      {entry.title}
                    </h2>
                    <p
                      style={{
                        marginTop: "0.85rem",
                        fontSize: "0.92rem",
                        color: "var(--ink-soft)",
                        lineHeight: 1.65,
                      }}
                    >
                      {entry.excerpt}
                    </p>
                  </div>
                  <span className="inst-label">Read Essay →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
