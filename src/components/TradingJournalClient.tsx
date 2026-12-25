"use client";

import { useEffect, useMemo, useState } from "react";
import { getEmbedUrl, resolveMediaKind } from "@/lib/media-utils";
import type { TradeLog } from "@/lib/types";

const FILTERS = ["All", "Open", "TP Hit", "SL Hit", "BUY", "SELL"] as const;

const OUTCOME_LABEL: Record<TradeLog["outcome"], string> = {
  open: "OPEN",
  tp_hit: "TP HIT",
  sl_hit: "SL HIT",
  breakeven: "BE",
  closed: "CLOSED",
};

export default function TradingJournalClient({
  trades,
}: {
  trades: TradeLog[];
}) {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [selectedId, setSelectedId] = useState<string | null>(trades[0]?.id ?? null);
  const [activeChart, setActiveChart] = useState<TradeLog | null>(null);
  const [clock, setClock] = useState("UTC");

  useEffect(() => {
    const tick = () => {
      try {
        const utc = new Intl.DateTimeFormat("en-GB", {
          timeZone: "UTC",
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
        setClock(`${utc} UTC`);
      } catch {
        setClock("UTC");
      }
    };
    tick();
    const id = setInterval(tick, 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!activeChart) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveChart(null);
    };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [activeChart]);

  const stats = useMemo(() => {
    const total = trades.length;
    const tp = trades.filter((t) => t.outcome === "tp_hit").length;
    const sl = trades.filter((t) => t.outcome === "sl_hit").length;
    const be = trades.filter((t) => t.outcome === "breakeven").length;
    const open = trades.filter((t) => t.outcome === "open").length;
    const resolved = tp + sl;
    const winRate = resolved > 0 ? Math.round((tp / resolved) * 100) : null;
    const netR = trades.reduce((acc, t) => acc + (t.rMultiple || 0), 0);
    const avgR = resolved > 0 ? netR / resolved : null;
    return { total, tp, sl, be, open, winRate, netR, avgR };
  }, [trades]);

  // Build cumulative equity curve in R from chronological trades
  const curve = useMemo(() => {
    const sorted = [...trades].sort((a, b) => a.tradeDate.localeCompare(b.tradeDate));
    let running = 0;
    const pts: { label: string; value: number }[] = [{ label: "START", value: 0 }];
    for (const t of sorted) {
      running += t.rMultiple || 0;
      pts.push({ label: t.symbol, value: running });
    }
    return pts;
  }, [trades]);

  const filtered = useMemo(() => {
    return trades.filter((t) => {
      if (filter === "Open") return t.outcome === "open";
      if (filter === "TP Hit") return t.outcome === "tp_hit";
      if (filter === "SL Hit") return t.outcome === "sl_hit";
      if (filter === "BUY") return t.direction === "BUY";
      if (filter === "SELL") return t.direction === "SELL";
      return true;
    });
  }, [trades, filter]);

  const selectedTrade =
    filtered.find((t) => t.id === selectedId) || filtered[0] || null;

  // SVG Equity Curve Geometry
  const chartW = 860;
  const chartH = 220;
  const padX = 48;
  const padY = 26;
  const vals = curve.map((p) => p.value);
  const minV = Math.min(-2, ...vals);
  const maxV = Math.max(4, ...vals);
  const spanV = Math.max(1, maxV - minV);
  const toX = (i: number) =>
    curve.length <= 1
      ? chartW - padX
      : padX + (i / (curve.length - 1)) * (chartW - padX * 2);
  const toY = (v: number) =>
    padY + (1 - (v - minV) / spanV) * (chartH - padY * 2);
  const zeroY = toY(0);
  const pathD =
    curve.length > 1
      ? curve
          .map((p, i) => `${i === 0 ? "M" : "L"}${toX(i).toFixed(1)},${toY(p.value).toFixed(1)}`)
          .join(" ")
      : `M${padX},${zeroY} L${chartW - padX},${zeroY}`;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "2.5rem" }}>
      {/* Institutional Status Ribbon */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "0.75rem 1.5rem",
          padding: "0.85rem 1.25rem",
          background: "var(--obsidian)",
          color: "var(--obsidian-ink)",
          border: "1px solid var(--ink)",
        }}
        className="inst-label"
      >
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1.25rem" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
            <span
              className="pulse-dot"
              style={{ width: "6px", height: "6px", background: "var(--obsidian-ink)", display: "inline-block" }}
            />
            <span>DESK: PUBLIC LEDGER</span>
          </span>
          <span style={{ color: "var(--obsidian-muted)" }}>METHOD: R-MULTIPLE</span>
          <span style={{ color: "var(--obsidian-muted)" }}>VERIFICATION: /STUDIO</span>
        </div>
        <span style={{ color: "var(--obsidian-muted)" }}>{clock}</span>
      </div>

      {/* Primary Metrics Strip + Live Cumulative R-Curve */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))",
          border: "1px solid var(--ink)",
          background: "var(--canvas-pure)",
        }}
      >
        {/* Left: Institutional Performance Matrix */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            borderRight: "1px solid var(--rule)",
          }}
        >
          {[
            { label: "Total Executions", value: String(stats.total) },
            { label: "Win Rate", value: stats.winRate === null ? "—" : `${stats.winRate}%` },
            { label: "TP / SL / BE", value: `${stats.tp}/${stats.sl}/${stats.be}` },
            { label: "Open Positions", value: String(stats.open) },
            {
              label: "Net Return (R)",
              value: `${stats.netR >= 0 ? "+" : ""}${stats.netR.toFixed(1)}R`,
              dark: true,
            },
            {
              label: "Avg / Resolved",
              value: stats.avgR === null ? "—" : `${stats.avgR >= 0 ? "+" : ""}${stats.avgR.toFixed(2)}R`,
              dark: true,
            },
          ].map((m) => (
            <div
              key={m.label}
              style={{
                padding: "1.45rem 1.5rem",
                borderBottom: "1px solid var(--rule)",
                borderRight: "1px solid var(--rule)",
                background: m.dark ? "var(--obsidian)" : "var(--canvas)",
                color: m.dark ? "var(--obsidian-ink)" : "var(--ink)",
              }}
            >
              <p className="inst-label" style={{ opacity: 0.65, fontSize: "0.6rem" }}>
                {m.label}
              </p>
              <p
                className="font-display"
                style={{ fontSize: "clamp(1.75rem, 3vw, 2.4rem)", marginTop: "0.35rem" }}
              >
                {m.value}
              </p>
            </div>
          ))}
        </div>

        {/* Right: Auto-Computed Cumulative Equity Curve */}
        <div
          style={{
            gridColumn: "span 2",
            padding: "1.5rem 1.75rem",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            minWidth: 0,
            background: "var(--canvas-pure)",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              gap: "1rem",
              marginBottom: "0.75rem",
            }}
          >
            <span className="inst-label" style={{ color: "var(--muted)" }}>
              Cumulative Equity Curve (R-Multiple)
            </span>
            <span className="inst-label" style={{ fontSize: "0.62rem" }}>
              {trades.length === 0 ? "Awaiting First Logged Trade" : `${trades.length} Verified Entries`}
            </span>
          </div>

          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            style={{ width: "100%", height: "auto", display: "block" }}
            aria-label="Cumulative R-Multiple equity curve"
          >
            {/* Horizontal grid lines */}
            {[0.2, 0.5, 0.8].map((ratio) => (
              <line
                key={ratio}
                x1={padX}
                y1={padY + ratio * (chartH - padY * 2)}
                x2={chartW - padX}
                y2={padY + ratio * (chartH - padY * 2)}
                stroke="rgba(11,11,12,0.08)"
                strokeWidth="1"
              />
            ))}
            {/* Zero baseline */}
            <line
              x1={padX}
              y1={zeroY}
              x2={chartW - padX}
              y2={zeroY}
              stroke="rgba(11,11,12,0.35)"
              strokeDasharray="4 6"
              strokeWidth="1"
            />
            <text
              x={8}
              y={zeroY + 4}
              fill="#686763"
              fontSize="12"
              fontFamily="monospace"
            >
              0R
            </text>
            <text
              x={8}
              y={padY + 4}
              fill="#686763"
              fontSize="12"
              fontFamily="monospace"
            >
              +{maxV.toFixed(0)}R
            </text>
            <text
              x={8}
              y={chartH - padY + 4}
              fill="#686763"
              fontSize="12"
              fontFamily="monospace"
            >
              {minV.toFixed(0)}R
            </text>

            {/* Equity line */}
            <path d={pathD} fill="none" stroke="#0b0b0c" strokeWidth="2.2" />

            {/* Node dots */}
            {curve.length > 1 &&
              curve.map((p, i) => (
                <circle
                  key={`${p.label}-${i}`}
                  cx={toX(i)}
                  cy={toY(p.value)}
                  r={i === curve.length - 1 ? 4.5 : 3}
                  fill="#0b0b0c"
                />
              ))}
          </svg>
        </div>
      </div>

      {/* Filters */}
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
          {FILTERS.map((f) => {
            const on = filter === f;
            return (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={on ? "btn-primary" : "btn-outline"}
                style={{ padding: "0.45rem 0.9rem", fontSize: "0.66rem" }}
              >
                {f}
              </button>
            );
          })}
        </div>
        <span className="inst-label" style={{ color: "var(--muted)", fontSize: "0.64rem" }}>
          Showing {filtered.length} of {trades.length}
        </span>
      </div>

      {/* Main Desk: Empty Playbook OR Live Execution Table + Visual Inspector */}
      {filtered.length === 0 ? (
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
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
                title: "Thesis & Structure",
                desc: "Every trade enters this ledger only when direction (BUY/SELL), invalidation (SL), and target (TP) are defined before execution.",
              },
              {
                num: "02",
                title: "Unfiltered Outcomes",
                desc: "Wins and losses are published side-by-side — TP HIT, SL HIT, breakeven, and live open positions tracked strictly in R-multiples.",
              },
              {
                num: "03",
                title: "Chart Proof & Recap",
                desc: "Each execution supports monochrome chart screenshots and playable video breakdowns logged directly from /studio.",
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
                  Protocol {item.num}
                </p>
                <p className="font-display" style={{ fontSize: "1.65rem", marginTop: "0.65rem" }}>
                  {item.title}
                </p>
                <p style={{ marginTop: "0.65rem", fontSize: "0.9rem", color: "var(--ink-soft)", lineHeight: 1.7 }}>
                  {item.desc}
                </p>
              </div>
            ))}
          </div>

          <div
            style={{
              border: "1px solid var(--rule)",
              background: "var(--canvas-pure)",
              padding: "1.5rem 1.75rem",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "1rem",
            }}
          >
            <div>
              <p className="inst-label" style={{ color: "var(--ink)" }}>
                Zero Fabricated History
              </p>
              <p style={{ fontSize: "0.88rem", color: "var(--muted)", marginTop: "0.3rem" }}>
                This desk intentionally launches clean with zero fake wins. Log your first
                real BUY or SELL in <code>/studio → Trading Journal</code> and both the
                table and equity curve populate live.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: "2rem",
            alignItems: "start",
          }}
        >
          {/* Execution Matrix Table */}
          <div style={{ gridColumn: "span 2", overflowX: "auto", border: "1px solid var(--ink)" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "620px" }}>
              <thead>
                <tr
                  style={{
                    background: "var(--obsidian)",
                    color: "var(--obsidian-ink)",
                    textAlign: "left",
                  }}
                  className="inst-label"
                >
                  <th style={{ padding: "0.85rem 1rem", fontSize: "0.62rem" }}>Date</th>
                  <th style={{ padding: "0.85rem 1rem", fontSize: "0.62rem" }}>Pair</th>
                  <th style={{ padding: "0.85rem 1rem", fontSize: "0.62rem" }}>Side</th>
                  <th style={{ padding: "0.85rem 1rem", fontSize: "0.62rem" }}>Entry</th>
                  <th style={{ padding: "0.85rem 1rem", fontSize: "0.62rem" }}>SL / TP</th>
                  <th style={{ padding: "0.85rem 1rem", fontSize: "0.62rem" }}>Result</th>
                  <th style={{ padding: "0.85rem 1rem", fontSize: "0.62rem", textAlign: "right" }}>R</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => {
                  const isSel = selectedTrade?.id === t.id;
                  return (
                    <tr
                      key={t.id}
                      onClick={() => setSelectedId(t.id)}
                      style={{
                        borderBottom: "1px solid var(--rule)",
                        cursor: "pointer",
                        background: isSel ? "var(--surface)" : "var(--canvas-pure)",
                      }}
                    >
                      <td style={{ padding: "0.95rem 1rem", fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--muted)" }}>
                        {t.tradeDate}
                      </td>
                      <td style={{ padding: "0.95rem 1rem", fontWeight: 600 }}>
                        {t.symbol}
                        <span className="inst-label" style={{ display: "block", color: "var(--muted)", fontSize: "0.58rem" }}>
                          {t.market}
                        </span>
                      </td>
                      <td style={{ padding: "0.95rem 1rem" }}>
                        <span
                          className="inst-label"
                          style={{
                            padding: "0.2rem 0.5rem",
                            border: "1px solid var(--ink)",
                            background: t.direction === "BUY" ? "var(--ink)" : "transparent",
                            color: t.direction === "BUY" ? "var(--canvas)" : "var(--ink)",
                            fontSize: "0.6rem",
                          }}
                        >
                          {t.direction}
                        </span>
                      </td>
                      <td style={{ padding: "0.95rem 1rem", fontFamily: "var(--font-mono)", fontSize: "0.82rem" }}>
                        {t.entryPrice}
                      </td>
                      <td style={{ padding: "0.95rem 1rem", fontFamily: "var(--font-mono)", fontSize: "0.76rem", color: "var(--ink-soft)" }}>
                        {t.stopLoss || "—"} / {t.takeProfit || "—"}
                      </td>
                      <td style={{ padding: "0.95rem 1rem" }} className="inst-label">
                        {OUTCOME_LABEL[t.outcome]}
                      </td>
                      <td
                        style={{
                          padding: "0.95rem 1rem",
                          textAlign: "right",
                          fontFamily: "var(--font-mono)",
                          fontWeight: 600,
                          fontSize: "0.82rem",
                        }}
                      >
                        {typeof t.rMultiple === "number"
                          ? `${t.rMultiple >= 0 ? "+" : ""}${t.rMultiple}R`
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Selected Trade Visual Inspector */}
          {selectedTrade && (
            <aside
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
                  padding: "1rem 1.25rem",
                  background: "var(--obsidian)",
                  color: "var(--obsidian-ink)",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
                className="inst-label"
              >
                <span>{selectedTrade.direction} · {selectedTrade.symbol}</span>
                <span>{OUTCOME_LABEL[selectedTrade.outcome]}</span>
              </div>

              {selectedTrade.chartUrl && (
                <div style={{ aspectRatio: "16 / 10", background: "#000", overflow: "hidden" }}>
                  {resolveMediaKind(selectedTrade.chartUrl) === "video" ? (
                    <video
                      src={selectedTrade.chartUrl}
                      controls
                      playsInline
                      preload="metadata"
                      style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                    />
                  ) : getEmbedUrl(selectedTrade.chartUrl) ? (
                    <iframe
                      src={getEmbedUrl(selectedTrade.chartUrl) || undefined}
                      title={selectedTrade.symbol}
                      allowFullScreen
                      style={{ width: "100%", height: "100%", border: 0 }}
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveChart(selectedTrade)}
                      style={{ width: "100%", height: "100%", padding: 0, border: 0, background: "transparent", cursor: "zoom-in" }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={selectedTrade.chartUrl}
                        alt={`${selectedTrade.symbol} chart`}
                        className="mono-grade"
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                      />
                    </button>
                  )}
                </div>
              )}

              <div style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.62rem" }}>
                  Thesis &amp; Execution Notes
                </p>
                <p style={{ fontSize: "0.9rem", lineHeight: 1.7, color: "var(--ink-soft)" }}>
                  {selectedTrade.notes || "No execution commentary attached yet."}
                </p>
              </div>
            </aside>
          )}
        </div>
      )}

      <p
        className="inst-label"
        style={{
          color: "var(--muted)",
          fontSize: "0.62rem",
          borderTop: "1px solid var(--rule)",
          paddingTop: "1.25rem",
        }}
      >
        Personal trade documentation only — not financial advice.
      </p>

      {/* Fullscreen Chart Lightbox */}
      {activeChart && activeChart.chartUrl && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveChart(null)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 95,
            background: "rgba(11, 11, 12, 0.96)",
            color: "var(--obsidian-ink)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "1.5rem clamp(1rem, 4vw, 3rem)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }} className="inst-label">
            <span>{activeChart.symbol} · {activeChart.direction} · {OUTCOME_LABEL[activeChart.outcome]}</span>
            <button type="button" onClick={() => setActiveChart(null)} className="btn-obs-primary" style={{ padding: "0.5rem 1rem" }}>
              Close (Esc)
            </button>
          </div>
          <div onClick={(e) => e.stopPropagation()} style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "1.5rem 0" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={activeChart.chartUrl} alt={`${activeChart.symbol} chart`} style={{ maxWidth: "100%", maxHeight: "76vh", objectFit: "contain", border: "1px solid var(--obsidian-rule)" }} />
          </div>
          <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>{activeChart.notes || activeChart.tradeDate}</p>
        </div>
      )}
    </div>
  );
}
