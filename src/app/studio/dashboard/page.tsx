"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import CrestMark from "@/components/CrestMark";
import PitchCrafterClient from "@/components/PitchCrafterClient";
import StudioLiveInbox from "@/components/StudioLiveInbox";
import { encodeImageForAI } from "@/lib/image-resize";
import { getEmbedUrl, resolveMediaKind } from "@/lib/media-utils";
import {
  DEFAULT_COURSES,
  DEFAULT_ENQUIRIES,
  DEFAULT_JOURNAL,
  DEFAULT_MEDIA,
  DEFAULT_NOW,
  DEFAULT_PROJECTS,
  DEFAULT_SETTINGS,
  DEFAULT_TRADES,
  DEFAULT_VENTURES,
} from "@/lib/content-defaults";
import {
  deleteCourse,
  deleteMediaAsset,
  deleteNowEntry,
  deleteProject,
  deleteTradeLog,
  getCourses,
  getEnquiries,
  getJournalEntries,
  getMediaAssets,
  getNowEntries,
  getPitches,
  getProjects,
  getSiteSettings,
  getTradeLogs,
  getVentures,
  isSupabaseConfigured,
  supabase,
  updateEnquiryStatus,
  updateSiteSettings,
  upsertCourse,
  upsertJournalEntry,
  upsertMediaAsset,
  upsertNowEntry,
  upsertProject,
  upsertTradeLog,
  upsertVenture,
  uploadStorageFile,
} from "@/lib/supabase";
import type {
  Course,
  CourseLesson,
  Enquiry,
  GitHubRepo,
  HomepageSections,
  JournalEntry,
  MediaAsset,
  NowEntry,
  PitchRecord,
  ProjectRecord,
  SiteSettings,
  TradeLog,
  Venture,
} from "@/lib/types";

type ModuleKey =
  | "overview"
  | "ventures"
  | "projects"
  | "trading"
  | "journal"
  | "media"
  | "about"
  | "now"
  | "homepage"
  | "enquiries"
  | "settings"
  | "courses"
  | "pitches"
  | "inbox";

const PRE_TRADE_RULES = [
  "HTF bias & market structure aligned",
  "Clear invalidation / Stop Loss placed",
  "Risk capped & planned R:R ≥ 1.5",
  "Inside session window · no FOMO / revenge trade",
];

const MODULES: { key: ModuleKey; label: string; index: string }[] = [
  { key: "overview", label: "Overview", index: "01" },
  { key: "ventures", label: "Ventures", index: "02" },
  { key: "projects", label: "Projects & GitHub", index: "03" },
  { key: "trading", label: "Trading Journal", index: "04" },
  { key: "journal", label: "Journal", index: "05" },
  { key: "media", label: "Media & Video", index: "06" },
  { key: "courses", label: "Learn & Courses", index: "07" },
  { key: "about", label: "About", index: "08" },
  { key: "now", label: "Now", index: "09" },
  { key: "homepage", label: "Homepage", index: "10" },
  { key: "enquiries", label: "Enquiries", index: "11" },
  { key: "settings", label: "Settings", index: "12" },
  { key: "pitches", label: "Pitch Crafter", index: "13" },
  { key: "inbox", label: "Live Inbox", index: "14" },
];

