import type { Metadata } from "next";
import Link from "next/link";
import OpenChatButton from "@/components/OpenChatButton";
import { BRAND, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Engagements & Services — Private Office",
  description:
    "Focused digital builds, live customer-capture systems, AI workflows, and Web3 products structured directly through the Mendez Private Office.",
  openGraph: {
    title: `Engagements & Services | ${BRAND.name}`,
    description:
      "Focused digital builds, live customer-capture systems, AI workflows, and Web3 products — starting from $500 and $1,000.",
    url: `${SITE_URL}/services`,
    images: [{ url: "/images/og-banner.jpg", width: 1200, height: 675, alt: BRAND.name }],
  },
};

const PROOF_BUILDS = [
  {
    index: "01",
    name: "HAFNIR",
    subtitle: "Multi-Chain Digital Finance & Trading Platform",
    image: "/images/hafnir-monolith.jpg",
    problem:
      "Fragmented wallet flows, token discovery, and trading execution leave users bouncing across disconnected tools with unclear custody boundaries.",
    built:
      "A non-custodial multi-chain trading and launchpad ecosystem uniting wallet connectivity, structured onboarding, and reconciled transaction state across Solana and Robinhood Chain (4663).",
    liveUrl: "https://hafnir.vercel.app",
    githubUrl: "https://github.com/mendezbuilds/hafnir-gate",
    dossierHref: "/ventures/hafnir",
    stack: ["TypeScript", "Next.js", "Solana", "PostgreSQL"],
  },
  {
    index: "02",
    name: "Gatewrx",
    subtitle: "Verified Access Control Protocol",
    image: "/images/archive-corridor.jpg",
    problem:
      "Traditional community access and gating rely on centralized APIs without cryptographic proof of ownership or clean multi-chain balance verification.",
    built:
      "An automated access-control system that checks token balances and NFT ownership in real time via cryptographic signatures across Ethereum and Arbitrum.",
    liveUrl: "https://gatewrx.vercel.app",
    githubUrl: "https://github.com/mendezbuilds/gatewrx",
    dossierHref: "/projects/gatewrx",
    stack: ["JavaScript", "Solidity", "Viem", "Wagmi"],
  },
  {
    index: "03",
    name: "Vault Shield",
    subtitle: "Smart Contract Security for Autonomous AI",
    image: "/images/markets-horizon.jpg",
    problem:
      "Autonomous AI agents handling on-chain funds expose teams to financial risk when spending limits and guardrails depend solely on off-chain prompts.",
    built:
      "A smart-contract security vault for autonomous AI agents on NEAR — pairing clear execution guardrails with structured controls and an intuitive interface.",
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
    bestFor: "Founders, startups, creators, small businesses, and personal brands.",
    summary:
      "A sharp, credible web presence engineered to explain your offer clearly and turn visitors into direct enquiries or bookings.",
    items: [
      "Custom mobile-first design tailored to your brand (no templates)",
      "Clear enquiry, booking, or real-time live chat intake flow",
      "Search visibility, clean link-share previews, and fast load times",
      "Live launch on your custom domain with full ownership handoff",
    ],
    prefill: "Hey Mendez — interested in the From $500 Launch Build. Here's what I'm looking to launch:",
    dark: false,
  },
  {
    index: "02",
    label: "Full System / AI / Web3",
    price: "From $1,000",
    timeline: "Scoped to build complexity",
    bestFor: "Businesses and founders building products, platforms, automations, or technical infrastructure.",
    summary:
      "An end-to-end working business system — from customer portals and internal dashboards to AI assistants and Web3 products.",
    items: [
      "Custom user flows, private admin dashboards, and secure data storage",
      "Live messaging, AI workflow integration, or automated lead routing",
      "Wallet connectivity, smart contracts, or third-party API integrations",
      "Structured repository handoff, setup notes, and launch verification",
    ],
    prefill: "Hey Mendez — interested in the From $1,000 Full System / AI / Web3 engagement. Here's my scope:",
    dark: true,
  },
];

const ENGAGEMENT_PROCESS = [
  {
    step: "01",
    title: "Discovery",
    detail: "Share your idea, requirements, screenshots, or existing product directly in live chat or via brief.",
  },
  {
    step: "02",
    title: "Proposal",
    detail: "Receive a clear written scope, starting investment, concrete deliverables, and realistic timeline.",
  },
  {
    step: "03",
    title: "Execution",
    detail: "Focused build sprints, direct progress updates, and agreed review checkpoints with no agency lag.",
  },
  {
    step: "04",
    title: "Delivery",
    detail: "Live deployment verification, ownership transfer, clear documentation, and post-launch handover.",
  },
];

