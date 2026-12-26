import type { Metadata } from "next";
import ContactForm from "@/components/ContactForm";
import OpenChatButton from "@/components/OpenChatButton";
import { BRAND } from "@/lib/site";
import { getSocialLinks } from "@/lib/supabase";

export const metadata: Metadata = {
  title: "Private Enquiries",
  description:
    "Reach Mendez for business enquiries, paid marketing, partnerships, collaborations, press, or project work.",
};

export const revalidate = 60;

export default async function ContactPage() {
  const socials = await getSocialLinks();

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
        minHeight: "78vh",
      }}
    >
      <section
        className="band-obsidian"
        style={{
          padding: "clamp(4rem, 7vw, 6.5rem) var(--pad-x)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: "3rem",
        }}
      >
        <div>
          <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
            07 / {BRAND.officeLabel}
          </p>
          <h1 className="page-display" style={{ marginTop: "1rem", color: "var(--obsidian-ink)" }}>
            Direct<br />Enquiries.
          </h1>
          <p
            style={{
              marginTop: "1.5rem",
              maxWidth: "460px",
              color: "var(--obsidian-muted)",
              lineHeight: 1.75,
            }}
          >
            Business enquiries, paid marketing opportunities, strategic brand
            partnerships, collaborations, press, and select builds.
          </p>
          <div style={{ marginTop: "2rem" }}>
            <OpenChatButton
              label="Open Live Chat →"
              prefill="Hey Mendez — reaching out about a project."
              className="btn-obs-primary"
            />
          </div>
        </div>

        <div
          style={{
            borderTop: "1px solid var(--obsidian-rule)",
            paddingTop: "1.5rem",
            display: "flex",
            flexDirection: "column",
            gap: "0.75rem",
          }}
          className="inst-label"
        >
          <span style={{ color: "var(--obsidian-muted)" }}>Direct Channels</span>
          <a href={`mailto:${BRAND.email}`} style={{ textTransform: "none", letterSpacing: "0.04em" }}>
            {BRAND.email} ↗
          </a>
          <a href={`mailto:${BRAND.generalEmail}`} style={{ textTransform: "none", letterSpacing: "0.04em" }}>
            {BRAND.generalEmail} ↗
          </a>
          {socials.twitterUrl && (
            <a href={socials.twitterUrl} target="_blank" rel="noopener noreferrer">
              X / {BRAND.handle} ↗
            </a>
          )}
          {socials.telegramUrl && (
            <a href={socials.telegramUrl} target="_blank" rel="noopener noreferrer">
              Telegram ↗
            </a>
          )}
          {socials.githubUrl && (
            <a href={socials.githubUrl} target="_blank" rel="noopener noreferrer">
              GitHub ↗
            </a>
          )}
          {socials.linkedinUrl && (
            <a href={socials.linkedinUrl} target="_blank" rel="noopener noreferrer">
              LinkedIn ↗
            </a>
          )}
        </div>
      </section>

      <section
        className="band-pure"
        style={{
          padding: "clamp(4rem, 7vw, 6.5rem) var(--pad-x)",
          display: "flex",
          alignItems: "center",
        }}
      >
        <div style={{ width: "100%", maxWidth: "620px" }}>
          <ContactForm />
        </div>
      </section>
    </div>
  );
}
