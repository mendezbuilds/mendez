import Link from "next/link";

export default function SentinelTakeover({
  code,
  title,
  message,
  onRetry,
}: {
  code: string;
  title: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <section
      style={{
        background: "var(--obsidian)",
        color: "var(--obsidian-ink)",
        minHeight: "78vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "5rem 1.5rem",
        textAlign: "center",
      }}
    >
      <div style={{ maxWidth: "560px", width: "100%" }}>
        <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
          {code}
        </p>

        <div style={{ display: "flex", justifyContent: "center", margin: "2.25rem 0" }}>
          <svg width="82" height="110" viewBox="0 0 60 82" fill="none" aria-hidden="true">
            <ellipse cx="30" cy="79" rx="15" ry="3" fill="rgba(255,255,255,0.14)" />
            <rect x="21" y="54" width="8" height="22" rx="1" fill="#f6f5f2" />
            <rect x="21" y="74" width="11" height="4" rx="1" fill="#f6f5f2" />
            <rect x="31" y="54" width="8" height="22" rx="1" fill="#d4d3ce" />
            <rect x="31" y="74" width="11" height="4" rx="1" fill="#f6f5f2" />
            <path d="M16 30 L44 30 L46 58 L14 58 Z" fill="#f6f5f2" stroke="#0b0b0c" strokeWidth="1" />
            <path d="M25 30 L30 43 L35 30 Z" fill="#0b0b0c" />
            <rect x="12" y="31" width="6" height="21" rx="1" fill="#f6f5f2" stroke="#0b0b0c" strokeWidth="0.7" />
            <rect x="42" y="31" width="6" height="21" rx="1" fill="#f6f5f2" stroke="#0b0b0c" strokeWidth="0.7" />
            <rect x="21" y="10" width="18" height="19" rx="4" fill="#0b0b0c" stroke="#f6f5f2" strokeWidth="1.3" />
            <rect x="20" y="9" width="20" height="5" rx="1.5" fill="#f6f5f2" />
            <rect x="23" y="16" width="16" height="5" rx="1" fill="#f6f5f2" />
          </svg>
        </div>

        <h1 className="section-display" style={{ color: "var(--obsidian-ink)" }}>
          {title}
        </h1>
        <p
          style={{
            marginTop: "1.25rem",
            color: "var(--obsidian-muted)",
            fontSize: "1rem",
            lineHeight: 1.65,
          }}
        >
          {message}
        </p>

        <div
          style={{
            marginTop: "2.5rem",
            display: "flex",
            flexWrap: "wrap",
            gap: "0.9rem",
            justifyContent: "center",
          }}
        >
          {onRetry && (
            <button type="button" onClick={onRetry} className="btn-obs-primary">
              Retry Sector
            </button>
          )}
          <Link href="/" className={onRetry ? "btn-obs-outline" : "btn-obs-primary"}>
            Return to Main Hall
          </Link>
          <Link href="/contact" className="btn-obs-outline">
            Private Enquiries
          </Link>
        </div>
      </div>
    </section>
  );
}
