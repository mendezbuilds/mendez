"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import CrestMark from "@/components/CrestMark";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

export default function StudioLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const check = async () => {
      if (isSupabaseConfigured && supabase) {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session) router.replace("/studio/dashboard");
      }
    };
    check();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!isSupabaseConfigured || !supabase) {
      setError(
        "Supabase credentials are not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to your environment to sign in."
      );
      return;
    }
    setLoading(true);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (authError) throw authError;
      router.push("/studio/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
      }}
    >
      <section
        className="band-obsidian"
        style={{
          padding: "clamp(3.5rem, 6vw, 5.5rem)",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: "2.5rem",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "0.9rem" }}>
          <CrestMark size={32} />
          <div>
            <p style={{ fontSize: "0.8rem", fontWeight: 700, letterSpacing: "0.24em" }}>
              MENDEZ
            </p>
            <p className="inst-label" style={{ color: "var(--obsidian-muted)", fontSize: "0.62rem" }}>
              Private Studio Vault
            </p>
          </div>
        </div>

        <div>
          <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>
            Restricted Clearance
          </p>
          <h1 className="page-display" style={{ marginTop: "0.8rem", color: "var(--obsidian-ink)" }}>
            Studio.
          </h1>
          <p
            style={{
              marginTop: "1.25rem",
              color: "var(--obsidian-muted)",
              maxWidth: "420px",
              lineHeight: 1.7,
            }}
          >
            Manage Mendez Empire holdings, projects, GitHub imports (including Godot &amp;
            paused repos), journal entries, media, live Now mandate, and enquiries.
          </p>
        </div>

        <Link
          href="/"
          className="inst-label"
          style={{ color: "var(--obsidian-muted)", textDecoration: "underline", textUnderlineOffset: "4px" }}
        >
          ← Return to Public Site
        </Link>
      </section>

      <section
        className="band-pure"
        style={{
          padding: "clamp(3.5rem, 6vw, 5.5rem)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ width: "100%", maxWidth: "420px" }}>
          <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "0.75rem" }}>
            Supabase Auth Required
          </p>
          <h2 className="section-display" style={{ fontSize: "2.6rem", marginBottom: "2rem" }}>
            Sign in.
          </h2>

          {!isSupabaseConfigured && (
            <div
              style={{
                border: "1px solid var(--ink)",
                background: "var(--canvas)",
                padding: "1rem 1.25rem",
                marginBottom: "1.75rem",
                fontSize: "0.84rem",
                lineHeight: 1.6,
              }}
            >
              <strong>Preview Notice:</strong> Supabase environment variables are not set
              in this local environment, so live authentication is disabled (no hardcoded
              password backdoors).
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
            <div>
              <label htmlFor="s-email" className="inst-label" style={{ color: "var(--muted)" }}>
                Email Address
              </label>
              <input
                id="s-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="office-input"
                placeholder="you@domain.com"
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="s-password" className="inst-label" style={{ color: "var(--muted)" }}>
                Password
              </label>
              <input
                id="s-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="office-input"
                placeholder="••••••••"
                disabled={loading}
              />
            </div>

            {error && (
              <div
                role="alert"
                style={{
                  border: "1px solid var(--ink)",
                  background: "var(--obsidian)",
                  color: "var(--obsidian-ink)",
                  padding: "0.9rem 1rem",
                  fontSize: "0.84rem",
                }}
              >
                {error}
              </div>
            )}

            <button type="submit" disabled={loading} className="btn-primary" style={{ width: "100%" }}>
              {loading ? "Verifying..." : "Enter /studio →"}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
