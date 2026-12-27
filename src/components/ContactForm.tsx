"use client";

import { useState } from "react";

const ENQUIRY_TYPES = [
  "Business Enquiry",
  "Paid Marketing / Brand Deal",
  "Strategic Partnership",
  "Collaboration",
  "Project Enquiry",
  "Press & Media",
  "General",
];

export default function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [enquiryType, setEnquiryType] = useState(ENQUIRY_TYPES[0]);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // honeypot
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          organization,
          enquiryType,
          message,
          website,
        }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setFeedback({ kind: "error", text: data.error || "Unable to send enquiry." });
      } else {
        setFeedback({
          kind: "success",
          text: data.message || "Enquiry received by the Private Office.",
        });
        setName("");
        setEmail("");
        setOrganization("");
        setMessage("");
      }
    } catch {
      setFeedback({
        kind: "error",
        text: "Network error. Please retry or reach out directly via socials.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
      {/* Invisible honeypot */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", width: "1px", height: "1px" }}
      />

      <div className="grid-2" style={{ gap: "2rem" }}>
        <div>
          <label htmlFor="c-name" className="inst-label" style={{ color: "var(--muted)" }}>
            Full Name *
          </label>
          <input
            id="c-name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="office-input"
            disabled={loading}
          />
        </div>
        <div>
          <label htmlFor="c-email" className="inst-label" style={{ color: "var(--muted)" }}>
            Email Address *
          </label>
          <input
            id="c-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            className="office-input"
            disabled={loading}
          />
        </div>
      </div>

      <div className="grid-2" style={{ gap: "2rem" }}>
        <div>
          <label htmlFor="c-org" className="inst-label" style={{ color: "var(--muted)" }}>
            Company / Brand
          </label>
          <input
            id="c-org"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="Organization or handle"
            className="office-input"
            disabled={loading}
          />
        </div>
        <div>
          <label htmlFor="c-type" className="inst-label" style={{ color: "var(--muted)" }}>
            Enquiry Type
          </label>
          <select
            id="c-type"
            value={enquiryType}
            onChange={(e) => setEnquiryType(e.target.value)}
            className="office-input"
            disabled={loading}
            style={{ cursor: "pointer" }}
          >
            {ENQUIRY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="c-message" className="inst-label" style={{ color: "var(--muted)" }}>
          Nature of Enquiry *
        </label>
        <textarea
          id="c-message"
          required
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Share context, objectives, and expected timelines..."
          className="office-input"
          style={{ resize: "vertical" }}
          disabled={loading}
        />
      </div>

      {feedback && (
        <div
          role="status"
          style={{
            border: "1px solid var(--ink)",
            background: feedback.kind === "success" ? "var(--canvas)" : "var(--obsidian)",
            color: feedback.kind === "success" ? "var(--ink)" : "var(--obsidian-ink)",
            padding: "1rem 1.25rem",
            fontSize: "0.9rem",
          }}
        >
          {feedback.text}
        </div>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1.25rem" }}>
        <button type="submit" disabled={loading} className="btn-primary">
          {loading ? "Transmitting..." : "Submit Enquiry →"}
        </button>
        <span className="inst-label" style={{ color: "var(--muted)", fontSize: "0.64rem" }}>
          Reply within 24 hours · Spam protected
        </span>
      </div>
    </form>
  );
}
