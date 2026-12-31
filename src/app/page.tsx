import Image from "next/image";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import HeroParallax from "@/components/HeroParallax";
import CrestMark from "@/components/CrestMark";
import MotionShowcaseClient from "@/components/MotionShowcaseClient";
import { resolveMediaKind } from "@/lib/media-utils";
import { BRAND } from "@/lib/site";
import {
  getJournalEntries,
  getMediaAssets,
  getNowEntries,
  getProjects,
  getSiteSettings,
  getVentures,
} from "@/lib/supabase";
import { fetchGitHubRepos } from "@/lib/github";

export const revalidate = 60;

export default async function HomePage() {
  const [settings, nowItems, ventures, projects, journal, mediaAssets, ghRepos] =
    await Promise.all([
      getSiteSettings(),
      getNowEntries(),
      getVentures(false),
      getProjects(),
      getJournalEntries(false),
      getMediaAssets(false),
      fetchGitHubRepos(false),
    ]);

  const motionVideos = mediaAssets.filter(
    (item) => item.kind === "video" || resolveMediaKind(item.url, item.kind) !== "image"
  );

  const flagship = ventures.find((v) => v.isFlagship) || ventures[0];
  const otherVentures = ventures.filter((v) => v.slug !== flagship?.slug);
  const vis = settings.homepageSections;

  return (
    <div>
      {/* A. HERO — Fixed Above-the-Fold Wayne Enterprises Composition */}
      <section className="band-light" style={{ paddingTop: "2.25rem", paddingBottom: "3.5rem" }}>
        <div className="shell">
          <div
            className="hero-step-1"
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "1rem",
              paddingBottom: "1.5rem",
              borderBottom: "1px solid var(--rule)",
            }}
          >
            <div style={{ display: "inline-flex", alignItems: "center", gap: "0.7rem" }}>
              <span
                className="pulse-dot"
                style={{
                  width: "7px",
                  height: "7px",
                  background: "var(--ink)",
                  display: "inline-block",
                }}
              />
              <span className="inst-label" style={{ color: "var(--ink)" }}>
                Personal Brand &amp; Holding Group
              </span>
            </div>
            <span className="inst-label" style={{ color: "var(--muted)" }}>
              {BRAND.location} · {BRAND.ecosystem}
            </span>
          </div>

          <div className="hero-grid" style={{ paddingTop: "clamp(2rem, 4.5vw, 3.5rem)" }}>
            <div style={{ minWidth: 0 }}>
              <p className="inst-label hero-step-1" style={{ color: "var(--muted)", marginBottom: "0.75rem" }}>
                The Office of
              </p>
              <h1 className="hero-wordmark hero-step-2" style={{ color: "var(--ink)" }}>
                {settings.heroHeadline || BRAND.name}
              </h1>
              <p
                className="font-display hero-step-3"
                style={{
                  fontSize: "clamp(1.75rem, 3.4vw, 2.75rem)",
                  marginTop: "1.75rem",
                  lineHeight: 1.08,
                  maxWidth: "560px",
                }}
              >
                {settings.siteTagline || BRAND.tagline}
              </p>
              <p
                className="hero-step-3"
                style={{
                  marginTop: "1.25rem",
                  color: "var(--ink-soft)",
                  fontSize: "1rem",
                  maxWidth: "520px",
                  lineHeight: 1.65,
                }}
              >
                An independent founder and builder operating{" "}
                <strong style={{ color: "var(--ink)", fontWeight: 600 }}>
                  {BRAND.ecosystem}
                </strong>{" "}
                — uniting real ventures like HAFNIR, live synced software, AI, Web3,
                financial markets research, modular build tutorials, and media.
              </p>
              <div
                className="hero-step-4"
                style={{
                  marginTop: "2rem",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "0.8rem",
                }}
              >
                <Link href="/ventures" className="btn-primary">
                  Explore Holdings →
                </Link>
                <Link href="/about" className="btn-outline">
                  The Principal
                </Link>
                <Link href="/work" className="btn-outline">
                  Archive &amp; GitHub
                </Link>
                {motionVideos.length > 0 && (
                  <a href="#motion-reel" className="btn-outline">
                    Watch Motion Reel ({motionVideos.length}) ↓
                  </a>
                )}
              </div>
            </div>

            {/* Real Monochrome Tower Plate Framed Directly Above the Fold */}
            <HeroParallax className="hero-step-4 hero-plate-frame">
              <Image
                src="/images/hero-architecture.jpg"
                alt="Monochrome brutalist holding tower facade"
                fill
                priority
                sizes="(max-width: 960px) 100vw, 44vw"
                style={{ objectFit: "cover", objectPosition: "center" }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(to top, rgba(11,11,12,0.72) 0%, rgba(11,11,12,0.08) 55%, rgba(11,11,12,0.22) 100%)",
                  padding: "1.25rem",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  color: "var(--obsidian-ink)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    opacity: 0.8,
                  }}
                  className="inst-label"
                >
                  <span>Plate 01</span>
                  <CrestMark size={20} />
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-end",
                    gap: "1rem",
                  }}
                  className="inst-label"
                >
                  <span>{BRAND.location} · Live Record</span>
                  <span style={{ color: "var(--obsidian-muted)" }}>{ghRepos.length} Synced Builds</span>
                </div>
              </div>
            </HeroParallax>
          </div>
        </div>
      </section>

      {/* Subtle Continuous Monochrome Discipline Ticker */}
      <div className="marquee-band" aria-hidden="true">
        <div className="marquee-track inst-label" style={{ color: "var(--ink-soft)" }}>
          {[
            "MENDEZ EMPIRE",
            "PRODUCT ENGINEERING",
            "AI & AUTOMATION",
            "WEB3 & DEFI",
            "FINANCIAL MARKETS",
            "BUILD TUTORIALS",
            "BRAND PARTNERSHIPS",
            "HAFNIR",
            "GODOT & INTERACTIVE",
            "MENDEZ EMPIRE",
            "PRODUCT ENGINEERING",
            "AI & AUTOMATION",
            "WEB3 & DEFI",
            "FINANCIAL MARKETS",
            "BUILD TUTORIALS",
            "BRAND PARTNERSHIPS",
            "HAFNIR",
            "GODOT & INTERACTIVE",
          ].map((label, i) => (
            <span key={i} style={{ display: "inline-flex", alignItems: "center", gap: "2.5rem" }}>
              <span>{label}</span>
              <span style={{ opacity: 0.3 }}>·</span>
            </span>
          ))}
        </div>
      </div>

      {/* B. Current Focus (Obsidian Band) */}
      {vis.now && (
        <section className="band-obsidian" style={{ padding: "clamp(4.5rem, 8vw, 7.5rem) 0" }}>
          <div className="shell">
            <Reveal>
              <div className="split-now">
                <div style={{ maxWidth: "340px" }}>
                  <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
                    01 / Active Mandate
                  </p>
                  <h2 className="section-display" style={{ marginTop: "0.9rem" }}>
                    Current<br />Focus.
                  </h2>
                  <Link
                    href="/now"
                    className="inst-label"
                    style={{
                      display: "inline-block",
                      marginTop: "2rem",
                      textDecoration: "underline",
                      textUnderlineOffset: "5px",
                      color: "var(--obsidian-ink)",
                    }}
                  >
                    View full /now ledger →
                  </Link>
                </div>

                <div style={{ borderTop: "1px solid var(--obsidian-rule)", minWidth: 0 }}>
                  {nowItems.slice(0, 5).map((item, idx) => (
                    <div
                      key={item.id}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
                        gap: "0.6rem 1.5rem",
                        alignItems: "baseline",
                        padding: "1.6rem 0",
                        borderBottom: "1px solid var(--obsidian-rule)",
                      }}
                    >
                      <span className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
                        0{idx + 1} · {item.category}
                      </span>
                      <span className="font-display" style={{ fontSize: "clamp(1.65rem, 2.8vw, 2.2rem)" }}>
                        {item.title}
                      </span>
                      <span style={{ fontSize: "0.88rem", color: "var(--obsidian-muted)" }}>
                        {item.note}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* C. Personal Introduction */}
      {vis.intro && (
        <section className="band-light" style={{ padding: "clamp(5rem, 9vw, 8.5rem) 0" }}>
          <div className="shell">
            <Reveal>
              <div className="split-identity">
                <div>
                  <p className="inst-label" style={{ color: "var(--muted)" }}>
                    02 / Identity
                  </p>
                  <p
                    style={{
                      marginTop: "0.9rem",
                      fontSize: "0.85rem",
                      color: "var(--muted)",
                      lineHeight: 1.65,
                    }}
                  >
                    <strong style={{ color: "var(--ink)" }}>{BRAND.name}</strong> is the
                    individual.{" "}
                    <strong style={{ color: "var(--ink)" }}>{BRAND.ecosystem}</strong> is
                    the holding ecosystem of companies and initiatives.
                  </p>
                </div>

                <div>
                  <h2
                    className="font-display-upright"
                    style={{
                      fontSize: "clamp(1.95rem, 4vw, 3.35rem)",
                      lineHeight: 1.18,
                      color: "var(--ink)",
                    }}
                  >
                    Companies are rarely built in a single lane. This platform unites
                    entrepreneurship, software, AI, markets, Web3, and perspective —
                    under one unmistakable name.
                  </h2>

                  <div
                    className="grid-4"
                    style={{
                      marginTop: "3rem",
                      borderTop: "1px solid var(--rule)",
                      borderLeft: "1px solid var(--rule)",
                    }}
                  >
                    {["Ventures", "Technology & AI", "Markets & Web3", "Media & Ideas"].map(
                      (pillar) => (
                        <div
                          key={pillar}
                          className="inst-label"
                          style={{
                            padding: "1.25rem",
                            borderRight: "1px solid var(--rule)",
                            borderBottom: "1px solid var(--rule)",
                          }}
                        >
                          {pillar}
                        </div>
                      )
                    )}
                  </div>

                  <Link
                    href="/about"
                    className="inst-label"
                    style={{
                      display: "inline-block",
                      marginTop: "2.25rem",
                      textDecoration: "underline",
                      textUnderlineOffset: "5px",
                    }}
                  >
                    Read the full profile (/about) →
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* D. Mendez Empire Holdings */}
      {vis.ventures && flagship && (
        <section className="band-pure" style={{ padding: "clamp(5rem, 9vw, 8rem) 0" }}>
          <div className="shell">
            <Reveal>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "flex-end",
                  justifyContent: "space-between",
                  gap: "1.5rem",
                  marginBottom: "3.25rem",
                }}
              >
                <div>
                  <p className="inst-label" style={{ color: "var(--muted)" }}>
                    03 / Parent Holding Ecosystem
                  </p>
                  <h2 className="section-display" style={{ marginTop: "0.75rem" }}>
                    {BRAND.ecosystem}.
                  </h2>
                </div>
                <Link href="/ventures" className="btn-outline">
                  View All Holdings →
                </Link>
              </div>

              {/* Flagship Venture Plate: HAFNIR */}
              <div className="flagship-grid">
                <div className="flagship-media">
                  <Image
                    src={flagship.coverUrl || "/images/hafnir-monolith.jpg"}
                    alt={flagship.name}
                    fill
                    sizes="(max-width: 900px) 100vw, 55vw"
                    style={{ objectFit: "cover" }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      padding: "2rem",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      background:
                        "linear-gradient(to top, rgba(11,11,12,0.8) 0%, rgba(11,11,12,0.12) 60%)",
                    }}
                  >
                    <div
                      className="inst-label"
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        color: "var(--obsidian-muted)",
                      }}
                    >
                      <span>Division 01 · Flagship</span>
                      <span>{BRAND.ecosystem}</span>
                    </div>
                    <p
                      className="font-display"
                      style={{ fontSize: "clamp(3.2rem, 8vw, 6.2rem)" }}
                    >
                      {flagship.name}
                    </p>
                  </div>
                </div>

                <div
                  style={{
                    padding: "clamp(2rem, 4vw, 3rem)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "2.25rem",
                  }}
                >
                  <div>
                    <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
                      {flagship.category}
                    </p>
                    <h3
                      style={{
                        fontSize: "1.75rem",
                        fontWeight: 600,
                        marginTop: "0.75rem",
                        letterSpacing: "-0.02em",
                      }}
                    >
                      {flagship.name}
                    </h3>
                    <p
                      style={{
                        marginTop: "1rem",
                        color: "var(--obsidian-muted)",
                        fontSize: "0.95rem",
                        lineHeight: 1.7,
                      }}
                    >
                      {flagship.summary}
                    </p>
                  </div>

                  <Link
                    href={`/ventures/${flagship.slug}`}
                    className="btn-obs-primary"
                    style={{ width: "fit-content" }}
                  >
                    Open {flagship.name} Dossier →
                  </Link>
                </div>
              </div>

              {/* Remaining Holdings Rows */}
              <div style={{ borderTop: "1px solid var(--rule)" }}>
                {otherVentures.map((v, i) => (
                  <Link
                    key={v.slug}
                    href={`/ventures/${v.slug}`}
                    className="division-row"
                  >
                    <span className="inst-label row-muted">0{i + 2}</span>
                    <span className="font-display" style={{ fontSize: "clamp(1.75rem, 3vw, 2.35rem)" }}>
                      {v.name}
                    </span>
                    <span className="row-muted" style={{ fontSize: "0.94rem" }}>
                      {v.summary}
                    </span>
                    <span className="inst-label row-muted">
                      {v.status} →
                    </span>
                  </Link>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* E. Selected Work + Live GitHub Sync Preview */}
      {vis.work && (
        <section className="band-light" style={{ padding: "clamp(5rem, 9vw, 8rem) 0" }}>
          <div className="shell">
            <Reveal>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "flex-end",
                  justifyContent: "space-between",
                  gap: "1.5rem",
                  marginBottom: "3rem",
                }}
              >
                <div>
                  <p className="inst-label" style={{ color: "var(--muted)" }}>
                    04 / Selected Archive · {ghRepos.length} Live GitHub Repos Synced
                  </p>
                  <h2 className="section-display" style={{ marginTop: "0.75rem" }}>
                    Work &amp; Builds.
                  </h2>
                </div>
                <Link href="/work" className="btn-outline">
                  Full Archive &amp; Godot Lab →
                </Link>
              </div>

              <div style={{ borderTop: "1px solid var(--rule)" }}>
                {projects.slice(0, 3).map((p, idx) => (
                  <Link
                    key={p.slug}
                    href={`/projects/${p.slug}`}
                    className="division-row"
                  >
                    <span className="inst-label row-muted">0{idx + 1}</span>
                    <span className="font-display" style={{ fontSize: "clamp(1.75rem, 3vw, 2.35rem)" }}>
                      {p.title}
                    </span>
                    <span className="row-muted" style={{ fontSize: "0.94rem" }}>
                      {p.oneLiner}
                    </span>
                    <span className="inst-label row-muted">
                      {p.status.replace(/-/g, " ")} →
                    </span>
                  </Link>
                ))}

                {ghRepos.slice(0, 3).map((repo, idx) => (
                  <Link
                    key={repo.id}
                    href={`/projects/${encodeURIComponent(repo.name)}`}
                    className="division-row"
                  >
                    <span className="inst-label row-muted">
                      GH{idx + 1}
                    </span>
                    <span className="font-display" style={{ fontSize: "clamp(1.65rem, 2.8vw, 2.2rem)" }}>
                      {repo.name}
                    </span>
                    <span className="row-muted" style={{ fontSize: "0.92rem" }}>
                      {repo.description}
                    </span>
                    <span className="inst-label row-muted">
                      {repo.isPaused ? "Paused / Archived" : "Open Page"} →
                    </span>
                  </Link>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* F. Editorial Service Directory (Bespoke 3D Visual Panels) */}
      <section className="band-pure" style={{ padding: "clamp(5rem, 9vw, 8rem) 0" }}>
        <div className="shell">
          <Reveal>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "flex-end",
                justifyContent: "space-between",
                gap: "1.5rem",
                marginBottom: "3.25rem",
              }}
            >
              <div>
                <p className="inst-label" style={{ color: "var(--muted)" }}>
                  05 / Private Office Services
                </p>
                <h2 className="section-display" style={{ marginTop: "0.75rem" }}>
                  Engagements.
                </h2>
              </div>
              <Link href="/services" className="btn-primary">
                View All Services →
              </Link>
            </div>

            <div className="grid-2" style={{ gap: "2rem" }}>
              {[
                {
                  index: "01",
                  eyebrow: "DIGITAL PRESENCE",
                  title: "Websites & Digital Experiences",
                  body: "Premium websites, landing pages, and digital platforms designed around clear business goals.",
                  price: "From $500",
                  cta: "Explore service →",
                  href: "/services#launch-build",
                  image: "/images/services/websites.jpg",
                  alt: "Minimalist brushed-aluminum and smoked-glass website interface render",
                },
                {
                  index: "02",
                  eyebrow: "INTELLIGENT SYSTEMS",
                  title: "AI & Automation",
                  body: "AI assistants, intelligent workflows, business automation, and custom integrations.",
                  price: "Custom quote",
                  cta: "Explore service →",
                  href: "/services#add-ons",
                  image: "/images/services/ai-automation.jpg",
                  alt: "Floating aluminum and frosted glass neural lattice render",
                },
                {
                  index: "03",
                  eyebrow: "PRODUCT ENGINEERING",
                  title: "Full-Stack & Web3 Development",
                  body: "Web applications, dashboards, blockchain products, smart contracts, and infrastructure.",
                  price: "From $1,000",
                  cta: "Explore service →",
                  href: "/services#full-system",
                  image: "/images/services/fullstack-web3.jpg",
                  alt: "Interlocking matte obsidian and aluminum software and cryptographic cube planes",
                },
                {
                  index: "04",
                  eyebrow: "BESPOKE ENGAGEMENTS",
                  title: "Technical Consulting & Custom Builds",
                  body: "Technical strategy, product architecture, integrations, and ongoing engineering engagements.",
                  price: "Scoped individually",
                  cta: "Discuss a project →",
                  href: "/services#custom-engagement",
                  image: "/images/services/consulting.jpg",
                  alt: "Architectural blueprint sculpture with brushed steel drafting lines and scale blocks",
                },
              ].map((svc) => (
                <Link key={svc.index} href={svc.href} className="service-dir-card">
                  <div className="service-dir-media">
                    <Image
                      src={svc.image}
                      alt={svc.alt}
                      fill
                      sizes="(max-width: 960px) 100vw, 48vw"
                      className="service-dir-img"
                      style={{ objectFit: "cover", objectPosition: "center" }}
                    />
                  </div>
                  <div className="service-dir-body">
                    <div>
                      <p className="inst-label" style={{ fontSize: "0.6rem", color: "var(--muted)" }}>
                        {svc.index} / {svc.eyebrow}
                      </p>
                      <h3
                        className="font-display"
                        style={{
                          fontSize: "clamp(1.75rem, 2.6vw, 2.2rem)",
                          marginTop: "0.6rem",
                          lineHeight: 1.08,
                          color: "var(--ink)",
                        }}
                      >
                        {svc.title}
                      </h3>
                      <p
                        style={{
                          marginTop: "0.75rem",
                          fontSize: "0.93rem",
                          lineHeight: 1.65,
                          color: "var(--ink-soft)",
                        }}
                      >
                        {svc.body}
                      </p>
                    </div>
                    <div
                      style={{
                        paddingTop: "1.1rem",
                        borderTop: "1px solid var(--rule)",
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "0.75rem",
                      }}
                    >
                      <span
                        style={{
                          fontWeight: 600,
                          fontSize: "0.94rem",
                          color: "var(--ink)",
                        }}
                      >
                        {svc.price}
                      </span>
                      <span className="inst-label service-dir-cta" style={{ fontSize: "0.62rem", color: "var(--ink)" }}>
                        {svc.cta}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            <div
              style={{
                marginTop: "2.75rem",
                paddingTop: "2rem",
                borderTop: "1px solid var(--rule)",
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "1rem",
              }}
            >
              <p style={{ fontSize: "0.92rem", color: "var(--muted)", maxWidth: "560px", lineHeight: 1.6 }}>
                Every engagement includes clear scope, phased milestones, post-launch bug-fix assurance, and full ownership handover.
              </p>
              <Link href="/services" className="btn-outline">
                View All Services &amp; Terms →
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Automatic Live Motion & Films Reel Band (appears once videos are published) */}
      {motionVideos.length > 0 && (
        <section
          id="motion-reel"
          className="band-obsidian"
          style={{
            scrollMarginTop: "5rem",
            padding: "clamp(4.5rem, 8vw, 7rem) 0",
            borderBottom: "1px solid var(--obsidian-rule)",
          }}
        >
          <div className="shell">
            <Reveal>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "flex-end",
                  justifyContent: "space-between",
                  gap: "1.5rem",
                  marginBottom: "2.75rem",
                }}
              >
                <div>
                  <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
                    Motion Reel · Playing Live
                  </p>
                  <h2 className="section-display" style={{ marginTop: "0.75rem" }}>
                    Motion &amp; Films.
                  </h2>
                </div>
                <Link href="/media?filter=video" className="btn-obs-primary">
                  View All Motion &amp; Media →
                </Link>
              </div>
              <MotionShowcaseClient videos={motionVideos} compact />
            </Reveal>
          </div>
        </section>
      )}

      {/* Public Trading Desk & Learn Hub Dual Preview Band */}
      <section className="band-obsidian" style={{ padding: "clamp(4.5rem, 8vw, 7rem) 0" }}>
        <div className="shell">
          <Reveal>
            <div
              className="grid-2"
              style={{
                borderTop: "1px solid var(--obsidian-rule)",
                borderLeft: "1px solid var(--obsidian-rule)",
                gap: 0,
              }}
            >
              <div
                style={{
                  padding: "clamp(2rem, 4vw, 3rem)",
                  borderRight: "1px solid var(--obsidian-rule)",
                  borderBottom: "1px solid var(--obsidian-rule)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "2rem",
                }}
              >
                <div>
                  <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
                    06A / Markets &amp; Accountability
                  </p>
                  <h2 className="section-display" style={{ marginTop: "0.75rem" }}>
                    Trading<br />Desk.
                  </h2>
                  <p
                    style={{
                      marginTop: "1rem",
                      color: "var(--obsidian-muted)",
                      lineHeight: 1.7,
                      fontSize: "0.95rem",
                    }}
                  >
                    Market research, strategy frameworks, entries, SL, TP, real outcomes,
                    chart screenshots, and recap clips — building a verifiable public
                    trading record over time.
                  </p>
                </div>
                <Link href="/trading" className="btn-obs-primary" style={{ width: "fit-content" }}>
                  Open Trading Desk →
                </Link>
              </div>

              <div
                style={{
                  padding: "clamp(2rem, 4vw, 3rem)",
                  borderRight: "1px solid var(--obsidian-rule)",
                  borderBottom: "1px solid var(--obsidian-rule)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: "2rem",
                }}
              >
                <div>
                  <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
                    06B / Courses &amp; Build Tutorials
                  </p>
                  <h2 className="section-display" style={{ marginTop: "0.75rem" }}>
                    Learn<br />Hub.
                  </h2>
                  <p
                    style={{
                      marginTop: "1rem",
                      color: "var(--obsidian-muted)",
                      lineHeight: 1.7,
                      fontSize: "0.95rem",
                    }}
                  >
                    Full-length video walkthroughs and modular courses across Web3,
                    full-stack software, AI, and Godot — pairing code resources with
                    step-by-step progression.
                  </p>
                </div>
                <Link href="/learn" className="btn-obs-outline" style={{ width: "fit-content" }}>
                  Browse Tutorials →
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* G. Beyond the Office */}
      {vis.beyond && (
        <section className="band-light" style={{ padding: "clamp(5rem, 9vw, 8rem) 0" }}>
          <div className="shell">
            <Reveal>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                  gap: "2rem",
                  alignItems: "end",
                  marginBottom: "3.5rem",
                }}
              >
                <div>
                  <p className="inst-label" style={{ color: "var(--muted)" }}>
                    07 / Beyond the Office
                  </p>
                  <h2 className="section-display" style={{ marginTop: "0.75rem" }}>
                    Private Life<br />&amp; Pursuits.
                  </h2>
                </div>
                <p style={{ color: "var(--ink-soft)", lineHeight: 1.7, maxWidth: "460px" }}>
                  Markets, deep inquiry, game builds in Godot, visual taste, and the
                  curiosities that sit behind the ventures.
                </p>
              </div>

              <div
                className="grid-4"
                style={{
                  borderTop: "1px solid var(--rule)",
                  borderLeft: "1px solid var(--rule)",
                }}
              >
                <div className="media-plate pursuit-card" style={{ color: "var(--obsidian-ink)", background: "var(--obsidian)" }}>
                  <Image
                    src="/images/markets-horizon.jpg"
                    alt="Monochrome steel towers in mist representing capital markets"
                    fill
                    className="media-plate-img"
                    sizes="(max-width: 640px) 100vw, 25vw"
                    style={{ objectFit: "cover", opacity: 0.72 }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "linear-gradient(to top, rgba(11,11,12,0.88) 0%, rgba(11,11,12,0.18) 65%)",
                    }}
                  />
                  <span className="inst-label" style={{ position: "relative", zIndex: 1 }}>
                    I. Markets
                  </span>
                  <div style={{ position: "relative", zIndex: 1 }}>
                    <p className="font-display" style={{ fontSize: "1.65rem" }}>
                      Capital &amp; Macro
                    </p>
                    <p style={{ fontSize: "0.82rem", color: "var(--obsidian-muted)", marginTop: "0.35rem" }}>
                      Financial markets &amp; disciplined positioning.
                    </p>
                  </div>
                </div>

                <div className="pursuit-card" style={{ background: "var(--obsidian)", color: "var(--obsidian-ink)" }}>
                  <span className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
                    II. Research
                  </span>
                  <svg viewBox="0 0 240 140" fill="none" style={{ width: "100%" }} aria-hidden="true">
                    <ellipse cx="120" cy="70" rx="82" ry="26" stroke="currentColor" strokeOpacity="0.32" transform="rotate(-16 120 70)" />
                    <ellipse cx="120" cy="70" rx="82" ry="26" stroke="currentColor" strokeOpacity="0.32" transform="rotate(20 120 70)" />
                    <circle cx="120" cy="70" r="6" fill="currentColor" />
                  </svg>
                  <div>
                    <p className="font-display" style={{ fontSize: "1.65rem" }}>
                      Deep Inquiry
                    </p>
                    <p style={{ fontSize: "0.82rem", color: "var(--obsidian-muted)", marginTop: "0.35rem" }}>
                      AI, automation &amp; emerging systems.
                    </p>
                  </div>
                </div>

                <div className="media-plate pursuit-card" style={{ color: "var(--obsidian-ink)", background: "var(--obsidian)" }}>
                  <Image
                    src="/images/empire-boardroom.jpg"
                    alt="Minimalist luxury executive boardroom"
                    fill
                    className="media-plate-img"
                    sizes="(max-width: 640px) 100vw, 25vw"
                    style={{ objectFit: "cover", opacity: 0.72 }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "linear-gradient(to top, rgba(11,11,12,0.88) 0%, rgba(11,11,12,0.18) 65%)",
                    }}
                  />
                  <span className="inst-label" style={{ position: "relative", zIndex: 1 }}>
                    III. Taste
                  </span>
                  <div style={{ position: "relative", zIndex: 1 }}>
                    <p className="font-display" style={{ fontSize: "1.65rem" }}>
                      Lifestyle &amp; Design
                    </p>
                    <p style={{ fontSize: "0.82rem", color: "var(--obsidian-muted)", marginTop: "0.35rem" }}>
                      Architecture, aesthetics &amp; creative direction.
                    </p>
                  </div>
                </div>

                <Link href="/media" className="media-plate pursuit-card" style={{ color: "var(--obsidian-ink)", background: "var(--obsidian)" }}>
                  <Image
                    src="/images/archive-corridor.jpg"
                    alt="Concrete architectural gallery corridor"
                    fill
                    className="media-plate-img"
                    sizes="(max-width: 640px) 100vw, 25vw"
                    style={{ objectFit: "cover", opacity: 0.72 }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "linear-gradient(to top, rgba(11,11,12,0.85) 0%, rgba(11,11,12,0.2) 60%)",
                    }}
                  />
                  <span className="inst-label" style={{ position: "relative", zIndex: 1 }}>
                    IV. Media
                  </span>
                  <div style={{ position: "relative", zIndex: 1 }}>
                    <p className="font-display" style={{ fontSize: "1.65rem" }}>
                      Visual Record &amp; Video →
                    </p>
                    <p style={{ fontSize: "0.82rem", color: "var(--obsidian-muted)", marginTop: "0.35rem" }}>
                      Photography, playable films &amp; appearances.
                    </p>
                  </div>
                </Link>
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* G. Journal */}
      {vis.journal && (
        <section className="band-light" style={{ padding: "clamp(5rem, 9vw, 8rem) 0" }}>
          <div className="shell">
            <Reveal>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "flex-end",
                  justifyContent: "space-between",
                  gap: "1.5rem",
                  marginBottom: "3rem",
                }}
              >
                <div>
                  <p className="inst-label" style={{ color: "var(--muted)" }}>
                    08 / Publications
                  </p>
                  <h2 className="section-display" style={{ marginTop: "0.75rem" }}>
                    Journal.
                  </h2>
                </div>
                <Link href="/journal" className="btn-outline">
                  All Entries →
                </Link>
              </div>

              <div
                className="grid-3"
                style={{
                  borderTop: "1px solid var(--rule)",
                  borderLeft: "1px solid var(--rule)",
                }}
              >
                {journal.slice(0, 3).map((entry) => (
                  <Link
                    key={entry.slug}
                    href={`/journal/${entry.slug}`}
                    style={{
                      padding: "2.25rem",
                      borderRight: "1px solid var(--rule)",
                      borderBottom: "1px solid var(--rule)",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: "2.5rem",
                      background: "var(--canvas-pure)",
                    }}
                  >
                    <div>
                      <p className="inst-label" style={{ color: "var(--muted)" }}>
                        {entry.category} · {entry.readingTime}
                      </p>
                      <h3
                        className="font-display"
                        style={{
                          fontSize: "clamp(1.6rem, 2.5vw, 2.15rem)",
                          marginTop: "1.1rem",
                          lineHeight: 1.08,
                        }}
                      >
                        {entry.title}
                      </h3>
                      <p
                        style={{
                          marginTop: "0.9rem",
                          fontSize: "0.9rem",
                          color: "var(--muted)",
                          lineHeight: 1.65,
                        }}
                      >
                        {entry.excerpt}
                      </p>
                    </div>
                    <span className="inst-label">Read Entry →</span>
                  </Link>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      {/* H. Direct Desk Closing */}
      <section className="band-obsidian" style={{ padding: "clamp(5.5rem, 11vw, 9.5rem) 0" }}>
        <div className="shell">
          <Reveal>
            <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
              09 / Direct Desk
            </p>
            <h2
              className="hero-wordmark"
              style={{
                marginTop: "1.25rem",
                fontSize: "clamp(3.2rem, 11vw, 8.8rem)",
                color: "var(--obsidian-ink)",
              }}
            >
              Let&apos;s talk<br />business.
            </h2>
            <p
              style={{
                marginTop: "2rem",
                color: "var(--obsidian-muted)",
                fontSize: "1.05rem",
                maxWidth: "560px",
                lineHeight: 1.7,
              }}
            >
              For strategic partnerships, paid marketing, brand deals, venture
              collaborations, media appearances, or select builds.
            </p>
            <div style={{ marginTop: "2.75rem", display: "flex", flexWrap: "wrap", gap: "0.9rem" }}>
              <Link href="/contact" className="btn-obs-primary">
                Open Private Enquiries →
              </Link>
              <Link href="/ventures" className="btn-obs-outline">
                Explore {BRAND.ecosystem}
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