const ADD_ONS = [
  { name: "AI assistant integration", pricing: "Custom quote" },
  { name: "Real-time live chat + Telegram lead routing", pricing: "Custom quote" },
  { name: "Advanced SEO & conversion setup", pricing: "Custom quote" },
  { name: "Analytics & reporting dashboard", pricing: "Custom quote" },
  { name: "Workflow automations", pricing: "Custom quote" },
  { name: "Additional API / platform integrations", pricing: "Custom quote" },
  { name: "Ongoing maintenance & technical support", pricing: "Monthly" },
];

const ASSURANCE_ITEMS = [
  {
    title: "14-day bug-fix window",
    detail: "Any defect within the agreed launch scope gets resolved promptly after go-live at no extra charge.",
  },
  {
    title: "Deployment verification",
    detail: "Every core flow, mobile layout, form, link, and integration is verified live before handover.",
  },
  {
    title: "Handover documentation",
    detail: "Clear notes covering where your site runs, how to update content, and which accounts you own.",
  },
  {
    title: "Optional ongoing support",
    detail: "Continue on a monthly retainer for updates, new features, and technical oversight as you grow.",
  },
];

const ENGAGEMENT_TERMS = [
  {
    label: "Payment Schedule",
    value: "50% upfront to reserve build slot and begin; remaining 50% due before final handover and launch transfer.",
  },
  {
    label: "Revisions Included",
    value: "Two (2) focused revision rounds within the agreed scope so feedback stays structured and delivery stays on schedule.",
  },
  {
    label: "Client Responsibilities",
    value: "Timely delivery of brand assets, copy, required account access/credentials, and consolidated review feedback.",
  },
  {
    label: "Scope Boundaries",
    value: "New features, major direction changes, or extra integrations outside the approved proposal are quoted separately before work begins.",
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
            {BRAND.officeLabel} · Select Engagements
          </p>
          <h1
            className="page-display"
            style={{
              marginTop: "1.1rem",
              maxWidth: "920px",
              color: "var(--obsidian-ink)",
            }}
          >
            Working digital systems — structured, built, and launched directly with you.
          </h1>
          <p
            style={{
              marginTop: "1.5rem",
              maxWidth: "640px",
              color: "var(--obsidian-muted)",
              fontSize: "1.02rem",
              lineHeight: 1.72,
            }}
          >
            Direct principal-level execution for founders and businesses that want a credible web presence, faster lead capture, automated workflows, or a launched product — without agency overhead.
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
              prefill="Hey Mendez — I'd like to discuss a build. Here's what I'm working on:"
              className="btn-obs-primary"
            />
            <Link href="/contact" className="btn-obs-outline">
              Or send a written brief
            </Link>
          </div>
        </div>
      </section>

      {/* 02 / Starting Investment (2 Core Tiers) + 03 / Custom Engagement */}
      <section
        className="band-pure"
        style={{ padding: "clamp(4rem, 7vw, 6.5rem) 0", borderBottom: "1px solid var(--rule)" }}
      >
        <div className="shell">
          <div style={{ marginBottom: "2.5rem" }}>
            <p className="inst-label" style={{ color: "var(--muted)" }}>
              01 / Starting Investment
            </p>
            <h2 className="section-display" style={{ marginTop: "0.5rem" }}>
              Focused engagement tiers.
            </h2>
            <p style={{ marginTop: "0.65rem", maxWidth: "580px", color: "var(--muted)", lineHeight: 1.65 }}>
              Transparent starting points keep conversations serious. Final pricing is confirmed in writing once scope, timeline, and deliverables are aligned.
            </p>
          </div>

          <div className="grid-2" style={{ gap: "2rem" }}>
            {PACKAGES.map((pkg) => (
              <div
                key={pkg.index}
                id={pkg.index === "01" ? "launch-build" : "full-system"}
                style={{
                  scrollMarginTop: "6rem",
                  background: pkg.dark ? "var(--obsidian)" : "var(--canvas)",
                  color: pkg.dark ? "var(--obsidian-ink)" : "var(--ink)",
                  border: pkg.dark ? "1px solid var(--obsidian)" : "1px solid var(--rule-strong)",
                  padding: "clamp(1.75rem, 3.5vw, 2.75rem)",
                  display: "flex",
                  flexDirection: "column",
                  gap: "1.4rem",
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
                  <p
                    className="font-display"
                    style={{ fontSize: "clamp(2.5rem, 5vw, 3.6rem)", marginTop: "0.45rem", lineHeight: 1 }}
                  >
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

                <div
                  style={{
                    borderTop: pkg.dark ? "1px solid var(--obsidian-rule)" : "1px solid var(--rule)",
                    borderBottom: pkg.dark ? "1px solid var(--obsidian-rule)" : "1px solid var(--rule)",
                    padding: "0.9rem 0",
                    fontSize: "0.86rem",
                    lineHeight: 1.55,
                  }}
                >
                  <p
                    className="inst-label"
                    style={{
                      fontSize: "0.58rem",
                      color: pkg.dark ? "var(--obsidian-muted)" : "var(--muted)",
                      marginBottom: "0.3rem",
                    }}
                  >
                    Best suited for
                  </p>
                  <p>{pkg.bestFor}</p>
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
                    padding: "0.25rem 0 0",
                    margin: 0,
                    display: "flex",
                    flexDirection: "column",
                    gap: "0.7rem",
                    fontSize: "0.88rem",
                    lineHeight: 1.5,
                  }}
                >
                  {pkg.items.map((item) => (
                    <li key={item} style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start" }}>
                      <span
                        aria-hidden="true"
                        style={{ fontFamily: "var(--font-mono)", fontSize: "0.72rem", marginTop: "0.1rem" }}
                      >
                        —
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div style={{ marginTop: "auto", paddingTop: "0.75rem" }}>
                  <OpenChatButton
                    label="Book your build →"
                    prefill={pkg.prefill}
                    className={pkg.dark ? "btn-obs-primary" : "btn-primary"}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* 03 / Custom Engagement */}
          <div
            id="custom-engagement"
            style={{
              scrollMarginTop: "6rem",
              marginTop: "2rem",
              border: "1px solid var(--rule-strong)",
              background: "var(--bg)",
              padding: "clamp(1.6rem, 3vw, 2.4rem)",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "1.5rem",
            }}
          >
            <div style={{ maxWidth: "680px" }}>
              <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.62rem" }}>
                03 / Custom Engagement
              </p>
              <h3 className="font-display" style={{ fontSize: "clamp(1.8rem, 3vw, 2.3rem)", marginTop: "0.35rem" }}>
                For projects that require a different approach.
              </h3>
              <p style={{ marginTop: "0.6rem", color: "var(--ink-soft)", lineHeight: 1.65, fontSize: "0.94rem" }}>
                Have a larger product, an unusual technical challenge, or an ongoing requirement? Let&apos;s define the scope and structure an engagement around it.
              </p>
            </div>
            <OpenChatButton
              label="Discuss a project →"
              prefill="Hey Mendez — I have a custom project / ongoing requirement I'd like to scope with you:"
              className="btn-outline"
            />
          </div>
        </div>
      </section>

      {/* 02 / Proof: 3 Live Shipped Builds */}
      <section
        className="band-light"
        style={{ padding: "clamp(4rem, 7vw, 6.5rem) 0", borderBottom: "1px solid var(--rule)" }}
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
                02 / Selected Proof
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
                      <strong style={{ color: "var(--ink)" }}>Outcome:</strong> {b.built}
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

      {/* 03 / Engagement Process (4 Steps) */}
      <section
        className="band-pure"
        style={{ padding: "clamp(4rem, 7vw, 6.5rem) 0", borderBottom: "1px solid var(--rule)" }}
      >
        <div className="shell">
          <div style={{ marginBottom: "2.5rem" }}>
            <p className="inst-label" style={{ color: "var(--muted)" }}>
              03 / Engagement Process
            </p>
            <h2 className="section-display" style={{ marginTop: "0.5rem" }}>
              A straightforward process.
            </h2>
          </div>

          <div className="grid-4" style={{ gap: "1.5rem" }}>
            {ENGAGEMENT_PROCESS.map((item) => (
              <div
                key={item.step}
                style={{
                  borderTop: "1px solid var(--rule-strong)",
                  paddingTop: "1.25rem",
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.55rem",
                }}
              >
                <span className="inst-label" style={{ color: "var(--muted)", fontSize: "0.62rem" }}>
                  {item.step}
                </span>
                <h3 className="font-display" style={{ fontSize: "1.75rem", lineHeight: 1.05 }}>
                  {item.title}
                </h3>
                <p style={{ fontSize: "0.88rem", color: "var(--ink-soft)", lineHeight: 1.6 }}>
                  {item.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 04 / Post-Launch Assurance + Optional Add-Ons */}
      <section
        className="band-light"
        style={{ padding: "clamp(4rem, 7vw, 6.5rem) 0", borderBottom: "1px solid var(--rule)" }}
      >
        <div className="shell">
          <div className="split-dossier" style={{ gap: "3rem", alignItems: "start" }}>
            {/* Post-Launch Assurance */}
            <div>
              <p className="inst-label" style={{ color: "var(--muted)" }}>
                04 / What&apos;s Included
              </p>
              <h2 className="section-display" style={{ marginTop: "0.5rem", marginBottom: "1.75rem" }}>
                Post-launch assurance.
              </h2>
              <div style={{ borderTop: "1px solid var(--rule)" }}>
                {ASSURANCE_ITEMS.map((item) => (
                  <div
                    key={item.title}
                    style={{
                      padding: "1.15rem 0",
                      borderBottom: "1px solid var(--rule)",
                    }}
                  >
                    <p style={{ fontWeight: 600, fontSize: "0.96rem", color: "var(--ink)" }}>
                      {item.title}
                    </p>
                    <p style={{ fontSize: "0.88rem", color: "var(--ink-soft)", lineHeight: 1.55, marginTop: "0.3rem" }}>
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Optional Add-Ons Table */}
            <div id="add-ons" style={{ scrollMarginTop: "6rem" }}>
              <p className="inst-label" style={{ color: "var(--muted)" }}>
                Optional Extensions
              </p>
              <h2 className="section-display" style={{ marginTop: "0.5rem", marginBottom: "1.75rem" }}>
                Add-ons.
              </h2>
              <div style={{ border: "1px solid var(--rule-strong)", background: "var(--canvas)" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "0.75rem 1.25rem",
                    borderBottom: "1px solid var(--rule-strong)",
                    background: "var(--bg)",
                  }}
                  className="inst-label"
                >
                  <span style={{ color: "var(--muted)", fontSize: "0.6rem" }}>Capability</span>
                  <span style={{ color: "var(--muted)", fontSize: "0.6rem" }}>Structure</span>
                </div>
                {ADD_ONS.map((addon, idx) => (
                  <div
                    key={addon.name}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "1rem",
                      padding: "0.95rem 1.25rem",
                      borderBottom: idx === ADD_ONS.length - 1 ? "none" : "1px solid var(--rule)",
                      fontSize: "0.88rem",
                    }}
                  >
                    <span style={{ color: "var(--ink)" }}>{addon.name}</span>
                    <span
                      className="inst-label"
                      style={{ color: "var(--muted)", fontSize: "0.6rem", whiteSpace: "nowrap" }}
                    >
                      {addon.pricing}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 05 / Engagement Terms */}
      <section
        className="band-pure"
        style={{ padding: "clamp(4rem, 7vw, 6rem) 0", borderBottom: "1px solid var(--rule)" }}
      >
        <div className="shell">
          <div style={{ marginBottom: "2rem" }}>
            <p className="inst-label" style={{ color: "var(--muted)" }}>
              05 / Terms &amp; Boundaries
            </p>
            <h2 className="section-display" style={{ marginTop: "0.5rem" }}>
              Engagement terms.
            </h2>
          </div>

          <div className="grid-2" style={{ gap: "1.5rem 3rem" }}>
            {ENGAGEMENT_TERMS.map((term) => (
              <div
                key={term.label}
                style={{
                  borderTop: "1px solid var(--rule-strong)",
                  paddingTop: "1.1rem",
                }}
              >
                <p className="inst-label" style={{ fontSize: "0.62rem", color: "var(--ink)" }}>
                  {term.label}
                </p>
                <p style={{ marginTop: "0.45rem", fontSize: "0.9rem", color: "var(--ink-soft)", lineHeight: 1.62 }}>
                  {term.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 06 / Closing CTA */}
      <section
        className="band-obsidian"
        style={{ padding: "clamp(4rem, 7vw, 6rem) 0", textAlign: "center" }}
      >
        <div className="shell" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "1.25rem" }}>
          <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
            06 / {BRAND.officeLabel}
          </p>
          <h2 className="section-display" style={{ color: "var(--obsidian-ink)", maxWidth: "640px" }}>
            Have something in mind? Let&apos;s discuss it.
          </h2>
          <p style={{ color: "var(--obsidian-muted)", maxWidth: "500px", lineHeight: 1.65 }}>
            Message directly in real-time chat, attach screenshots or a brief, and get a straight response on scope and timeline.
          </p>
          <OpenChatButton
            label="Discuss a project →"
            prefill="Hey Mendez — I have a project in mind. Here's the quick overview:"
            className="btn-obs-primary"
            style={{ marginTop: "0.5rem" }}
          />
          <p
            style={{
              marginTop: "0.5rem",
              fontSize: "0.82rem",
              color: "var(--obsidian-muted)",
              fontFamily: "var(--font-mono)",
            }}
          >
            Or email directly:{" "}
            <a href={`mailto:${BRAND.email}`} style={{ color: "var(--obsidian-ink)", textDecoration: "underline", textUnderlineOffset: "4px" }}>
              {BRAND.email}
            </a>
            {" · "}
            <a href={`mailto:${BRAND.generalEmail}`} style={{ color: "var(--obsidian-ink)", textDecoration: "underline", textUnderlineOffset: "4px" }}>
              {BRAND.generalEmail}
            </a>
          </p>
        </div>
      </section>
    </div>
  );
}
