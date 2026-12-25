import type { Metadata } from "next";
import TradingJournalClient from "@/components/TradingJournalClient";
import { getTradeLogs } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Trading Journal",
  description:
    "Public trading ledger documenting Mendez's real buys, sells, entries, stop losses, take profits, TP/SL outcomes, and chart breakdowns.",
};

export const revalidate = 60;

export default async function TradingPage() {
  const trades = await getTradeLogs(false);

  return (
    <div>
      <section className="band-obsidian" style={{ padding: "clamp(4.5rem, 9vw, 7.5rem) 0" }}>
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
            06 / Public Market Ledger
          </p>
          <h1 className="page-display" style={{ marginTop: "1rem", color: "var(--obsidian-ink)" }}>
            Trading.
          </h1>
          <p
            style={{
              marginTop: "1.5rem",
              maxWidth: "620px",
              color: "var(--obsidian-muted)",
              fontSize: "1.02rem",
              lineHeight: 1.7,
            }}
          >
            Transparent log of trades taken — buys, sells, entry levels, SL, TP, whether
            each setup hit target or stop, chart screenshots, and playable recap clips.
          </p>
        </div>
      </section>

      <section className="band-pure" style={{ padding: "4rem 0 6rem" }}>
        <div className="shell">
          <TradingJournalClient trades={trades} />
        </div>
      </section>
    </div>
  );
}
