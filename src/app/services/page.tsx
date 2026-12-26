import type { Metadata } from "next";
import Link from "next/link";
import OpenChatButton from "@/components/OpenChatButton";
import { BRAND, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Services — Custom Websites, Web3 & AI Builds",
  description:
    "Custom websites, booking flows, AI assistants, and Web3 platforms built fast and shipped live. Starting from $500 and $1,000.",
  openGraph: {
    title: `Services | ${BRAND.name}`,
    description:
      "Custom websites, booking flows, AI assistants, and Web3 platforms built fast and shipped live.",
    url: `${SITE_URL}/services`,
    images: [{ url: "/images/og-banner.jpg", width: 1200, height: 675, alt: BRAND.name }],
  },
};

const PROOF_BUILDS = [
  {
    index: "01",
    name: "HAFNIR",
    subtitle: "Multi-Chain Web3 Trading & Launchpad",
    image: "/images/hafnir-monolith.jpg",
    problem:
      "Fragmented wallet flows, token discovery, and trading execution leave users bouncing across disconnected tools with weak custody clarity.",
    built:
      "A non-custodial multi-chain digital finance and trading ecosystem across Solana and Robinhood Chain (4663) with unified wallet connectivity, launchpad mechanics, and structured PostgreSQL accounting.",
    liveUrl: "https://hafnir.vercel.app",
    githubUrl: "https://github.com/mendezbuilds/hafnir-gate",
    dossierHref: "/ventures/hafnir",
    stack: ["TypeScript", "Next.js", "Solana", "PostgreSQL"],
  },
  {
    index: "02",
    name: "Gatewrx",
    subtitle: "Cryptographic Access Gating Protocol",
    image: "/images/archive-corridor.jpg",
    problem:
      "Traditional community access and gating rely on centralized APIs without cryptographic proof of ownership or clean multi-chain balance checks.",
    built:
      "An automated on-chain access control system verifying token balances and NFT ownership in real time using cryptographic signatures across Ethereum and Arbitrum.",
    liveUrl: "https://gatewrx.vercel.app",
    githubUrl: "https://github.com/mendezbuilds/gatewrx",
    dossierHref: "/projects/gatewrx",
    stack: ["JavaScript", "Solidity", "Viem", "Wagmi"],
  },
  {
    index: "03",
    name: "Vault Shield",
    subtitle: "NEAR AI Agent Vault · Smart Contract Security",
    image: "/images/markets-horizon.jpg",
    problem:
      "Autonomous AI agents interacting with on-chain funds introduce financial risk when spending limits and guardrails are left to off-chain prompts alone.",
    built:
      "A smart-contract financial security vault for autonomous AI agents on NEAR — pairing agent execution workflows with structured vault controls and clean web interface.",
    liveUrl: "https://vault-shield-two.vercel.app",
    githubUrl: "https://github.com/mendezbuilds/vault-shield",
    dossierHref: "/projects/vault-shield",
    stack: ["TypeScript", "NEAR", "Smart Contracts", "AI Agents"],
  },
];

const PACKAGES = [
  {
    index: "01",
    label: "Launch Build",
    price: "From $500",
    timeline: "Typical delivery · 5 days",
    summary:
      "Clean, fast-loading website or landing page built to turn visitors into enquiries or bookings.",
    items: [
      "Custom mobile-first design (no bloated templates)",
      "Booking flow, contact capture, or live chat drawer",
      "Clean SEO metadata, OpenGraph share banner & analytics",
      "Deployed live on Vercel with your custom domain",
    ],
    prefill: "Hey Mendez — interested in the From $500 Launch Build. Here's what I need:",
    dark: false,
  },
  {
    index: "02",
    label: "Full System / AI / Web3",
    price: "From $1,000",
    timeline: "Scoped to build complexity",
    summary:
      "End-to-end web app, booking platform with AI assistant, private admin dashboard, or Web3 product.",
    items: [
      "Full-stack Next.js + Supabase architecture (Auth, RLS, Storage)",
      "Integrated AI assistant, workflow automation, or real-time chat",
      "Wallet connectivity, smart contracts, or API integrations",
      "Clean repo handoff, documentation & deployment checklist",
    ],
    prefill: "Hey Mendez — interested in the From $1,000 Full System / AI / Web3 build. Here's my scope:",
    dark: true,
  },
];