export default function StudioDashboardPage() {
  const router = useRouter();
  const [active, setActive] = useState<ModuleKey>("overview");
  const [notice, setNotice] = useState<string>("");
  const [authReady, setAuthReady] = useState(false);

  const [ventures, setVentures] = useState<Venture[]>(DEFAULT_VENTURES);
  const [projects, setProjects] = useState<ProjectRecord[]>(DEFAULT_PROJECTS);
  const [journal, setJournal] = useState<JournalEntry[]>(DEFAULT_JOURNAL);
  const [media, setMedia] = useState<MediaAsset[]>(DEFAULT_MEDIA);
  const [nowItems, setNowItems] = useState<NowEntry[]>(DEFAULT_NOW);
  const [enquiries, setEnquiries] = useState<Enquiry[]>(DEFAULT_ENQUIRIES);
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SETTINGS);
  const [trades, setTrades] = useState<TradeLog[]>(DEFAULT_TRADES);
  const [courses, setCourses] = useState<Course[]>(DEFAULT_COURSES);
  const [pitches, setPitches] = useState<PitchRecord[]>([]);
  const [ghRepos, setGhRepos] = useState<GitHubRepo[]>([]);

  // Courses & lessons states
  const [newCTitle, setNewCTitle] = useState("");
  const [newCCat, setNewCCat] = useState("Full-Stack");
  const [newCLevel, setNewCLevel] = useState<Course["level"]>("All Levels");
  const [newCSummary, setNewCSummary] = useState("");
  const [newCCover, setNewCCover] = useState("");
  const [cCoverUploading, setCCoverUploading] = useState(false);
  const [expandedCourseSlug, setExpandedCourseSlug] = useState<string | null>(null);
  const [lModule, setLModule] = useState("Module 01 · Foundations");
  const [lTitle, setLTitle] = useState("");
  const [lDuration, setLDuration] = useState("");
  const [lVideoUrl, setLVideoUrl] = useState("");
  const [lNotes, setLNotes] = useState("");
  const [lResUrl, setLResUrl] = useState("");
  const [lResLabel, setLResLabel] = useState("");
  const [lUploading, setLUploading] = useState(false);
  const [ghLoading, setGhLoading] = useState(false);

  // Trade logger states
  const [tSymbol, setTSymbol] = useState("");
  const [tMarket, setTMarket] = useState("FX / Crypto");
  const [tDir, setTDir] = useState<"BUY" | "SELL">("BUY");
  const [tEntry, setTEntry] = useState("");
  const [tSL, setTSL] = useState("");
  const [tTP, setTTP] = useState("");
  const [tOutcome, setTOutcome] = useState<TradeLog["outcome"]>("open");
  const [tR, setTR] = useState("");
  const [tNotes, setTNotes] = useState("");
  const [tChartUrl, setTChartUrl] = useState("");
  const [tUploading, setTUploading] = useState(false);
  const [tParsing, setTParsing] = useState(false);
  const [tChecklist, setTChecklist] = useState<boolean[]>([false, false, false, false]);
  const [editingTradeId, setEditingTradeId] = useState<string | null>(null);
  const [editTradeNotes, setEditTradeNotes] = useState("");
  const [editTradeR, setEditTradeR] = useState("");

  // Quick add states
  const [newNowTitle, setNewNowTitle] = useState("");
  const [newNowCat, setNewNowCat] = useState("Focus");
  const [newNowNote, setNewNowNote] = useState("");

  const [newJTitle, setNewJTitle] = useState("");
  const [newJCat, setNewJCat] = useState("Perspective");
  const [newJExcerpt, setNewJExcerpt] = useState("");

  const [newVName, setNewVName] = useState("");
  const [newVCat, setNewVCat] = useState("Venture");
  const [newVSummary, setNewVSummary] = useState("");

  const [newMediaTitle, setNewMediaTitle] = useState("");
  const [newMediaUrl, setNewMediaUrl] = useState("");
  const [newMediaKind, setNewMediaKind] = useState<MediaAsset["kind"]>("video");
  const [newMediaCaption, setNewMediaCaption] = useState("");
  const [newMediaExternalUrl, setNewMediaExternalUrl] = useState("");
  const [mediaUploading, setMediaUploading] = useState(false);
  const [editingMediaId, setEditingMediaId] = useState<string | null>(null);
  const [editMediaTitle, setEditMediaTitle] = useState("");
  const [editMediaKind, setEditMediaKind] = useState<MediaAsset["kind"]>("video");
  const [editMediaUrl, setEditMediaUrl] = useState("");
  const [editMediaCaption, setEditMediaCaption] = useState("");
  const [editMediaExternalUrl, setEditMediaExternalUrl] = useState("");
  const [editMediaPublished, setEditMediaPublished] = useState(true);
  const [editMediaUploading, setEditMediaUploading] = useState(false);

  const [newProjTitle, setNewProjTitle] = useState("");
  const [newProjSummary, setNewProjSummary] = useState("");
  const [newProjVideoUrl, setNewProjVideoUrl] = useState("");
  const [newProjThumbUrl, setNewProjThumbUrl] = useState("");
  const [projUploading, setProjUploading] = useState(false);

  const flash = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 4000);
  };

  const loadAll = useCallback(async () => {
    const [v, p, j, m, n, e, s, t, c, pt] = await Promise.all([
      getVentures(true),
      getProjects(),
      getJournalEntries(true),
      getMediaAssets(true),
      getNowEntries(),
      getEnquiries(),
      getSiteSettings(),
      getTradeLogs(true),
      getCourses(true),
      getPitches(),
    ]);
    setVentures(v);
    setProjects(p);
    setJournal(j);
    setMedia(m);
    setNowItems(n);
    setEnquiries(e);
    setSettings(s);
    setTrades(t);
    setCourses(c);
    setPitches(pt);
  }, []);

  const handleParseChartFile = async (rawFile: File) => {
    if (!rawFile.type.startsWith("image/")) {
      flash("Choose a PNG, JPEG, or WebP chart screenshot for AI extraction.");
      return;
    }
    setTParsing(true);
    try {
      const encoded = await encodeImageForAI(rawFile);
      // Upload chart image to Supabase Storage in parallel when configured
      const uploadPromise = isSupabaseConfigured
        ? uploadStorageFile("images", rawFile).catch(() => "")
        : Promise.resolve(encoded.previewUrl);

      let token = "";
      if (supabase) {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        token = session?.access_token || "";
      }

      const [uploadedUrl, aiRes] = await Promise.all([
        uploadPromise,
        fetch("/api/studio/ai", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            mode: "trade_chart",
            hint: tSymbol.trim() || undefined,
            imageBase64: encoded.base64,
            imageMimeType: encoded.mimeType,
          }),
        }),
      ]);

      if (uploadedUrl) setTChartUrl(uploadedUrl);

      const data = (await aiRes.json()) as {
        error?: string;
        result?: {
          symbol?: string;
          market?: string;
          direction?: string;
          entryPrice?: string;
          stopLoss?: string;
          takeProfit?: string;
          rMultiple?: number | null;
          notes?: string;
        };
      };
      if (!aiRes.ok || !data.result) {
        throw new Error(data.error || "Could not read chart screenshot.");
      }
      const r = data.result;
      if (r.symbol) setTSymbol(String(r.symbol).toUpperCase());
      if (r.market) setTMarket(String(r.market));
      if (r.direction === "BUY" || r.direction === "SELL") setTDir(r.direction);
      if (r.entryPrice) setTEntry(String(r.entryPrice));
      if (r.stopLoss) setTSL(String(r.stopLoss));
      if (r.takeProfit) setTTP(String(r.takeProfit));
      if (typeof r.rMultiple === "number" && Number.isFinite(r.rMultiple)) {
        setTR(String(r.rMultiple));
      }
      if (r.notes) setTNotes(String(r.notes));
      flash("Chart extracted — double-check every price level before logging.");
    } catch (err) {
      flash(err instanceof Error ? err.message : "Chart reading failed.");
    } finally {
      setTParsing(false);
    }
  };

  useEffect(() => {
    const init = async () => {
      if (isSupabaseConfigured && supabase) {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!session) {
          router.replace("/studio");
          return;
        }
      }
      setAuthReady(true);
      await loadAll();
    };
    init();
  }, [router, loadAll]);

  const handleSignOut = async () => {
    if (supabase) await supabase.auth.signOut();
    router.push("/studio");
  };

  const handleSyncGitHub = async () => {
    setGhLoading(true);
    try {
      const res = await fetch("/api/github/repos?refresh=1");
      if (res.ok) {
        const data = (await res.json()) as { repos: GitHubRepo[] };
        setGhRepos(data.repos || []);
        flash(`Loaded ${data.repos?.length || 0} repos from GitHub.`);
      }
    } finally {
      setGhLoading(false);
    }
  };

  const handleImportRepo = async (repo: GitHubRepo) => {
    const rec: ProjectRecord = {
      slug: repo.name.toLowerCase().replace(/[^a-z0-9-]+/g, "-"),
      title: repo.name,
      oneLiner: repo.description,
      description: repo.description,
      problem: "",
      stack: [repo.language || "Code", ...repo.topics.slice(0, 4)],
      status: repo.archived ? "archived" : repo.isPaused ? "paused" : "active",
      category: repo.category,
      phases: [],
      videoUrl: "",
      githubUrl: repo.url,
      liveUrl: repo.homepage || "",
      contracts: [],
      featured: false,
      thumbnailUrl: "/images/hafnir-monolith.jpg",
    };
    try {
      await upsertProject(rec);
      await loadAll();
      flash(`Imported "${repo.name}" into Supabase Projects.`);
    } catch (err) {
      flash(err instanceof Error ? err.message : "Connect Supabase to persist imports.");
    }
  };

  if (!authReady) {
    return (
      <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p className="inst-label" style={{ color: "var(--muted)" }}>Verifying Clearance...</p>
      </div>
    );
  }

  return (
    <div className="studio-shell">
      {/* Obsidian Sidebar (Desktop) / Compact Sticky Top Bar (Mobile) */}
      <aside className="studio-aside">
        <div style={{ minWidth: 0 }}>
          <div className="studio-top-row">
            <div style={{ display: "flex", alignItems: "center", gap: "0.7rem" }}>
              <CrestMark size={24} />
              <div>
                <p style={{ fontSize: "0.76rem", fontWeight: 700, letterSpacing: "0.22em" }}>
                  MENDEZ
                </p>
                <p className="inst-label" style={{ color: "var(--obsidian-muted)", fontSize: "0.58rem" }}>
                  /studio CMS
                </p>
              </div>
            </div>

            <div className="studio-mobile-actions">
              <Link href="/" className="btn-obs-outline" style={{ padding: "0.4rem 0.65rem", fontSize: "0.6rem" }}>
                Site
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inst-label"
                style={{ background: "none", border: "1px solid var(--obsidian-rule)", color: "var(--obsidian-muted)", cursor: "pointer", padding: "0.4rem 0.65rem", fontSize: "0.6rem" }}
              >
                Exit
              </button>
            </div>
          </div>

          <nav className="studio-nav" aria-label="Studio modules">
            {MODULES.map((m) => {
              const on = active === m.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  onClick={() => setActive(m.key)}
                  className="inst-label"
                  style={{
                    textAlign: "left",
                    padding: "0.65rem 0.85rem",
                    border: 0,
                    cursor: "pointer",
                    background: on ? "var(--obsidian-ink)" : "transparent",
                    color: on ? "var(--obsidian)" : "var(--obsidian-muted)",
                    display: "flex",
                    gap: "0.65rem",
                    alignItems: "center",
                  }}
                >
                  <span>{m.index}</span>
                  <span>{m.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="studio-footer-actions">
          <Link href="/" className="btn-obs-outline" style={{ padding: "0.65rem" }}>
            ← View Live Site
          </Link>
          <button type="button" onClick={handleSignOut} className="inst-label" style={{ background: "none", border: 0, color: "var(--obsidian-muted)", cursor: "pointer", padding: "0.4rem" }}>
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="studio-main">
        {!isSupabaseConfigured && (
          <div
            style={{
              border: "1px solid var(--ink)",
              background: "var(--canvas)",
              padding: "0.9rem 1.25rem",
              marginBottom: "2rem",
              fontSize: "0.84rem",
            }}
          >
            <strong>Read-only fallback mode:</strong> Configure Supabase env vars (see{" "}
            <code>.env.example</code>) and apply <code>supabase/schema-v2.sql</code> to
            enable live database persistence.
          </div>
        )}

        {notice && (
          <div
            role="status"
            style={{
              border: "1px solid var(--ink)",
              background: "var(--obsidian)",
              color: "var(--obsidian-ink)",
              padding: "0.85rem 1.25rem",
              marginBottom: "1.75rem",
              fontSize: "0.86rem",
            }}
          >
            {notice}
          </div>
        )}

        {/* 01 OVERVIEW — Executive Command Center */}
        {active === "overview" && (() => {
          const publishedJournal = journal.filter((j) => j.status === "published").length;
          const draftJournal = journal.length - publishedJournal;
          const openEnquiries = enquiries.filter((e) => e.status === "new").length;
          const tpTrades = trades.filter((t) => t.outcome === "tp_hit").length;
          const slTrades = trades.filter((t) => t.outcome === "sl_hit").length;
          const resolvedTrades = tpTrades + slTrades;
          const winRate = resolvedTrades > 0 ? `${Math.round((tpTrades / resolvedTrades) * 100)}%` : "—";
          const netR = trades.reduce((acc, t) => acc + (t.rMultiple || 0), 0);

          return (
            <div style={{ display: "flex", flexDirection: "column", gap: "2.25rem" }}>
              <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "end", gap: "1rem" }}>
                <div>
                  <p className="inst-label" style={{ color: "var(--muted)" }}>Executive Control</p>
                  <h1 className="section-display" style={{ marginTop: "0.45rem" }}>
                    Overview.
                  </h1>
                </div>
                <span className="inst-label" style={{ color: "var(--muted)", fontSize: "0.64rem" }}>
                  {isSupabaseConfigured ? "Supabase Live" : "Local Preview Mode"}
                </span>
              </div>

              {/* 6 Key Metrics */}
              <div className="grid-3" style={{ borderTop: "1px solid var(--rule)", borderLeft: "1px solid var(--rule)" }}>
                {[
                  { label: "Holdings & Ventures", value: String(ventures.length), sub: `${ventures.filter((v) => v.status === "active").length} active` },
                  { label: "Curated Projects", value: String(projects.length), sub: ghRepos.length > 0 ? `${ghRepos.length} synced from GitHub` : "Click Sync below" },
                  { label: "Journal Entries", value: String(journal.length), sub: `${publishedJournal} published · ${draftJournal} draft` },
                  { label: "Media & Video", value: String(media.length), sub: `${media.filter((m) => m.kind === "video").length} playable videos` },
                  { label: "Trading Performance", value: winRate, sub: `${trades.length} logged · ${netR >= 0 ? "+" : ""}${netR.toFixed(1)}R net` },
                  { label: "Open Enquiries", value: String(openEnquiries), sub: `${enquiries.length} total logged`, dark: true },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    style={{
                      padding: "1.65rem",
                      borderRight: "1px solid var(--rule)",
                      borderBottom: "1px solid var(--rule)",
                      background: stat.dark ? "var(--obsidian)" : "var(--canvas)",
                      color: stat.dark ? "var(--obsidian-ink)" : "var(--ink)",
                    }}
                  >
                    <p className="inst-label" style={{ opacity: 0.65, fontSize: "0.62rem" }}>{stat.label}</p>
                    <p className="font-display" style={{ fontSize: "clamp(2.4rem, 4vw, 3.3rem)", marginTop: "0.45rem" }}>
                      {stat.value}
                    </p>
                    <p className="inst-label" style={{ opacity: 0.55, fontSize: "0.6rem", marginTop: "0.35rem" }}>
                      {stat.sub}
                    </p>
                  </div>
                ))}
              </div>

              {/* Quick Actions */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem" }}>
                <button type="button" onClick={() => setActive("trading")} className="btn-primary">+ Log Trade</button>
                <button type="button" onClick={() => setActive("journal")} className="btn-outline">+ Write Journal</button>
                <button type="button" onClick={() => setActive("courses")} className="btn-outline">+ Add Tutorial / Course</button>
                <button type="button" onClick={() => setActive("media")} className="btn-outline">+ Upload Photo / Video</button>
                <button type="button" onClick={() => { setActive("projects"); handleSyncGitHub(); }} className="btn-outline">Sync GitHub ↻</button>
                <Link href="/trading" className="btn-outline">Public /trading ↗</Link>
              </div>

              {/* Two-Column Executive Feed */}
              <div className="grid-2" style={{ gap: "1.5rem" }}>
                {/* Recent Enquiries */}
                <div style={{ border: "1px solid var(--rule)", padding: "1.5rem", background: "var(--canvas)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                    <p className="inst-label" style={{ color: "var(--muted)" }}>Recent Enquiries</p>
                    <button type="button" onClick={() => setActive("enquiries")} className="inst-label" style={{ background: "none", border: 0, cursor: "pointer", textDecoration: "underline", fontSize: "0.62rem" }}>
                      Inbox →
                    </button>
                  </div>
                  {enquiries.length === 0 ? (
                    <p style={{ fontSize: "0.88rem", color: "var(--muted)", lineHeight: 1.6 }}>
                      No incoming messages yet. Submissions from <code>/contact</code> land here automatically.
                    </p>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                      {enquiries.slice(0, 3).map((q) => (
                        <div key={q.id} style={{ borderTop: "1px solid var(--rule)", paddingTop: "0.75rem" }}>
                          <p style={{ fontWeight: 600, fontSize: "0.9rem" }}>{q.name} · {q.enquiryType}</p>
                          <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.6rem" }}>{q.email} · {q.status}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Platform Checklist & Active Now */}
                <div style={{ border: "1px solid var(--rule)", padding: "1.5rem", background: "var(--obsidian)", color: "var(--obsidian-ink)" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                    <p className="inst-label" style={{ color: "var(--obsidian-muted)" }}>Active Mandate (/now)</p>
                    <button type="button" onClick={() => setActive("now")} className="inst-label" style={{ background: "none", border: 0, cursor: "pointer", color: "var(--obsidian-ink)", textDecoration: "underline", fontSize: "0.62rem" }}>
                      Edit →
                    </button>
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.65rem" }}>
                    {nowItems.slice(0, 4).map((it, i) => (
                      <div key={it.id} style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem", borderTop: "1px solid var(--obsidian-rule)", paddingTop: "0.65rem", fontSize: "0.88rem" }}>
                        <span>{it.title}</span>
                        <span className="inst-label" style={{ color: "var(--obsidian-muted)", fontSize: "0.58rem" }}>0{i + 1}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        {/* 02 VENTURES */}
        {active === "ventures" && (
          <div>
            <p className="inst-label" style={{ color: "var(--muted)" }}>Mendez Empire</p>
            <h1 className="section-display" style={{ marginTop: "0.5rem", marginBottom: "2rem" }}>
              Ventures.
            </h1>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newVName.trim()) return;
                const slug = newVName.toLowerCase().replace(/[^a-z0-9]+/g, "-");
                try {
                  await upsertVenture({
                    slug,
                    name: newVName.trim(),
                    category: newVCat,
                    summary: newVSummary,
                    description: newVSummary,
                    status: "developing",
                    featured: false,
                    isFlagship: false,
                    published: true,
                  });
                  setNewVName("");
                  setNewVSummary("");
                  await loadAll();
                  flash("Venture saved.");
                } catch (err) {
                  flash(err instanceof Error ? err.message : "Failed to save venture.");
                }
              }}
              className="grid-3"
              style={{ gap: "1rem", marginBottom: "2rem", alignItems: "end" }}
            >
              <input value={newVName} onChange={(e) => setNewVName(e.target.value)} placeholder="Venture Name" className="studio-input" required />
              <input value={newVCat} onChange={(e) => setNewVCat(e.target.value)} placeholder="Category" className="studio-input" />
              <input value={newVSummary} onChange={(e) => setNewVSummary(e.target.value)} placeholder="Short summary" className="studio-input" />
              <button type="submit" className="btn-primary">+ Add Venture</button>
            </form>

            <div style={{ borderTop: "1px solid var(--rule)" }}>
              {ventures.map((v) => (
                <div key={v.slug} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "1rem", padding: "1.25rem 0", borderBottom: "1px solid var(--rule)" }}>
                  <div>
                    <p className="font-display" style={{ fontSize: "1.75rem" }}>{v.name}</p>
                    <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.64rem" }}>{v.category} · {v.status}</p>
                  </div>
                  <Link href={`/ventures/${v.slug}`} className="btn-outline" style={{ padding: "0.45rem 0.9rem" }}>View ↗</Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 03 PROJECTS & GITHUB IMPORT */}
        {active === "projects" && (
          <div>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "end", gap: "1rem", marginBottom: "2rem" }}>
              <div>
                <p className="inst-label" style={{ color: "var(--muted)" }}>Archive + Auto-Sync</p>
                <h1 className="section-display" style={{ marginTop: "0.5rem" }}>Projects &amp; GitHub.</h1>
              </div>
              <button type="button" onClick={handleSyncGitHub} disabled={ghLoading} className="btn-primary">
                {ghLoading ? "Fetching GitHub..." : "Sync GitHub Repos ↻"}
              </button>
            </div>

            {/* Quick Add Project with Playable Video & Thumbnail Upload */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newProjTitle.trim()) return;
                const slug = newProjTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-");
                const rec: ProjectRecord = {
                  slug,
                  title: newProjTitle.trim(),
                  oneLiner: newProjSummary.trim() || "Custom project entry.",
                  description: newProjSummary.trim() || "Added from /studio.",
                  problem: "",
                  stack: ["Product"],
                  status: "active",
                  phases: [],
                  videoUrl: newProjVideoUrl.trim(),
                  githubUrl: "",
                  liveUrl: "",
                  contracts: [],
                  featured: false,
                  thumbnailUrl: newProjThumbUrl.trim() || "/images/hafnir-monolith.jpg",
                };
                try {
                  if (isSupabaseConfigured) {
                    await upsertProject(rec);
                    await loadAll();
                    flash(`Saved project "${rec.title}".`);
                  } else {
                    setProjects((prev) => [rec, ...prev]);
                    flash(`Preview project "${rec.title}" added locally (connect Supabase to persist).`);
                  }
                  setNewProjTitle("");
                  setNewProjSummary("");
                  setNewProjVideoUrl("");
                  setNewProjThumbUrl("");
                } catch (err) {
                  flash(err instanceof Error ? err.message : "Failed to save project.");
                }
              }}
              style={{
                border: "1px solid var(--rule-strong)",
                padding: "1.5rem",
                background: "var(--canvas)",
                display: "flex",
                flexDirection: "column",
                gap: "0.9rem",
                marginBottom: "2.5rem",
                maxWidth: "740px",
              }}
            >
              <p className="inst-label" style={{ color: "var(--muted)" }}>Add Project With Playable Demo Video</p>
              <input value={newProjTitle} onChange={(e) => setNewProjTitle(e.target.value)} placeholder="Project Title" className="studio-input" required />
              <textarea value={newProjSummary} onChange={(e) => setNewProjSummary(e.target.value)} placeholder="Client-facing description: what it solves, outcome & scope" rows={2} className="studio-input" />
              <div className="grid-2" style={{ gap: "0.9rem" }}>
                <input value={newProjThumbUrl} onChange={(e) => setNewProjThumbUrl(e.target.value)} placeholder="Cover image URL (optional)" className="studio-input" />
                <input value={newProjVideoUrl} onChange={(e) => setNewProjVideoUrl(e.target.value)} placeholder="Demo video URL (MP4/WebM/YouTube)" className="studio-input" />
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
                <label className="btn-outline" style={{ padding: "0.55rem 0.95rem", cursor: "pointer" }}>
                  {projUploading ? "Uploading..." : "Upload Video ↑"}
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime"
                    style={{ display: "none" }}
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setProjUploading(true);
                      try {
                        if (isSupabaseConfigured) {
                          setNewProjVideoUrl(await uploadStorageFile("videos", f));
                          flash(`Uploaded ${f.name} to Supabase videos bucket.`);
                        } else {
                          setNewProjVideoUrl(URL.createObjectURL(f));
                          flash(`Loaded local video preview: ${f.name}.`);
                        }
                      } catch (err) {
                        flash(err instanceof Error ? err.message : "Upload failed.");
                      } finally {
                        setProjUploading(false);
                      }
                    }}
                  />
                </label>
                <button type="submit" className="btn-primary">+ Add Project</button>
              </div>
            </form>

            <div style={{ borderTop: "1px solid var(--rule)", marginBottom: "3rem" }}>
              {projects.map((p) => (
                <div key={p.slug} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "1rem", padding: "1.1rem 0", borderBottom: "1px solid var(--rule)" }}>
                  <div>
                    <p className="font-display" style={{ fontSize: "1.6rem" }}>{p.title}</p>
                    <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.64rem" }}>{p.status} · {p.stack.slice(0, 3).join(", ")}</p>
                  </div>
                  <div style={{ display: "flex", gap: "0.5rem" }}>
                    <Link href={`/projects/${p.slug}`} className="btn-outline" style={{ padding: "0.4rem 0.85rem" }}>Open</Link>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await deleteProject(p.slug);
                          await loadAll();
                          flash(`Removed ${p.title}.`);
                        } catch (err) {
                          flash(err instanceof Error ? err.message : "Failed to delete.");
                        }
                      }}
                      className="btn-outline"
                      style={{ padding: "0.4rem 0.85rem" }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {ghRepos.length > 0 && (
              <div>
                <p className="inst-label" style={{ color: "var(--muted)", marginBottom: "1rem" }}>
                  Available from GitHub ({ghRepos.length}) — One-Click Import (incl. Godot &amp; Paused)
                </p>
                <div style={{ borderTop: "1px solid var(--rule)" }}>
                  {ghRepos.map((repo) => (
                    <div key={repo.id} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "1rem", padding: "1rem 0", borderBottom: "1px solid var(--rule)" }}>
                      <div>
                        <p style={{ fontWeight: 600 }}>{repo.name}</p>
                        <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.62rem" }}>
                          {repo.category} · {repo.isPaused ? "Paused/Archived" : "Active"} · {repo.language || "Mixed"}
                        </p>
                      </div>
                      <button type="button" onClick={() => handleImportRepo(repo)} className="btn-outline" style={{ padding: "0.45rem 0.9rem" }}>
                        Import →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 04 TRADING JOURNAL — Log Buys/Sells, SL/TP, TP/SL Hit, Charts & Videos */}
        {active === "trading" && (
          <div>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "end", gap: "1rem", marginBottom: "2rem" }}>
              <div>
                <p className="inst-label" style={{ color: "var(--muted)" }}>Public Ledger (/trading)</p>
                <h1 className="section-display" style={{ marginTop: "0.5rem" }}>Trading Journal.</h1>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem" }}>
                <button
                  type="button"
                  onClick={() => {
                    setNewJCat("Markets");
                    setActive("journal");
                  }}
                  className="btn-outline"
                >
                  + Write Market Note
                </button>
                <Link href="/trading" className="btn-outline">View Public Page ↗</Link>
              </div>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!tSymbol.trim() || !tEntry.trim()) return;
                const trade: TradeLog = {
                  id: `TRD-${Date.now()}`,
                  symbol: tSymbol.trim().toUpperCase(),
                  market: tMarket.trim() || "Market",
                  direction: tDir,
                  entryPrice: tEntry.trim(),
                  stopLoss: tSL.trim(),
                  takeProfit: tTP.trim(),
                  outcome: tOutcome,
                  rMultiple: tR.trim() !== "" ? Number(tR) : undefined,
                  notes: tNotes.trim(),
                  chartUrl: tChartUrl.trim() || undefined,
                  tradeDate: new Date().toISOString().slice(0, 10),
                  published: true,
                };
                try {
                  if (isSupabaseConfigured) {
                    await upsertTradeLog(trade);
                    await loadAll();
                    flash(`Logged ${trade.direction} ${trade.symbol} to public /trading.`);
                  } else {
                    setTrades((prev) => [trade, ...prev]);
                    flash(`Preview trade logged locally: ${trade.direction} ${trade.symbol} (connect Supabase to publish live).`);
                  }
                  setTSymbol("");
                  setTEntry("");
                  setTSL("");
                  setTTP("");
                  setTR("");
                  setTNotes("");
                  setTChartUrl("");
                  setTChecklist([false, false, false, false]);
                } catch (err) {
                  flash(err instanceof Error ? err.message : "Failed to save trade.");
                }
              }}
              onPaste={(e) => {
                const items = e.clipboardData?.items;
                if (!items) return;
                for (let i = 0; i < items.length; i++) {
                  if (items[i].type.startsWith("image/")) {
                    const file = items[i].getAsFile();
                    if (file) {
                      e.preventDefault();
                      void handleParseChartFile(file);
                      return;
                    }
                  }
                }
              }}
              style={{
                border: "1px solid var(--rule-strong)",
                padding: "1.5rem",
                background: "var(--canvas)",
                display: "flex",
                flexDirection: "column",
                gap: "1rem",
                marginBottom: "2.5rem",
                maxWidth: "760px",
              }}
            >
              {/* AI Screenshot Auto-Fill Bar */}
              <div
                style={{
                  border: "1px dashed var(--rule-strong)",
                  background: "var(--bg)",
                  padding: "0.85rem 1rem",
                  display: "flex",
                  flexWrap: "wrap",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "0.75rem",
                }}
              >
                <div style={{ minWidth: 0, flex: "1 1 220px" }}>
                  <p className="inst-label" style={{ fontSize: "0.62rem", color: "var(--ink)" }}>
                    Chart Screenshot → AI Auto-Fill
                  </p>
                  <p style={{ fontSize: "0.78rem", color: "var(--muted)", marginTop: "0.15rem" }}>
                    Upload or press Ctrl+V with a TradingView screenshot to extract Entry / SL / TP. Always verify before saving.
                  </p>
                </div>
                <label className="btn-outline" style={{ padding: "0.45rem 0.9rem", cursor: "pointer" }}>
                  {tParsing ? "Reading chart..." : "Read Chart w/ AI ↑"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    style={{ display: "none" }}
                    disabled={tParsing}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleParseChartFile(f);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
              <div className="grid-3" style={{ gap: "0.9rem" }}>
                <input value={tSymbol} onChange={(e) => setTSymbol(e.target.value)} placeholder="Pair / Ticker (e.g. BTC/USDT)" className="studio-input" required />
                <input value={tMarket} onChange={(e) => setTMarket(e.target.value)} placeholder="Market (Crypto / FX / Index)" className="studio-input" />
                <select value={tDir} onChange={(e) => setTDir(e.target.value as "BUY" | "SELL")} className="studio-input">
                  <option value="BUY">BUY (Long)</option>
                  <option value="SELL">SELL (Short)</option>
                </select>
              </div>
              <div className="grid-3" style={{ gap: "0.9rem" }}>
                <input value={tEntry} onChange={(e) => setTEntry(e.target.value)} placeholder="Entry Price *" className="studio-input" required />
                <input value={tSL} onChange={(e) => setTSL(e.target.value)} placeholder="Stop Loss (SL)" className="studio-input" />
                <input value={tTP} onChange={(e) => setTTP(e.target.value)} placeholder="Take Profit (TP)" className="studio-input" />
              </div>
              <div className="grid-2" style={{ gap: "0.9rem" }}>
                <select value={tOutcome} onChange={(e) => setTOutcome(e.target.value as TradeLog["outcome"])} className="studio-input">
                  <option value="open">OPEN</option>
                  <option value="tp_hit">TP HIT</option>
                  <option value="sl_hit">SL HIT</option>
                  <option value="breakeven">BREAKEVEN</option>
                  <option value="closed">CLOSED</option>
                </select>
                <input value={tR} onChange={(e) => setTR(e.target.value)} type="number" step="0.1" placeholder="R-Multiple (e.g. 2.5 or -1)" className="studio-input" />
              </div>
              <textarea value={tNotes} onChange={(e) => setTNotes(e.target.value)} placeholder="Trade thesis, confirmation, and review notes..." rows={3} className="studio-input" />
              <input value={tChartUrl} onChange={(e) => setTChartUrl(e.target.value)} placeholder="Chart screenshot or recap video URL (optional)" className="studio-input" />

              {/* Pre-Trade Discipline Checklist */}
              <div style={{ borderTop: "1px solid var(--rule)", paddingTop: "0.85rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.55rem" }}>
                  <p className="inst-label" style={{ fontSize: "0.62rem", color: "var(--muted)" }}>
                    Pre-Trade Discipline Checklist
                  </p>
                  <span
                    className="inst-label"
                    style={{
                      fontSize: "0.62rem",
                      color: tChecklist.every(Boolean) ? "var(--ink)" : "var(--muted)",
                    }}
                  >
                    {tChecklist.filter(Boolean).length}/{PRE_TRADE_RULES.length} Checked
                  </span>
                </div>
                <div className="grid-2" style={{ gap: "0.45rem 1rem" }}>
                  {PRE_TRADE_RULES.map((rule, idx) => (
                    <label
                      key={rule}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "0.5rem",
                        fontSize: "0.8rem",
                        color: tChecklist[idx] ? "var(--ink)" : "var(--ink-soft)",
                        cursor: "pointer",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={tChecklist[idx]}
                        onChange={(e) =>
                          setTChecklist((prev) =>
                            prev.map((val, i) => (i === idx ? e.target.checked : val))
                          )
                        }
                      />
                      <span>{rule}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.8rem", alignItems: "center" }}>
                <label className="btn-outline" style={{ padding: "0.55rem 0.95rem", cursor: "pointer" }}>
                  {tUploading ? "Uploading..." : "Upload Chart / Video ↑"}
                  <input
                    type="file"
                    accept="image/*,video/mp4,video/webm,video/quicktime"
                    style={{ display: "none" }}
                    onChange={async (e) => {
                      const rawFile = e.target.files?.[0];
                      if (!rawFile) return;
                      const isVid = rawFile.type.startsWith("video/");
                      setTUploading(true);
                      try {
                        if (isSupabaseConfigured) {
                          setTChartUrl(await uploadStorageFile(isVid ? "videos" : "images", rawFile));
                          flash(isVid ? `Uploaded video ${rawFile.name}.` : `Uploaded image ${rawFile.name}.`);
                        } else {
                          setTChartUrl(URL.createObjectURL(rawFile));
                          flash(isVid ? `Loaded local video preview: ${rawFile.name}.` : `Loaded local image preview: ${rawFile.name}.`);
                        }
                      } catch (err) {
                        flash(err instanceof Error ? err.message : "Upload failed.");
                      } finally {
                        setTUploading(false);
                      }
                    }}
                  />
                </label>
                <button type="submit" className="btn-primary">+ Log Trade</button>
              </div>
            </form>

            {trades.length === 0 ? (
              <p style={{ color: "var(--muted)" }}>No trades logged yet. Use the form above to add your first BUY or SELL.</p>
            ) : (
              <div style={{ borderTop: "1px solid var(--rule)" }}>
                {trades.map((tr) => {
                  const isEditing = editingTradeId === tr.id;
                  return (
                    <div key={tr.id} style={{ padding: "1.1rem 0", borderBottom: "1px solid var(--rule)" }}>
                      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "1rem" }}>
                        <div style={{ minWidth: 0, flex: "1 1 220px" }}>
                          <p style={{ fontWeight: 600 }}>
                            {tr.direction} {tr.symbol} · Entry {tr.entryPrice}
                            {typeof tr.rMultiple === "number" ? ` · ${tr.rMultiple >= 0 ? "+" : ""}${tr.rMultiple}R` : ""}
                          </p>
                          <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.62rem" }}>
                            {tr.tradeDate} · SL {tr.stopLoss || "—"} · TP {tr.takeProfit || "—"}
                          </p>
                          {!isEditing && tr.notes && (
                            <p style={{ fontSize: "0.86rem", color: "var(--ink-soft)", marginTop: "0.45rem", lineHeight: 1.55 }}>
                              {tr.notes}
                            </p>
                          )}
                        </div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.55rem", alignItems: "center" }}>
                          <select
                            value={tr.outcome}
                            onChange={async (e) => {
                              const outcome = e.target.value as TradeLog["outcome"];
                              const updated = { ...tr, outcome };
                              try {
                                if (isSupabaseConfigured) {
                                  await upsertTradeLog(updated);
                                  await loadAll();
                                } else {
                                  setTrades((prev) => prev.map((x) => (x.id === tr.id ? updated : x)));
                                }
                                flash(`Updated ${tr.symbol} → ${outcome.toUpperCase()}`);
                              } catch (err) {
                                flash(err instanceof Error ? err.message : "Update failed.");
                              }
                            }}
                            className="studio-input"
                            style={{ width: "135px", padding: "0.45rem 0.65rem" }}
                          >
                            <option value="open">OPEN</option>
                            <option value="tp_hit">TP HIT</option>
                            <option value="sl_hit">SL HIT</option>
                            <option value="breakeven">BREAKEVEN</option>
                            <option value="closed">CLOSED</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              if (isEditing) {
                                setEditingTradeId(null);
                              } else {
                                setEditingTradeId(tr.id);
                                setEditTradeNotes(tr.notes || "");
                                setEditTradeR(tr.rMultiple !== undefined ? String(tr.rMultiple) : "");
                              }
                            }}
                            className="btn-outline"
                            style={{ padding: "0.45rem 0.85rem" }}
                          >
                            {isEditing ? "Cancel" : "Edit Notes"}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                if (isSupabaseConfigured) {
                                  await deleteTradeLog(tr.id);
                                  await loadAll();
                                } else {
                                  setTrades((prev) => prev.filter((x) => x.id !== tr.id));
                                }
                                flash(`Removed ${tr.symbol}.`);
                              } catch (err) {
                                flash(err instanceof Error ? err.message : "Delete failed.");
                              }
                            }}
                            className="btn-outline"
                            style={{ padding: "0.45rem 0.85rem" }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      {isEditing && (
                        <div style={{ marginTop: "0.9rem", display: "flex", flexDirection: "column", gap: "0.7rem", maxWidth: "700px" }}>
                          <textarea
                            value={editTradeNotes}
                            onChange={(e) => setEditTradeNotes(e.target.value)}
                            placeholder="Update trade thesis, confirmation, or post-trade review notes..."
                            rows={3}
                            className="studio-input"
                          />
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.7rem", alignItems: "center" }}>
                            <input
                              value={editTradeR}
                              onChange={(e) => setEditTradeR(e.target.value)}
                              type="number"
                              step="0.1"
                              placeholder="R-Multiple (e.g. 2.5 or -1)"
                              className="studio-input"
                              style={{ width: "220px" }}
                            />
                            <button
                              type="button"
                              onClick={async () => {
                                const updated: TradeLog = {
                                  ...tr,
                                  notes: editTradeNotes.trim(),
                                  rMultiple: editTradeR.trim() !== "" ? Number(editTradeR) : undefined,
                                };
                                try {
                                  if (isSupabaseConfigured) {
                                    await upsertTradeLog(updated);
                                    await loadAll();
                                    flash(`Saved notes & R-multiple for ${tr.symbol} to Supabase.`);
                                  } else {
                                    setTrades((prev) => prev.map((x) => (x.id === tr.id ? updated : x)));
                                    flash(`Saved notes for ${tr.symbol} locally (connect Supabase to persist).`);
                                  }
                                  setEditingTradeId(null);
                                } catch (err) {
                                  flash(err instanceof Error ? err.message : "Failed to save trade notes.");
                                }
                              }}
                              className="btn-primary"
                            >
                              Save Notes
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 05 JOURNAL */}
        {active === "journal" && (
          <div>
            <p className="inst-label" style={{ color: "var(--muted)" }}>Publications</p>
            <h1 className="section-display" style={{ marginTop: "0.5rem", marginBottom: "2rem" }}>Journal.</h1>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newJTitle.trim()) return;
                const slug = newJTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-");
                try {
                  await upsertJournalEntry({
                    slug,
                    title: newJTitle.trim(),
                    excerpt: newJExcerpt,
                    content: newJExcerpt,
                    category: newJCat,
                    tags: [newJCat],
                    readingTime: "3 min",
                    status: "draft",
                    publishedAt: new Date().toISOString().slice(0, 10),
                  });
                  setNewJTitle("");
                  setNewJExcerpt("");
                  await loadAll();
                  flash("Draft saved.");
                } catch (err) {
                  flash(err instanceof Error ? err.message : "Failed to save article.");
                }
              }}
              style={{ display: "grid", gap: "1rem", maxWidth: "620px", marginBottom: "2.5rem" }}
            >
              <input value={newJTitle} onChange={(e) => setNewJTitle(e.target.value)} placeholder="Article title" className="studio-input" required />
              <input value={newJCat} onChange={(e) => setNewJCat(e.target.value)} placeholder="Category (Markets, Holdings, Tech, Perspective)" className="studio-input" />
              <textarea value={newJExcerpt} onChange={(e) => setNewJExcerpt(e.target.value)} placeholder="Excerpt / body draft" rows={3} className="studio-input" />
              <button type="submit" className="btn-primary" style={{ width: "fit-content" }}>+ Save Draft</button>
            </form>

            <div style={{ borderTop: "1px solid var(--rule)" }}>
              {journal.map((j) => (
                <div key={j.slug} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "1rem", padding: "1.1rem 0", borderBottom: "1px solid var(--rule)" }}>
                  <div>
                    <p className="font-display" style={{ fontSize: "1.55rem" }}>{j.title}</p>
                    <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.64rem" }}>{j.category} · {j.status}</p>
                  </div>
                  <div style={{ display: "flex", gap: "0.55rem", flexWrap: "wrap" }}>
                    <button
                      type="button"
                      onClick={async () => {
                        const nextStatus: JournalEntry["status"] = j.status === "published" ? "draft" : "published";
                        const updated: JournalEntry = {
                          ...j,
                          status: nextStatus,
                          publishedAt: j.publishedAt || new Date().toISOString().slice(0, 10),
                        };
                        try {
                          if (isSupabaseConfigured) {
                            await upsertJournalEntry(updated);
                            await loadAll();
                            flash(`${j.title} → ${nextStatus.toUpperCase()}.`);
                          } else {
                            setJournal((prev) => prev.map((x) => (x.slug === j.slug ? updated : x)));
                            flash(`Updated "${j.title}" to ${nextStatus} locally.`);
                          }
                        } catch (err) {
                          flash(err instanceof Error ? err.message : "Status update failed.");
                        }
                      }}
                      className={j.status === "published" ? "btn-outline" : "btn-primary"}
                      style={{ padding: "0.4rem 0.85rem" }}
                    >
                      {j.status === "published" ? "Move to Draft" : "Publish"}
                    </button>
                    <Link href={`/journal/${j.slug}`} className="btn-outline" style={{ padding: "0.4rem 0.85rem" }}>Preview</Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 05 MEDIA — Native Image & Playable Video Uploader */}
        {active === "media" && (
          <div>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "end", gap: "1rem", marginBottom: "1rem" }}>
              <div>
                <p className="inst-label" style={{ color: "var(--muted)" }}>Visual Record &amp; Live Motion Videos</p>
                <h1 className="section-display" style={{ marginTop: "0.5rem" }}>Media.</h1>
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem" }}>
                <Link href="/motion" className="btn-outline">View /motion ↗</Link>
                <Link href="/media" className="btn-outline">View /media ↗</Link>
              </div>
            </div>
            <p style={{ color: "var(--ink-soft)", maxWidth: "640px", marginBottom: "2rem", fontSize: "0.92rem" }}>
              Upload a motion video file (<strong>MP4 / WebM / MOV</strong>), or paste a direct
              video / YouTube / Vimeo / Cloudflare Stream / Loom URL. Every video plays <strong>live</strong> on <code>/motion</code>, <code>/media</code>, and automatically in the homepage Motion Reel band.
            </p>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newMediaTitle.trim() || !newMediaUrl.trim()) return;
                const asset: MediaAsset = {
                  id: `media-${Date.now()}`,
                  title: newMediaTitle.trim(),
                  url: newMediaUrl.trim(),
                  kind: newMediaKind,
                  caption: newMediaCaption.trim(),
                  externalUrl: newMediaExternalUrl.trim() || undefined,
                  featured: false,
                  published: true,
                };
                try {
                  if (isSupabaseConfigured) {
                    await upsertMediaAsset(asset);
                    await loadAll();
                    flash(`Published "${asset.title}" live to /motion & /media.`);
                  } else {
                    setMedia((prev) => [asset, ...prev]);
                    flash(`Preview added locally: "${asset.title}" (connect Supabase to persist).`);
                  }
                  setNewMediaTitle("");
                  setNewMediaUrl("");
                  setNewMediaCaption("");
                  setNewMediaExternalUrl("");
                } catch (err) {
                  flash(err instanceof Error ? err.message : "Failed to save media.");
                }
              }}
              style={{
                border: "1px solid var(--rule-strong)",
                padding: "1.5rem",
                background: "var(--canvas)",
                display: "flex",
                flexDirection: "column",
                gap: "1rem",
                marginBottom: "2.5rem",
                maxWidth: "720px",
              }}
            >
              <div className="grid-2" style={{ gap: "1rem" }}>
                <input
                  value={newMediaTitle}
                  onChange={(e) => setNewMediaTitle(e.target.value)}
                  placeholder="Title (e.g. HAFNIR Product Reel)"
                  className="studio-input"
                  required
                />
                <select
                  value={newMediaKind}
                  onChange={(e) => setNewMediaKind(e.target.value as MediaAsset["kind"])}
                  className="studio-input"
                >
                  <option value="video">Playable Video (MP4 / WebM / Embed)</option>
                  <option value="photography">Photography</option>
                  <option value="appearance">Appearance</option>
                  <option value="interview">Interview</option>
                  <option value="publication">Publication</option>
                </select>
              </div>

              <input
                value={newMediaUrl}
                onChange={(e) => setNewMediaUrl(e.target.value)}
                placeholder="Paste image/video URL (MP4, WebM, YouTube, Vimeo) or upload below"
                className="studio-input"
                required
              />

              <input
                value={newMediaCaption}
                onChange={(e) => setNewMediaCaption(e.target.value)}
                placeholder="Short caption / context for clients (optional)"
                className="studio-input"
              />

              <input
                value={newMediaExternalUrl}
                onChange={(e) => setNewMediaExternalUrl(e.target.value)}
                placeholder="External link / X post / live project URL (optional)"
                className="studio-input"
              />

              <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "1rem" }}>
                <label className="btn-outline" style={{ padding: "0.6rem 1rem", cursor: "pointer" }}>
                  {mediaUploading ? "Uploading..." : "Upload File (Image / Video) ↑"}
                  <input
                    type="file"
                    accept="image/*,video/mp4,video/webm,video/quicktime"
                    style={{ display: "none" }}
                    disabled={mediaUploading}
                    onChange={async (e) => {
                      const rawFile = e.target.files?.[0];
                      if (!rawFile) return;
                      const isVid = rawFile.type.startsWith("video/");
                      setNewMediaKind(isVid ? "video" : "photography");
                      if (!newMediaTitle) {
                        setNewMediaTitle(rawFile.name.replace(/\.[^.]+$/, ""));
                      }
                      setMediaUploading(true);
                      try {
                        if (isSupabaseConfigured) {
                          const url = await uploadStorageFile(isVid ? "videos" : "images", rawFile);
                          setNewMediaUrl(url);
                          flash(isVid ? `Uploaded video ${rawFile.name} to Supabase Storage.` : `Uploaded image ${rawFile.name} to Supabase Storage.`);
                        } else {
                          const localUrl = URL.createObjectURL(rawFile);
                          setNewMediaUrl(localUrl);
                          flash(isVid ? `Loaded local playable preview for ${rawFile.name}.` : `Loaded local image preview for ${rawFile.name}.`);
                        }
                      } catch (err) {
                        flash(err instanceof Error ? err.message : "Upload failed.");
                      } finally {
                        setMediaUploading(false);
                      }
                    }}
                  />
                </label>
                <button type="submit" className="btn-primary">
                  + Publish Media
                </button>
              </div>

              {newMediaUrl && resolveMediaKind(newMediaUrl, newMediaKind) === "embed" && getEmbedUrl(newMediaUrl) && (
                <div style={{ border: "1px solid var(--ink)", background: "#000", marginTop: "0.5rem", aspectRatio: "16 / 9" }}>
                  <iframe
                    src={getEmbedUrl(newMediaUrl) || undefined}
                    title="Embed preview"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    style={{ width: "100%", height: "100%", border: 0, display: "block" }}
                  />
                </div>
              )}

              {newMediaUrl && resolveMediaKind(newMediaUrl, newMediaKind) === "video" && (
                <div style={{ border: "1px solid var(--ink)", background: "#000", marginTop: "0.5rem" }}>
                  <video src={newMediaUrl} controls autoPlay muted loop playsInline preload="auto" style={{ width: "100%", maxHeight: "260px", display: "block" }} />
                </div>
              )}
            </form>

            <div className="grid-3" style={{ gap: "1.25rem" }}>
              {media.map((item) => {
                const resolved = resolveMediaKind(item.url, item.kind);
                const embed = resolved === "embed" ? getEmbedUrl(item.url) : null;
                const isEditing = editingMediaId === item.id;
                return (
                  <div
                    key={item.id}
                    style={{
                      border: isEditing ? "1px solid var(--ink)" : "1px solid var(--rule)",
                      overflow: "hidden",
                      background: "var(--canvas)",
                      display: "flex",
                      flexDirection: "column",
                      gridColumn: isEditing ? "1 / -1" : undefined,
                    }}
                  >
                    {!isEditing && (
                      <div style={{ aspectRatio: "16 / 10", background: "var(--obsidian)" }}>
                        {resolved === "embed" && embed ? (
                          <iframe src={embed} title={item.title} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen style={{ width: "100%", height: "100%", border: 0, display: "block" }} />
                        ) : resolved === "video" ? (
                          <video src={item.url} controls muted loop playsInline preload="metadata" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                        ) : (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img src={item.url} alt={item.title} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
                        )}
                      </div>
                    )}

                    {isEditing ? (
                      <form
                        onSubmit={async (e) => {
                          e.preventDefault();
                          if (!editMediaTitle.trim() || !editMediaUrl.trim()) return;
                          const updated: MediaAsset = {
                            ...item,
                            title: editMediaTitle.trim(),
                            kind: editMediaKind,
                            url: editMediaUrl.trim(),
                            caption: editMediaCaption.trim(),
                            externalUrl: editMediaExternalUrl.trim() || undefined,
                            featured: false,
                            published: editMediaPublished,
                          };
                          try {
                            if (isSupabaseConfigured) {
                              await upsertMediaAsset(updated);
                              await loadAll();
                              flash(`Saved updates to "${updated.title}".`);
                            } else {
                              setMedia((prev) => prev.map((x) => (x.id === item.id ? updated : x)));
                              flash(`Updated "${updated.title}" locally.`);
                            }
                            setEditingMediaId(null);
                          } catch (err) {
                            flash(err instanceof Error ? err.message : "Failed to update media.");
                          }
                        }}
                        style={{ padding: "1.25rem", display: "flex", flexDirection: "column", gap: "0.85rem" }}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.75rem" }}>
                          <p className="inst-label" style={{ fontSize: "0.62rem", color: "var(--muted)" }}>
                            Editing Media Item
                          </p>
                          <button
                            type="button"
                            onClick={() => setEditingMediaId(null)}
                            className="btn-outline"
                            style={{ padding: "0.3rem 0.65rem", fontSize: "0.6rem" }}
                          >
                            Cancel
                          </button>
                        </div>

                        <div className="grid-2" style={{ gap: "0.85rem" }}>
                          <input
                            value={editMediaTitle}
                            onChange={(e) => setEditMediaTitle(e.target.value)}
                            placeholder="Title"
                            className="studio-input"
                            required
                          />
                          <select
                            value={editMediaKind}
                            onChange={(e) => setEditMediaKind(e.target.value as MediaAsset["kind"])}
                            className="studio-input"
                          >
                            <option value="video">Playable Video (MP4 / WebM / Embed)</option>
                            <option value="photography">Photography</option>
                            <option value="appearance">Appearance</option>
                            <option value="interview">Interview</option>
                            <option value="publication">Publication</option>
                          </select>
                        </div>

                        <input
                          value={editMediaUrl}
                          onChange={(e) => setEditMediaUrl(e.target.value)}
                          placeholder="Media URL"
                          className="studio-input"
                          required
                        />

                        <input
                          value={editMediaCaption}
                          onChange={(e) => setEditMediaCaption(e.target.value)}
                          placeholder="Caption / context (optional)"
                          className="studio-input"
                        />

                        <input
                          value={editMediaExternalUrl}
                          onChange={(e) => setEditMediaExternalUrl(e.target.value)}
                          placeholder="External link / X post / live project URL (optional)"
                          className="studio-input"
                        />

                        <label style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem", fontSize: "0.84rem", cursor: "pointer", width: "fit-content" }}>
                          <input
                            type="checkbox"
                            checked={editMediaPublished}
                            onChange={(e) => setEditMediaPublished(e.target.checked)}
                          />
                          <span>Published (visible on /motion, /media &amp; homepage)</span>
                        </label>

                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.65rem", alignItems: "center" }}>
                          <label className="btn-outline" style={{ padding: "0.48rem 0.85rem", cursor: "pointer", fontSize: "0.62rem" }}>
                            {editMediaUploading ? "Uploading..." : "Replace File ↑"}
                            <input
                              type="file"
                              accept="image/*,video/mp4,video/webm,video/quicktime"
                              style={{ display: "none" }}
                              disabled={editMediaUploading}
                              onChange={async (e) => {
                                const rawFile = e.target.files?.[0];
                                if (!rawFile) return;
                                const isVid = rawFile.type.startsWith("video/");
                                setEditMediaKind(isVid ? "video" : "photography");
                                setEditMediaUploading(true);
                                try {
                                  if (isSupabaseConfigured) {
                                    const url = await uploadStorageFile(isVid ? "videos" : "images", rawFile);
                                    setEditMediaUrl(url);
                                    flash(`Uploaded replacement file ${rawFile.name}. Click Save Changes to apply.`);
                                  } else {
                                    setEditMediaUrl(URL.createObjectURL(rawFile));
                                    flash(`Loaded replacement preview: ${rawFile.name}.`);
                                  }
                                } catch (err) {
                                  flash(err instanceof Error ? err.message : "Upload failed.");
                                } finally {
                                  setEditMediaUploading(false);
                                }
                              }}
                            />
                          </label>
                          <button type="submit" className="btn-primary" style={{ padding: "0.5rem 1rem" }}>
                            Save Changes
                          </button>
                        </div>
                      </form>
                    ) : (
                      <div style={{ padding: "1rem", display: "flex", flexDirection: "column", gap: "0.65rem", flex: 1 }}>
                        <div>
                          <p style={{ fontWeight: 600 }}>{item.title}</p>
                          <p className="inst-label" style={{ color: "var(--muted)", marginTop: "0.25rem", fontSize: "0.62rem" }}>
                            {resolved !== "image" ? "Motion / Playable Video" : item.kind}
                            {!item.published ? " · HIDDEN" : ""}
                          </p>
                          {item.caption && (
                            <p style={{ fontSize: "0.82rem", color: "var(--ink-soft)", marginTop: "0.35rem", lineHeight: 1.45 }}>
                              {item.caption}
                            </p>
                          )}
                        </div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem", marginTop: "auto" }}>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingMediaId(item.id);
                              setEditMediaTitle(item.title);
                              setEditMediaKind(item.kind);
                              setEditMediaUrl(item.url);
                              setEditMediaCaption(item.caption || "");
                              setEditMediaExternalUrl(item.externalUrl || "");
                              setEditMediaPublished(item.published !== false);
                            }}
                            className="btn-primary"
                            style={{ padding: "0.35rem 0.7rem", fontSize: "0.6rem" }}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                if (isSupabaseConfigured) {
                                  await deleteMediaAsset(item.id);
                                  await loadAll();
                                } else {
                                  setMedia((prev) => prev.filter((x) => x.id !== item.id));
                                }
                                flash(`Deleted "${item.title}".`);
                              } catch (err) {
                                flash(err instanceof Error ? err.message : "Delete failed.");
                              }
                            }}
                            className="btn-outline"
                            style={{ padding: "0.35rem 0.65rem", fontSize: "0.6rem" }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 06 ABOUT */}
        {active === "about" && (
          <div style={{ maxWidth: "680px" }}>
            <p className="inst-label" style={{ color: "var(--muted)" }}>Principal Bio</p>
            <h1 className="section-display" style={{ marginTop: "0.5rem", marginBottom: "2rem" }}>About.</h1>
            <textarea
              rows={10}
              value={settings.aboutText}
              onChange={(e) => setSettings({ ...settings, aboutText: e.target.value })}
              className="studio-input"
            />
            <button
              type="button"
              className="btn-primary"
              style={{ marginTop: "1.25rem" }}
              onClick={async () => {
                try {
                  await updateSiteSettings({ about_text: settings.aboutText });
                  flash("About biography saved.");
                } catch (err) {
                  flash(err instanceof Error ? err.message : "Failed to save bio.");
                }
              }}
            >
              Save Biography
            </button>
          </div>
        )}

        {/* 07 NOW */}
        {active === "now" && (
          <div>
            <p className="inst-label" style={{ color: "var(--muted)" }}>Active Mandate</p>
            <h1 className="section-display" style={{ marginTop: "0.5rem", marginBottom: "2rem" }}>Now.</h1>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newNowTitle.trim()) return;
                try {
                  await upsertNowEntry({
                    id: `now-${Date.now()}`,
                    category: newNowCat,
                    title: newNowTitle.trim(),
                    note: newNowNote,
                    priority: nowItems.length + 1,
                    active: true,
                  });
                  setNewNowTitle("");
                  setNewNowNote("");
                  await loadAll();
                  flash("Now entry added.");
                } catch (err) {
                  flash(err instanceof Error ? err.message : "Failed to add Now entry.");
                }
              }}
              className="grid-3"
              style={{ gap: "1rem", marginBottom: "2rem" }}
            >
              <input value={newNowCat} onChange={(e) => setNewNowCat(e.target.value)} placeholder="Category" className="studio-input" />
              <input value={newNowTitle} onChange={(e) => setNewNowTitle(e.target.value)} placeholder="Current focus title" className="studio-input" required />
              <input value={newNowNote} onChange={(e) => setNewNowNote(e.target.value)} placeholder="Short note" className="studio-input" />
              <button type="submit" className="btn-primary">+ Add Focus</button>
            </form>

            <div style={{ borderTop: "1px solid var(--rule)" }}>
              {nowItems.map((it) => (
                <div key={it.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "1rem", padding: "1rem 0", borderBottom: "1px solid var(--rule)" }}>
                  <div>
                    <p style={{ fontWeight: 600 }}>{it.title}</p>
                    <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.62rem" }}>{it.category} · {it.note}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await deleteNowEntry(it.id);
                        await loadAll();
                        flash("Entry removed.");
                      } catch (err) {
                        flash(err instanceof Error ? err.message : "Failed to delete.");
                      }
                    }}
                    className="btn-outline"
                    style={{ padding: "0.4rem 0.85rem" }}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 08 HOMEPAGE */}
        {active === "homepage" && (
          <div style={{ maxWidth: "560px" }}>
            <p className="inst-label" style={{ color: "var(--muted)" }}>Section Visibility</p>
            <h1 className="section-display" style={{ marginTop: "0.5rem", marginBottom: "2rem" }}>Homepage.</h1>
            <div style={{ borderTop: "1px solid var(--rule)" }}>
              {(Object.keys(settings.homepageSections) as (keyof HomepageSections)[]).map((key) => {
                const on = settings.homepageSections[key];
                return (
                  <div key={key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "1.1rem 0", borderBottom: "1px solid var(--rule)" }}>
                    <span className="inst-label">{key}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setSettings({
                          ...settings,
                          homepageSections: { ...settings.homepageSections, [key]: !on },
                        })
                      }
                      className={on ? "btn-primary" : "btn-outline"}
                      style={{ padding: "0.45rem 0.9rem" }}
                    >
                      {on ? "Visible" : "Hidden"}
                    </button>
                  </div>
                );
              })}
            </div>
            <button
              type="button"
              className="btn-primary"
              style={{ marginTop: "1.5rem" }}
              onClick={async () => {
                try {
                  await updateSiteSettings({ homepage_sections: settings.homepageSections });
                  flash("Homepage section configuration saved.");
                } catch (err) {
                  flash(err instanceof Error ? err.message : "Failed to save homepage config.");
                }
              }}
            >
              Save Homepage Config
            </button>
          </div>
        )}

        {/* 09 ENQUIRIES */}
        {active === "enquiries" && (
          <div>
            <p className="inst-label" style={{ color: "var(--muted)" }}>Private Office Inbox</p>
            <h1 className="section-display" style={{ marginTop: "0.5rem", marginBottom: "2rem" }}>Enquiries.</h1>
            {enquiries.length === 0 ? (
              <p style={{ color: "var(--muted)" }}>No enquiries logged yet. Submissions from <code>/contact</code> appear here.</p>
            ) : (
              <div style={{ borderTop: "1px solid var(--rule)" }}>
                {enquiries.map((q) => (
                  <div key={q.id} style={{ padding: "1.25rem 0", borderBottom: "1px solid var(--rule)", display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "1rem" }}>
                    <div style={{ maxWidth: "600px" }}>
                      <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.64rem" }}>{q.enquiryType} · {q.email}</p>
                      <p style={{ fontWeight: 600, marginTop: "0.3rem" }}>{q.name} {q.organization ? `(${q.organization})` : ""}</p>
                      <p style={{ fontSize: "0.9rem", color: "var(--ink-soft)", marginTop: "0.4rem" }}>{q.message}</p>
                    </div>
                    <select
                      value={q.status}
                      onChange={async (e) => {
                        const status = e.target.value as Enquiry["status"];
                        try {
                          await updateEnquiryStatus(q.id, status);
                          await loadAll();
                          flash(`Marked as ${status}.`);
                        } catch (err) {
                          flash(err instanceof Error ? err.message : "Update failed.");
                        }
                      }}
                      className="studio-input"
                      style={{ width: "140px", height: "42px" }}
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* 07 LEARN & COURSES — Modular Courses, Video Uploads, Next/Prev Playlists */}
        {active === "courses" && (
          <div>
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "end", gap: "1rem", marginBottom: "2rem" }}>
              <div>
                <p className="inst-label" style={{ color: "var(--muted)" }}>Funnel: X Teaser → Full Tutorial (/learn)</p>
                <h1 className="section-display" style={{ marginTop: "0.5rem" }}>Learn &amp; Courses.</h1>
              </div>
              <Link href="/learn" className="btn-outline">View Public /learn ↗</Link>
            </div>

            {/* Create Course Form */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newCTitle.trim()) return;
                const slug = newCTitle
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-|-$/g, "");
                const course: Course = {
                  slug,
                  title: newCTitle.trim(),
                  category: newCCat.trim() || "Full-Stack",
                  level: newCLevel,
                  summary: newCSummary.trim() || "Step-by-step build tutorial and modular walkthrough.",
                  coverUrl: newCCover.trim() || undefined,
                  lessons: [],
                  featured: false,
                  published: true,
                  createdAt: new Date().toISOString(),
                };
                try {
                  if (isSupabaseConfigured) {
                    await upsertCourse(course);
                    await loadAll();
                    flash(`Created course "${course.title}". Add modules & videos below.`);
                  } else {
                    setCourses((prev) => [course, ...prev]);
                    flash(`Created preview course "${course.title}" locally (connect Supabase to persist).`);
                  }
                  setExpandedCourseSlug(course.slug);
                  setNewCTitle("");
                  setNewCSummary("");
                  setNewCCover("");
                } catch (err) {
                  flash(err instanceof Error ? err.message : "Failed to save course.");
                }
              }}
              style={{
                border: "1px solid var(--rule-strong)",
                padding: "1.5rem",
                background: "var(--canvas)",
                display: "flex",
                flexDirection: "column",
                gap: "0.95rem",
                marginBottom: "2.5rem",
                maxWidth: "760px",
              }}
            >
              <p className="inst-label" style={{ color: "var(--muted)" }}>Create New Course or Build Tutorial</p>
              <input value={newCTitle} onChange={(e) => setNewCTitle(e.target.value)} placeholder="Course / Tutorial Title (e.g. Building HAFNIR From Scratch)" className="studio-input" required />
              <div className="grid-2" style={{ gap: "0.9rem" }}>
                <input value={newCCat} onChange={(e) => setNewCCat(e.target.value)} placeholder="Category (Web3, Full-Stack, AI, Godot, Markets)" className="studio-input" />
                <select value={newCLevel} onChange={(e) => setNewCLevel(e.target.value as Course["level"])} className="studio-input">
                  <option value="All Levels">All Levels</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                </select>
              </div>
              <textarea value={newCSummary} onChange={(e) => setNewCSummary(e.target.value)} placeholder="What viewers will learn — shown on /learn and inside the X share card preview..." rows={2} className="studio-input" />
              <input value={newCCover} onChange={(e) => setNewCCover(e.target.value)} placeholder="Cover thumbnail URL (optional, 16:9 recommended)" className="studio-input" />
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", alignItems: "center" }}>
                <label className="btn-outline" style={{ padding: "0.55rem 0.95rem", cursor: "pointer" }}>
                  {cCoverUploading ? "Uploading..." : "Upload Cover ↑"}
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      setCCoverUploading(true);
                      try {
                        if (isSupabaseConfigured) {
                          setNewCCover(await uploadStorageFile("images", f));
                          flash(`Uploaded cover ${f.name}.`);
                        } else {
                          setNewCCover(URL.createObjectURL(f));
                          flash(`Loaded local cover preview: ${f.name}.`);
                        }
                      } catch (err) {
                        flash(err instanceof Error ? err.message : "Upload failed.");
                      } finally {
                        setCCoverUploading(false);
                      }
                    }}
                  />
                </label>
                <button type="submit" className="btn-primary">+ Create Course</button>
              </div>
            </form>

            {/* Course List & Module / Lesson Builder */}
            {courses.length === 0 ? (
              <p style={{ color: "var(--muted)" }}>
                No courses created yet. Create your first tutorial above, then attach modules, video uploads, or YouTube/Cloudflare Stream links.
              </p>
            ) : (
              <div style={{ borderTop: "1px solid var(--rule)" }}>
                {courses.map((course) => {
                  const isOpen = expandedCourseSlug === course.slug;
                  const shareUrl = `${typeof window !== "undefined" ? window.location.origin : "https://mendezbuilds.vercel.app"}/learn/${course.slug}`;

                  const saveLessons = async (nextLessons: CourseLesson[], msg: string) => {
                    const updated: Course = { ...course, lessons: nextLessons };
                    try {
                      if (isSupabaseConfigured) {
                        await upsertCourse(updated);
                        await loadAll();
                        flash(msg);
                      } else {
                        setCourses((prev) => prev.map((c) => (c.slug === course.slug ? updated : c)));
                        flash(`${msg} (local preview — connect Supabase to persist)`);
                      }
                    } catch (err) {
                      flash(err instanceof Error ? err.message : "Failed to save lessons.");
                    }
                  };

                  return (
                    <div key={course.slug} style={{ padding: "1.35rem 0", borderBottom: "1px solid var(--rule)" }}>
                      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "1rem" }}>
                        <div>
                          <p className="font-display" style={{ fontSize: "1.65rem" }}>{course.title}</p>
                          <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.62rem" }}>
                            {course.category} · {course.level} · {course.lessons.length}{" "}
                            {course.lessons.length === 1 ? "Lesson" : "Lessons"} ·{" "}
                            {course.published ? "PUBLISHED" : "DRAFT"}
                          </p>
                        </div>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
                          <button
                            type="button"
                            onClick={() => setExpandedCourseSlug(isOpen ? null : course.slug)}
                            className={isOpen ? "btn-primary" : "btn-outline"}
                            style={{ padding: "0.45rem 0.85rem" }}
                          >
                            {isOpen ? "Close Modules" : "Manage Modules & Videos"}
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(shareUrl);
                                flash(`Copied X share link: ${shareUrl}`);
                              } catch {
                                flash(shareUrl);
                              }
                            }}
                            className="btn-outline"
                            style={{ padding: "0.45rem 0.85rem" }}
                          >
                            Copy X Link
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              const updated = { ...course, published: !course.published };
                              try {
                                if (isSupabaseConfigured) {
                                  await upsertCourse(updated);
                                  await loadAll();
                                } else {
                                  setCourses((prev) => prev.map((c) => (c.slug === course.slug ? updated : c)));
                                }
                                flash(`${course.title} → ${updated.published ? "PUBLISHED" : "DRAFT"}.`);
                              } catch (err) {
                                flash(err instanceof Error ? err.message : "Update failed.");
                              }
                            }}
                            className="btn-outline"
                            style={{ padding: "0.45rem 0.85rem" }}
                          >
                            {course.published ? "Unpublish" : "Publish"}
                          </button>
                          <Link href={`/learn/${course.slug}`} className="btn-outline" style={{ padding: "0.45rem 0.85rem" }}>
                            Watch ↗
                          </Link>
                          <button
                            type="button"
                            onClick={async () => {
                              try {
                                if (isSupabaseConfigured) {
                                  await deleteCourse(course.slug);
                                  await loadAll();
                                } else {
                                  setCourses((prev) => prev.filter((c) => c.slug !== course.slug));
                                }
                                flash(`Deleted ${course.title}.`);
                              } catch (err) {
                                flash(err instanceof Error ? err.message : "Delete failed.");
                              }
                            }}
                            className="btn-outline"
                            style={{ padding: "0.45rem 0.85rem" }}
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      {isOpen && (
                        <div style={{ marginTop: "1.25rem", padding: "1.25rem", border: "1px solid var(--rule-strong)", background: "var(--canvas)", display: "flex", flexDirection: "column", gap: "1.25rem" }}>
                          <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.62rem" }}>
                            Add Lesson / Module Video
                          </p>
                          <div className="grid-3" style={{ gap: "0.8rem" }}>
                            <input value={lModule} onChange={(e) => setLModule(e.target.value)} placeholder="Module Name (e.g. Module 01 · Setup)" className="studio-input" />
                            <input value={lTitle} onChange={(e) => setLTitle(e.target.value)} placeholder="Lesson Title *" className="studio-input" />
                            <input value={lDuration} onChange={(e) => setLDuration(e.target.value)} placeholder="Duration (e.g. 14:20)" className="studio-input" />
                          </div>
                          <input value={lVideoUrl} onChange={(e) => setLVideoUrl(e.target.value)} placeholder="Video URL (YouTube, Vimeo, Cloudflare Stream, Loom, or MP4)" className="studio-input" />
                          <div className="grid-2" style={{ gap: "0.8rem" }}>
                            <input value={lResUrl} onChange={(e) => setLResUrl(e.target.value)} placeholder="Resource / GitHub URL (optional)" className="studio-input" />
                            <input value={lResLabel} onChange={(e) => setLResLabel(e.target.value)} placeholder="Button Label (e.g. View Source Code)" className="studio-input" />
                          </div>
                          <textarea value={lNotes} onChange={(e) => setLNotes(e.target.value)} placeholder="Written lesson notes, timestamps, or key takeaways..." rows={2} className="studio-input" />
                          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.7rem", alignItems: "center" }}>
                            <label className="btn-outline" style={{ padding: "0.5rem 0.9rem", cursor: "pointer" }}>
                              {lUploading ? "Uploading..." : "Upload Video File ↑"}
                              <input
                                type="file"
                                accept="video/mp4,video/webm,video/quicktime"
                                style={{ display: "none" }}
                                onChange={async (e) => {
                                  const f = e.target.files?.[0];
                                  if (!f) return;
                                  setLUploading(true);
                                  try {
                                    if (isSupabaseConfigured) {
                                      setLVideoUrl(await uploadStorageFile("videos", f));
                                      flash(`Uploaded video ${f.name}.`);
                                    } else {
                                      setLVideoUrl(URL.createObjectURL(f));
                                      flash(`Loaded local video preview: ${f.name}.`);
                                    }
                                  } catch (err) {
                                    flash(err instanceof Error ? err.message : "Upload failed.");
                                  } finally {
                                    setLUploading(false);
                                  }
                                }}
                              />
                            </label>
                            <button
                              type="button"
                              className="btn-primary"
                              onClick={async () => {
                                if (!lTitle.trim() || !lVideoUrl.trim()) {
                                  flash("Enter both a Lesson Title and a Video URL (or upload a video).");
                                  return;
                                }
                                const lesson: CourseLesson = {
                                  id: `lsn-${Date.now()}`,
                                  module: lModule.trim() || "Module 01 · Core",
                                  title: lTitle.trim(),
                                  duration: lDuration.trim() || undefined,
                                  videoUrl: lVideoUrl.trim(),
                                  notes: lNotes.trim() || undefined,
                                  resourceUrl: lResUrl.trim() || undefined,
                                  resourceLabel: lResLabel.trim() || undefined,
                                };
                                await saveLessons([...course.lessons, lesson], `Added "${lesson.title}" to ${course.title}.`);
                                setLTitle("");
                                setLDuration("");
                                setLVideoUrl("");
                                setLNotes("");
                                setLResUrl("");
                                setLResLabel("");
                              }}
                            >
                              + Add Lesson to Module
                            </button>
                          </div>

                          {/* Ordered Lessons List */}
                          {course.lessons.length > 0 && (
                            <div style={{ borderTop: "1px solid var(--rule)", paddingTop: "0.9rem" }}>
                              {course.lessons.map((lsn, idx) => (
                                <div key={lsn.id} style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "0.75rem", padding: "0.7rem 0", borderBottom: "1px solid var(--rule)" }}>
                                  <div>
                                    <p style={{ fontWeight: 600, fontSize: "0.92rem" }}>
                                      {String(idx + 1).padStart(2, "0")}. {lsn.title}
                                      {lsn.duration ? ` (${lsn.duration})` : ""}
                                    </p>
                                    <p className="inst-label" style={{ color: "var(--muted)", fontSize: "0.58rem" }}>
                                      {lsn.module}
                                    </p>
                                  </div>
                                  <div style={{ display: "flex", gap: "0.4rem" }}>
                                    <button
                                      type="button"
                                      disabled={idx === 0}
                                      onClick={() => {
                                        const arr = [...course.lessons];
                                        [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                                        saveLessons(arr, "Reordered lessons.");
                                      }}
                                      className="btn-outline"
                                      style={{ padding: "0.3rem 0.6rem", fontSize: "0.62rem" }}
                                    >
                                      ↑
                                    </button>
                                    <button
                                      type="button"
                                      disabled={idx === course.lessons.length - 1}
                                      onClick={() => {
                                        const arr = [...course.lessons];
                                        [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
                                        saveLessons(arr, "Reordered lessons.");
                                      }}
                                      className="btn-outline"
                                      style={{ padding: "0.3rem 0.6rem", fontSize: "0.62rem" }}
                                    >
                                      ↓
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        saveLessons(
                                          course.lessons.filter((x) => x.id !== lsn.id),
                                          `Removed "${lsn.title}".`
                                        )
                                      }
                                      className="btn-outline"
                                      style={{ padding: "0.3rem 0.6rem", fontSize: "0.62rem" }}
                                    >
                                      Remove
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 10 SETTINGS */}
        {active === "settings" && (
          <div style={{ maxWidth: "620px", display: "flex", flexDirection: "column", gap: "1.25rem" }}>
            <p className="inst-label" style={{ color: "var(--muted)" }}>Global Configuration</p>
            <h1 className="section-display" style={{ marginBottom: "0.75rem" }}>Settings.</h1>
            <input value={settings.heroHeadline} onChange={(e) => setSettings({ ...settings, heroHeadline: e.target.value })} placeholder="Hero Wordmark" className="studio-input" />
            <input value={settings.siteTagline} onChange={(e) => setSettings({ ...settings, siteTagline: e.target.value })} placeholder="Tagline" className="studio-input" />
            <input value={settings.socials.githubUrl} onChange={(e) => setSettings({ ...settings, socials: { ...settings.socials, githubUrl: e.target.value } })} placeholder="GitHub URL" className="studio-input" />
            <input value={settings.socials.twitterUrl} onChange={(e) => setSettings({ ...settings, socials: { ...settings.socials, twitterUrl: e.target.value } })} placeholder="X / Twitter URL" className="studio-input" />
            <input value={settings.socials.telegramUrl} onChange={(e) => setSettings({ ...settings, socials: { ...settings.socials, telegramUrl: e.target.value } })} placeholder="Telegram URL" className="studio-input" />
            <input value={settings.socials.linkedinUrl} onChange={(e) => setSettings({ ...settings, socials: { ...settings.socials, linkedinUrl: e.target.value } })} placeholder="LinkedIn URL" className="studio-input" />
            <button
              type="button"
              className="btn-primary"
              style={{ width: "fit-content" }}
              onClick={async () => {
                try {
                  await updateSiteSettings({
                    hero_headline: settings.heroHeadline,
                    site_tagline: settings.siteTagline,
                    github_url: settings.socials.githubUrl,
                    twitter_url: settings.socials.twitterUrl,
                    telegram_url: settings.socials.telegramUrl,
                    linkedin_url: settings.socials.linkedinUrl,
                  });
                  flash("Settings saved.");
                } catch (err) {
                  flash(err instanceof Error ? err.message : "Failed to save settings.");
                }
              }}
            >
              Save Settings
            </button>
          </div>
        )}
        {/* 13 PITCH CRAFTER (Private AI Outreach Tool) */}
        {active === "pitches" && (
          <PitchCrafterClient
            pitches={pitches}
            setPitches={setPitches}
            ventures={ventures}
            projects={projects}
            flash={flash}
          />
        )}

        {/* 14 LIVE INBOX (Real-Time 2-Way Client Chat) */}
        {active === "inbox" && <StudioLiveInbox flash={flash} />}
      </div>
    </div>
  );
}
