import Link from "next/link";
import type { Metadata } from "next";
import TradingJournalClient from "@/components/TradingJournalClient";
import { getJournalEntries, getTradeLogs } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Trading & Markets Desk",
  description:
    "Mendez's public trading presence — market research, strategy frameworks, live trade activity, entries, SL/TP outcomes, and post-trade breakdowns.",
};

export const revalidate = 60;

export default async function TradingPage() {
  const [trades, journal] = await Promise.all([
    getTradeLogs(false),
    getJournalEntries(false),
  ]);

  const marketNotes = journal.filter(
    (j) =>
      j.category.toLowerCase().includes("market") ||
      j.tags.some((t) => t.toLowerCase().includes("market") || t.toLowerCase().includes("trading"))
  );

  return (
    <div>
      {/* Obsidian Header */}
      <section className="band-obsidian" style={{ padding: "clamp(4.5rem, 9vw, 7.5rem) 0" }}>
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
            04 / Markets, Research &amp; Public Execution
          </p>
          <h1 className="page-display" style={{ marginTop: "1rem", color: "var(--obsidian-ink)" }}>
            Trading.
          </h1>
          <p
            style={{
              marginTop: "1.5rem",
              maxWidth: "660px",
              color: "var(--obsidian-muted)",
              fontSize: "1.06rem",
              lineHeight: 1.72,
            }}
          >
            Built to be more than a scoreboard. This desk brings together market research,
            active setups, strategy frameworks, and a transparent public trading presence —
            wins, losses, open positions, and post-trade reviews side by side.
          </p>
        </div>
      </section>

      {/* 4-Pillar Mandate Strip */}
      <section className="band-light" style={{ padding: "3.5rem 0" }}>
        <div className="shell">
          <div
            className="grid-4"
            style={{
              borderTop: "1px solid var(--rule)",
              borderLeft: "1px solid var(--rule)",
            }}
          >
            {[
              {
                num: "01",
                title: "Research & Thesis",
                desc: "Macro structure, liquidity shifts, on-chain context, and higher-timeframe bias before capital touches a chart.",
              },
              {
                num: "02",
                title: "Market Activity",
                desc: "Documented buys, sells, entries, stop losses, and take-profit levels across crypto, FX, and indices.",
              },
              {
                num: "03",
                title: "Strategy & Risk",
                desc: "Defined invalidation before entry, asymmetric reward framing, and strict R-multiple position accounting.",
              },
              {
                num: "04",
                title: "Public Presence",
                desc: "A permanent, honest record over time — keeping TP hits, SL hits, breakevens, and flat weeks equally visible.",
              },
            ].map((p) => (
              <div
                key={p.num}
                style={{
                  padding: "1.75rem",
                  borderRight: "1px solid var(--rule)",
                  borderBottom: "1px solid var(--rule)",
                  background: "var(--canvas-pure)",
                }}
              >
                <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.6rem" }}>
                  Pillar {p.num}
                </p>
                <h2 className="font-display" style={{ fontSize: "1.55rem", marginTop: "0.55rem" }}>
                  {p.title}
                </h2>
                <p style={{ marginTop: "0.55rem", fontSize: "0.88rem", color: "var(--ink-soft)", lineHeight: 1.65 }}>
                  {p.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Execution Ledger */}
      <section className="band-pure" style={{ padding: "4rem 0 5rem" }}>
        <div className="shell">
          <TradingJournalClient trades={trades} />
        </div>
      </section>

      {/* Strategy Framework & Process */}
      <section className="band-light" style={{ padding: "4.5rem 0" }}>
        <div className="shell">
          <div style={{ maxWidth: "620px", marginBottom: "2.5rem" }}>
            <p className="inst-label" style={{ color: "var(--muted)" }}>
              Execution Framework
            </p>
            <h2 className="section-display" style={{ marginTop: "0.75rem" }}>
              How Setups<br />Are Evaluated.
            </h2>
          </div>

          <div
            className="grid-3"
            style={{
              borderTop: "1px solid var(--rule)",
              borderLeft: "1px solid var(--rule)",
            }}
          >
            {[
              {
                step: "STEP 01",
                title: "Context & Bias",
                body: "Align higher-timeframe market structure with broader macro and liquidity conditions before looking for execution triggers.",
              },
              {
                step: "STEP 02",
                title: "Trigger & Invalidation",
                body: "No position opens without an exact entry zone, hard stop loss, and pre-defined take-profit levels mapped in R-multiples.",
              },
              {
                step: "STEP 03",
                title: "Post-Trade Review",
                body: "Every closed trade is reviewed with chart proof and honest notes — reinforcing process discipline rather than outcome noise.",
              },
            ].map((s) => (
              <div
                key={s.step}
                style={{
                  padding: "2rem",
                  borderRight: "1px solid var(--rule)",
                  borderBottom: "1px solid var(--rule)",
                  background: "var(--canvas-pure)",
                }}
              >
                <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.62rem" }}>
                  {s.step}
                </p>
                <p className="font-display" style={{ fontSize: "1.65rem", marginTop: "0.6rem" }}>
                  {s.title}
                </p>
                <p style={{ marginTop: "0.6rem", fontSize: "0.9rem", color: "var(--ink-soft)", lineHeight: 1.7 }}>
                  {s.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Related Market Research & Journal Notes */}
      {marketNotes.length > 0 && (
        <section className="band-pure" style={{ padding: "4.5rem 0 6rem" }}>
          <div className="shell">
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: "1rem", marginBottom: "2.25rem" }}>
              <div>
                <p className="inst-label" style={{ color: "var(--muted)" }}>
                  Market Research &amp; Notes
                </p>
                <h2 className="section-display" style={{ marginTop: "0.65rem" }}>
                  Written Thesis.
                </h2>
              </div>
              <Link href="/journal" className="btn-outline">
                All Journal Entries →
              </Link>
            </div>

            <div style={{ borderTop: "1px solid var(--rule)" }}>
              {marketNotes.map((entry) => (
                <Link
                  key={entry.slug}
                  href={`/journal/${entry.slug}`}
                  className="division-row"
                >
                  <span className="inst-label row-muted">{entry.publishedAt}</span>
                  <span className="font-display" style={{ fontSize: "clamp(1.6rem, 2.6vw, 2.1rem)" }}>
                    {entry.title}
                  </span>
                  <span className="row-muted" style={{ fontSize: "0.92rem" }}>
                    {entry.excerpt}
                  </span>
                  <span className="inst-label row-muted">{entry.readingTime} →</span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