export default function ServicesPage() {
  return (
    <div>
      {/* 01 / Outcome Hero */}
      <section
        className="band-obsidian"
        style={{
          padding: "clamp(4.5rem, 8vw, 7.5rem) 0 clamp(4rem, 7vw, 6.5rem)",
        }}
      >
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
            Select Client Builds · {BRAND.name}
          </p>
          <h1
            className="page-display"
            style={{
              marginTop: "1.1rem",
              maxWidth: "900px",
              color: "var(--obsidian-ink)",
            }}
          >
            Custom websites, Web3 platforms &amp; AI assistants — built fast and shipped live.
          </h1>
          <p
            style={{
              marginTop: "1.5rem",
              maxWidth: "600px",
              color: "var(--obsidian-muted)",
              fontSize: "1.02rem",
              lineHeight: 1.72,
            }}
          >
            Direct builder-to-founder execution. No agency layers, no bloated slide decks — clear scope, sharp UI, clean code, and live links in days rather than months.
          </p>
          <div
            style={{
              marginTop: "2.4rem",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "1rem",
            }}
          >
            <OpenChatButton
              label="Book your build →"
              prefill="Hey Mendez — I'd like to book a build. Here's what I'm working on:"
              className="btn-obs-primary"
            />
            <Link href="/contact" className="btn-obs-outline">
              Or send a project brief
            </Link>
          </div>
        </div>
      </section>

      {/* 02 / Proof: 3 Real Shipped Systems */}
      <section
        className="band-light"
        style={{ padding: "clamp(4rem, 7vw, 6.5rem) 0" }}
      >
        <div className="shell">
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "flex-end",
              gap: "1rem",
              paddingBottom: "2rem",
              borderBottom: "1px solid var(--rule)",
              marginBottom: "2.5rem",
            }}
          >
            <div>
              <p className="inst-label" style={{ color: "var(--muted)" }}>
                01 / Verified Proof
              </p>
              <h2 className="section-display" style={{ marginTop: "0.5rem" }}>
                Three live builds.
              </h2>
            </div>
            <Link href="/work" className="inst-label" style={{ color: "var(--ink)" }}>
              Full GitHub Archive ↗
            </Link>
          </div>

          <div className="grid-3" style={{ gap: "2rem" }}>
            {PROOF_BUILDS.map((b) => (
              <article
                key={b.name}
                style={{
                  border: "1px solid var(--rule-strong)",
                  background: "var(--canvas)",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  style={{
                    aspectRatio: "16 / 10",
                    overflow: "hidden",
                    borderBottom: "1px solid var(--rule)",
                    background: "var(--obsidian)",
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={b.image}
                    alt={`${b.name} — ${b.subtitle}`}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                    }}
                  />
                </div>
                <div
                  style={{
                    padding: "1.5rem",
                    display: "flex",
                    flexDirection: "column",
                    gap: "1rem",
                    flex: 1,
                  }}
                >
                  <div>
                    <p className="inst-label" style={{ fontSize: "0.6rem", color: "var(--muted)" }}>
                      {b.index} / {b.subtitle}
                    </p>
                    <h3
                      className="font-display"
                      style={{ fontSize: "2rem", marginTop: "0.25rem", lineHeight: 1.05 }}
                    >
                      {b.name}
                    </h3>
                  </div>

                  <div style={{ fontSize: "0.88rem", lineHeight: 1.6, color: "var(--ink-soft)" }}>
                    <p>
                      <strong style={{ color: "var(--ink)" }}>Problem:</strong> {b.problem}
                    </p>
                    <p style={{ marginTop: "0.65rem" }}>
                      <strong style={{ color: "var(--ink)" }}>Built:</strong> {b.built}
                    </p>
                  </div>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem", marginTop: "auto" }}>
                    {b.stack.map((tech) => (
                      <span
                        key={tech}
                        className="inst-label"
                        style={{
                          fontSize: "0.58rem",
                          padding: "0.22rem 0.5rem",
                          border: "1px solid var(--rule)",
                          color: "var(--muted)",
                        }}
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div
                    style={{
                      paddingTop: "1rem",
                      borderTop: "1px solid var(--rule)",
                      display: "flex",
                      flexWrap: "wrap",
                      gap: "1rem",
                      alignItems: "center",
                    }}
                    className="inst-label"
                  >
                    <a
                      href={b.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "var(--ink)", fontWeight: 600 }}
                    >
                      Live Site ↗
                    </a>
                    <a
                      href={b.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: "var(--muted)" }}
                    >
                      GitHub ↗
                    </a>
                    <Link href={b.dossierHref} style={{ color: "var(--muted)", marginLeft: "auto" }}>
                      Dossier →
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 03 / Pricing Packages */}
      <section
        className="band-pure"
        style={{ padding: "clamp(4rem, 7vw, 6.5rem) 0", borderTop: "1px solid var(--rule)" }}
      >
        <div className="shell">
          <div style={{ marginBottom: "2.5rem" }}>
            <p className="inst-label" style={{ color: "var(--muted)" }}>
              02 / Starting Investment
            </p>
            <h2 className="section-display" style={{ marginTop: "0.5rem" }}>
              Simple starting tiers.
            </h2>
            <p style={{ marginTop: "0.65rem", maxWidth: "560px", color: "var(--muted)", lineHeight: 1.65 }}>
              Final quote depends on scope — send a quick message or screenshot in live chat and I&apos;ll reply with a clear price and timeline.
            </p>
          </div>

          <div className="grid-2" style={{ gap: "2rem" }}>
            {PACKAGES.map((pkg) => (
              <div
                key={pkg.index}
                style={{
                  background: pkg.dark ? "var(--obsidian)" : "var(--canvas)",
                  color: pkg.dark ? "var(--obsidian-ink)" : "var(--ink)",
                  border: pkg.dark ? "1px solid var(--obsidian)" : "1px solid var(--rule-strong)",
                  padding: "clamp(1.75rem, 3.5vw, 2.75rem)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "1.5rem",
                }}
              >
                <div>
                  <p
                    className="inst-label"
                    style={{
                      color: pkg.dark ? "var(--obsidian-muted)" : "var(--muted)",
                      fontSize: "0.62rem",
                    }}
                  >
                    {pkg.index} / {pkg.label}
                  </p>
                  <p className="font-display" style={{ fontSize: "clamp(2.5rem, 5vw, 3.6rem)", marginTop: "0.45rem", lineHeight: 1 }}>
                    {pkg.price}
                  </p>
                  <p
                    className="inst-label"
                    style={{
                      marginTop: "0.65rem",
                      color: pkg.dark ? "var(--obsidian-muted)" : "var(--muted)",
                      fontSize: "0.6rem",
                    }}
                  >
                    {pkg.timeline}
                  </p>
                </div>

                <p
                  style={{
                    fontSize: "0.95rem",
                    lineHeight: 1.65,
                    color: pkg.dark ? "var(--obsidian-muted)" : "var(--ink-soft)",
                  }}
                >
                  {pkg.summary}
                </p>

                <ul
                  style={{
                    listStyle: "none",
                    padding: "1.25rem 0 0",
                    margin: 0,
                    borderTop: pkg.dark ? "1px solid var(--obsidian-rule)" : "1px solid var(--rule)",
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.7rem",
                    fontSize: "0.88rem",
                    lineHeight: 1.5,
                  }}
                >
                  {pkg.items.map((item) => (
                    <li key={item} style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start" }}>
                      <span aria-hidden="true" style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", marginTop: "0.1rem" }}>
                        —
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div style={{ marginTop: "auto", paddingTop: "0.5rem" }}>
                  <OpenChatButton
                    label="Book your build →"
                    prefill={pkg.prefill}
                    className={pkg.dark ? "btn-obs-primary" : "btn-primary"}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 04 / Single Closing CTA */}
      <section
        className="band-obsidian"
        style={{ padding: "clamp(4rem, 7vw, 6rem) 0", textAlign: "center" }}
      >
        <div className="shell" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.25rem" }}>
          <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
            03 / Start Now
          </p>
          <h2 className="section-display" style={{ color: "var(--obsidian-ink)", maxWidth: "640px" }}>
            Have a build in mind? Drop the brief right in live chat.
          </h2>
          <p style={{ color: "var(--obsidian-muted)", maxWidth: "480px", lineHeight: 1.65 }}>
            Text directly, attach screenshots or PDFs, and get a straight reply on timeline and scope.
          </p>
          <OpenChatButton
            label="Book your build →"
            prefill="Hey Mendez — I'd like to discuss a build."
            className="btn-obs-primary"
            style={{ marginTop: "0.5rem" }}
          />
        </div>
      </section>
    </div>
  );
}
