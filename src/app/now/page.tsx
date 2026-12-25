import type { Metadata } from "next";
import { getNowEntries } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Now",
  description:
    "What Mendez is currently building, researching, learning, and prioritizing.",
};

export const revalidate = 60;

export default async function NowPage() {
  const items = await getNowEntries();

  return (
    <div>
      <section className="band-obsidian" style={{ padding: "clamp(4.5rem, 9vw, 7.5rem) 0" }}>
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
            05 / Active Mandate
          </p>
          <h1 className="page-display" style={{ marginTop: "1rem", color: "var(--obsidian-ink)" }}>
            Now.
          </h1>
          <p
            style={{
              marginTop: "1.5rem",
              maxWidth: "560px",
              color: "var(--obsidian-muted)",
              fontSize: "1.02rem",
              lineHeight: 1.65,
            }}
          >
            A continuously updated ledger of current businesses, research priorities,
            active builds, and focus areas — managed live in <code>/studio → Now</code>.
          </p>
        </div>
      </section>

      <section className="band-pure" style={{ padding: "4.5rem 0 6rem" }}>
        <div style={{ maxWidth: "880px", margin: "0 auto", padding: "0 var(--pad-x)" }}>
          <div style={{ borderTop: "1px solid var(--rule)" }}>
            {items.map((item, idx) => (
              <div
                key={item.id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: "1rem 2rem",
                  padding: "2.25rem 0",
                  borderBottom: "1px solid var(--rule)",
                  alignItems: "baseline",
                }}
              >
                <span className="inst-label" style={{ color: "var(--muted)" }}>
                  {String(idx + 1).padStart(2, "0")} · {item.category}
                </span>
                <div style={{ gridColumn: "span 2" }}>
                  <h2 className="font-display" style={{ fontSize: "clamp(1.85rem, 3vw, 2.5rem)" }}>
                    {item.title}
                  </h2>
                  <p
                    style={{
                      marginTop: "0.65rem",
                      color: "var(--ink-soft)",
                      lineHeight: 1.7,
                    }}
                  >
                    {item.note}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
