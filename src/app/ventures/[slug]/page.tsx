import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { BRAND } from "@/lib/site";
import { getVentureBySlug } from "@/lib/supabase";

export const revalidate = 60;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const venture = await getVentureBySlug(slug);
  if (!venture) return { title: "Venture Not Found" };
  return {
    title: `${venture.name} — ${BRAND.ecosystem}`,
    description: venture.summary,
  };
}

export default async function VentureDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const venture = await getVentureBySlug(slug);
  if (!venture) notFound();

  return (
    <div>
      <div
        className="band-light"
        style={{ padding: "1.25rem 0" }}
      >
        <div
          className="shell inst-label"
          style={{
            display: "flex",
            justifyContent: "space-between",
            color: "var(--muted)",
          }}
        >
          <Link href="/ventures">← All Holdings</Link>
          <span>{BRAND.ecosystem} · Venture Dossier</span>
        </div>
      </div>

      <section className="band-obsidian" style={{ padding: "clamp(4.5rem, 9vw, 7.5rem) 0" }}>
        <div className="shell">
          <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
            {venture.category} · {venture.status}
          </p>
          <h1 className="page-display" style={{ marginTop: "1rem", color: "var(--obsidian-ink)" }}>
            {venture.name}
          </h1>
          <p
            style={{
              marginTop: "1.5rem",
              maxWidth: "680px",
              fontSize: "1.12rem",
              color: "var(--obsidian-muted)",
              lineHeight: 1.65,
            }}
          >
            {venture.summary}
          </p>
        </div>
      </section>

      <section className="band-pure" style={{ padding: "4.5rem 0 6rem" }}>
        <div
          className="shell"
          style={{
            display: "grid",
            gridTemplateColumns: "minmax(0, 1.7fr) minmax(0, 1fr)",
            gap: "3.5rem",
            alignItems: "start",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
            <div
              style={{
                position: "relative",
                aspectRatio: "16 / 9",
                border: "1px solid var(--ink)",
                overflow: "hidden",
              }}
            >
              <Image
                src={venture.coverUrl || "/images/hafnir-monolith.jpg"}
                alt={venture.name}
                fill
                sizes="(max-width: 960px) 100vw, 60vw"
                style={{ objectFit: "cover" }}
              />
            </div>

            <div>
              <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.9rem" }}>
                Overview &amp; Mandate
              </p>
              <p style={{ fontSize: "1.02rem", lineHeight: 1.8, color: "var(--ink-soft)", whiteSpace: "pre-wrap" }}>
                {venture.description}
              </p>
            </div>
          </div>

          <aside style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
            <div style={{ borderTop: "1px solid var(--rule)", paddingTop: "1.25rem" }}>
              <p className="inst-label" style={{ color: "var(--muted)" }}>Parent Ecosystem</p>
              <p style={{ fontSize: "1.15rem", fontWeight: 600, marginTop: "0.4rem" }}>
                {BRAND.ecosystem}
              </p>
            </div>
            <div style={{ borderTop: "1px solid var(--rule)", paddingTop: "1.25rem" }}>
              <p className="inst-label" style={{ color: "var(--muted)" }}>Status</p>
              <p className="inst-label" style={{ marginTop: "0.4rem" }}>{venture.status}</p>
            </div>
            {venture.externalUrl && (
              <a
                href={venture.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline"
              >
                Visit Official Site ↗
              </a>
            )}
            <Link href="/contact" className="btn-primary">
              Enquire About {venture.name} →
            </Link>
          </aside>
        </div>
      </section>
    </div>
  );
}
