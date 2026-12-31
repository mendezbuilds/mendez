"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import CrestMark from "./CrestMark";
import { BRAND, FUTURE_DOMAIN } from "@/lib/site";
import type { SocialLinks } from "@/lib/types";

export default function Footer({ socials }: { socials?: SocialLinks }) {
  const pathname = usePathname();
  if (pathname.startsWith("/studio")) return null;

  const year = new Date().getFullYear();

  return (
    <footer
      style={{
        background: "var(--canvas)",
        color: "var(--ink)",
        borderTop: "1px solid var(--rule)",
        padding: "4rem 0 2.5rem",
      }}
    >
      <div className="shell">
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: "2rem",
            paddingBottom: "3rem",
            borderBottom: "1px solid var(--rule)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "1.1rem" }}>
            <CrestMark size={38} />
            <div>
              <p className="font-display" style={{ fontSize: "clamp(2.4rem, 5vw, 3.8rem)" }}>
                {BRAND.name}
              </p>
              <p className="inst-label" style={{ color: "var(--muted)", marginTop: "0.25rem" }}>
                {BRAND.ecosystem} Holding Group
              </p>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "1.5rem 2rem",
              color: "var(--ink-soft)",
            }}
            className="inst-label"
          >
            <Link href="/about">Principal</Link>
            <Link href="/ventures">Holdings</Link>
            <Link href="/work">Archive</Link>
            <Link href="/trading">Trading</Link>
            <Link href="/journal">Journal</Link>
            <Link href="/learn">Learn</Link>
            <Link href="/now">Now</Link>
            <Link href="/media">Media</Link>
            <Link href="/motion">Motion</Link>
            <Link href="/services">Services</Link>
            <Link href="/contact">Enquiries</Link>
          </div>
        </div>

        <div
          style={{
            paddingTop: "1.5rem",
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "1rem",
            color: "var(--muted)",
          }}
          className="inst-label"
        >
          <span>
            © {year} {BRAND.name} · {BRAND.handle} · {FUTURE_DOMAIN}
          </span>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem", alignItems: "center" }}>
            <a href={`mailto:${BRAND.email}`} style={{ textTransform: "none", letterSpacing: "0.04em" }}>
              {BRAND.email}
            </a>
            <a href={`mailto:${BRAND.generalEmail}`} style={{ textTransform: "none", letterSpacing: "0.04em" }}>
              {BRAND.generalEmail}
            </a>
            {socials?.githubUrl && (
              <a href={socials.githubUrl} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            )}
            {socials?.twitterUrl && (
              <a href={socials.twitterUrl} target="_blank" rel="noopener noreferrer">
                X
              </a>
            )}
            {socials?.telegramUrl && (
              <a href={socials.telegramUrl} target="_blank" rel="noopener noreferrer">
                Telegram
              </a>
            )}
            <Link href="/studio" style={{ color: "var(--ink)" }}>
              Studio
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
