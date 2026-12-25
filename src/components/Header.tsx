"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import CrestMark from "./CrestMark";
import { BRAND, FULL_INDEX_NAV, PRIMARY_NAV } from "@/lib/site";
import type { SocialLinks } from "@/lib/types";

export default function Header({ socials }: { socials?: SocialLinks }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [lagosTime, setLagosTime] = useState("WAT");

  // Hide public header inside /studio CMS
  const isStudio = pathname.startsWith("/studio");

  useEffect(() => {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-GB", {
          timeZone: BRAND.timezone,
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
        setLagosTime(`LAGOS · ${formatted} WAT`);
      } catch {
        setLagosTime("LAGOS · WAT");
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  if (isStudio) return null;

  const openTerminal = () => {
    window.dispatchEvent(new CustomEvent("mendez:terminal-toggle"));
  };

  return (
    <>
      <header className="site-header">
        <div className="shell header-inner">
          <Link
            href="/"
            onClick={() => setMenuOpen(false)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.85rem",
              flexShrink: 0,
            }}
            aria-label="Mendez Home"
          >
            <CrestMark size={30} className="crest-alive" />
            <span style={{ lineHeight: 1 }}>
              <span
                style={{
                  display: "block",
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  letterSpacing: "0.26em",
                  textTransform: "uppercase",
                }}
              >
                {BRAND.name}
              </span>
              <span
                className="inst-label"
                style={{
                  display: "block",
                  fontSize: "0.62rem",
                  color: "var(--muted)",
                  marginTop: "0.2rem",
                }}
              >
                {BRAND.officeLabel}
              </span>
            </span>
          </Link>

          <nav className="header-nav" aria-label="Primary navigation">
            {PRIMARY_NAV.map((item) => {
              const active =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inst-label header-link"
                  data-active={active ? "true" : "false"}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", flexShrink: 0 }}>
            <button
              type="button"
              onClick={openTerminal}
              className="btn-outline desktop-action"
              style={{ padding: "0.6rem 0.9rem" }}
              title="Open Command Terminal (Ctrl+K or `)"
            >
              &gt;_ Cmd
            </button>
            <Link
              href="/contact"
              className="btn-primary desktop-action"
              style={{ padding: "0.6rem 1.1rem" }}
            >
              Enquiries
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="btn-outline"
              style={{ padding: "0.55rem 0.95rem" }}
              aria-label="Open full navigation index"
            >
              Index
            </button>
          </div>
        </div>
      </header>

      {/* Full-Screen Obsidian Index Overlay */}
      {menuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation Index"
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 80,
            background: "var(--obsidian)",
            color: "var(--obsidian-ink)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "2rem clamp(1.25rem, 4vw, 4rem)",
            overflowY: "auto",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderBottom: "1px solid var(--obsidian-rule)",
              paddingBottom: "1.25rem",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
              <span className="inst-label">{BRAND.name}</span>
              <span style={{ color: "var(--obsidian-muted)" }}>/</span>
              <span className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
                {lagosTime}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMenuOpen(false)}
              className="btn-obs-primary"
              style={{ padding: "0.55rem 1.1rem" }}
            >
              Close
            </button>
          </div>

          <div
            style={{
              width: "100%",
              maxWidth: "1260px",
              margin: "auto",
              padding: "2.5rem 0",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "3rem",
              alignItems: "end",
            }}
          >
            <div style={{ gridColumn: "span 1" }}>
              {FULL_INDEX_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  style={{
                    display: "flex",
                    alignItems: "baseline",
                    justifyContent: "space-between",
                    padding: "0.75rem 0",
                    borderBottom: "1px solid var(--obsidian-rule)",
                    transition: "padding-left 220ms var(--ease-exec)",
                  }}
                >
                  <span
                    className="font-display"
                    style={{ fontSize: "clamp(2.2rem, 5vw, 4.2rem)" }}
                  >
                    {item.label}
                  </span>
                  <span className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
                    {item.index}
                  </span>
                </Link>
              ))}
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
              <div
                style={{
                  borderTop: "1px solid var(--obsidian-rule)",
                  paddingTop: "1.25rem",
                }}
              >
                <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
                  Holding Ecosystem
                </p>
                <p
                  style={{
                    fontSize: "1.1rem",
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    marginTop: "0.5rem",
                  }}
                >
                  {BRAND.ecosystem}
                </p>
                <p
                  style={{
                    fontSize: "0.85rem",
                    color: "var(--obsidian-muted)",
                    marginTop: "0.5rem",
                  }}
                >
                  HAFNIR · Empire Talent Global · MZ CLUB · Future Initiatives
                </p>
              </div>

              {socials && (
                <div
                  style={{
                    borderTop: "1px solid var(--obsidian-rule)",
                    paddingTop: "1.25rem",
                    display: "flex",
                    flexWrap: "wrap",
                    gap: "1rem",
                  }}
                >
                  {socials.twitterUrl && (
                    <a
                      href={socials.twitterUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inst-label"
                      style={{ color: "var(--obsidian-ink)" }}
                    >
                      X / Twitter ↗
                    </a>
                  )}
                  {socials.githubUrl && (
                    <a
                      href={socials.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inst-label"
                      style={{ color: "var(--obsidian-ink)" }}
                    >
                      GitHub ↗
                    </a>
                  )}
                  {socials.telegramUrl && (
                    <a
                      href={socials.telegramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inst-label"
                      style={{ color: "var(--obsidian-ink)" }}
                    >
                      Telegram ↗
                    </a>
                  )}
                  {socials.linkedinUrl && (
                    <a
                      href={socials.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inst-label"
                      style={{ color: "var(--obsidian-ink)" }}
                    >
                      LinkedIn ↗
                    </a>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  openTerminal();
                }}
                className="inst-label"
                style={{
                  background: "none",
                  border: 0,
                  textAlign: "left",
                  cursor: "pointer",
                  color: "var(--obsidian-ink)",
                  textDecoration: "underline",
                  textUnderlineOffset: "4px",
                }}
              >
                Open Command Terminal (&gt;_ Cmd) →
              </button>
            </div>
          </div>

          <div
            style={{
              borderTop: "1px solid var(--obsidian-rule)",
              paddingTop: "1.25rem",
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              gap: "0.75rem",
              color: "var(--obsidian-muted)",
            }}
            className="inst-label"
          >
            <span>{BRAND.name} — Personal Brand Platform</span>
            <span>{BRAND.location}</span>
          </div>
        </div>
      )}
    </>
  );
}
