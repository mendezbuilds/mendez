import { createClient } from "@supabase/supabase-js";
import {
  DEFAULT_COURSES,
  DEFAULT_ENQUIRIES,
  DEFAULT_JOURNAL,
  DEFAULT_MEDIA,
  DEFAULT_NOW,
  DEFAULT_PROJECTS,
  DEFAULT_SETTINGS,
  DEFAULT_SOCIALS,
  DEFAULT_TRADES,
  DEFAULT_VENTURES,
} from "./content-defaults";
import type {
  Contract,
  Course,
  CourseLesson,
  Enquiry,
  HomepageSections,
  JournalEntry,
  MediaAsset,
  NowEntry,
  Phase,
  PitchRecord,
  ProjectRecord,
  SiteSettings,
  SocialLinks,
  TradeLog,
  Venture,
} from "./types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const isSupabaseConfigured =
  supabaseUrl.trim() !== "" &&
  supabaseAnonKey.trim() !== "" &&
  !supabaseUrl.includes("your-supabase-url");

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

function mapProjectRow(row: Record<string, unknown>): ProjectRecord {
  return {
    slug: String(row.slug || ""),
    title: String(row.title || ""),
    oneLiner: String(row.one_liner || ""),
    description: String(row.description || ""),
    problem: String(row.problem || ""),
    stack: (row.stack as string[]) || [],
    status: (row.status as ProjectRecord["status"]) || "active",
    phases: (row.phases as Phase[]) || [],
    videoUrl: String(row.video_url || ""),
    githubUrl: String(row.github_url || ""),
    liveUrl: String(row.live_url || ""),
    contracts: (row.contracts as Contract[]) || [],
    featured: Boolean(row.featured),
    thumbnailUrl: String(row.thumbnail_url || ""),
    category: row.category ? String(row.category) : undefined,
  };
}

function mapVentureRow(row: Record<string, unknown>): Venture {
  return {
    slug: String(row.slug || ""),
    name: String(row.name || ""),
    category: String(row.category || "Venture"),
    summary: String(row.summary || ""),
    description: String(row.description || ""),
    status: (row.status as Venture["status"]) || "developing",
    featured: Boolean(row.featured),
    isFlagship: Boolean(row.is_flagship),
    logoUrl: row.logo_url ? String(row.logo_url) : undefined,
    coverUrl: row.cover_url ? String(row.cover_url) : undefined,
    externalUrl: row.external_url ? String(row.external_url) : undefined,
    links: (row.links as { label: string; url: string }[]) || [],
    published: row.published !== false,
  };
}

function mapJournalRow(row: Record<string, unknown>): JournalEntry {
  return {
    slug: String(row.slug || ""),
    title: String(row.title || ""),
    excerpt: String(row.excerpt || ""),
    content: String(row.content || ""),
    category: String(row.category || "Perspective"),
    tags: (row.tags as string[]) || [],
    coverUrl: row.cover_url ? String(row.cover_url) : undefined,
    readingTime: String(row.reading_time || "4 min"),
    status: (row.status as JournalEntry["status"]) || "draft",
    seoTitle: row.seo_title ? String(row.seo_title) : undefined,
    seoDescription: row.seo_description ? String(row.seo_description) : undefined,
    publishedAt: String(row.published_at || row.created_at || ""),
  };
}

function mapNowRow(row: Record<string, unknown>): NowEntry {
  return {
    id: String(row.id || ""),
    category: String(row.category || "Focus"),
    title: String(row.title || ""),
    note: String(row.note || ""),
    priority: Number(row.priority || 0),
    active: row.active !== false,
  };
}

function mapMediaRow(row: Record<string, unknown>): MediaAsset {
  return {
    id: String(row.id || ""),
    title: String(row.title || ""),
    kind: (row.kind as MediaAsset["kind"]) || "photography",
    url: String(row.url || ""),
    caption: String(row.caption || ""),
    externalUrl: row.external_url ? String(row.external_url) : undefined,
    featured: Boolean(row.featured),
    published: row.published !== false,
  };
}

function mapEnquiryRow(row: Record<string, unknown>): Enquiry {
  return {
    id: String(row.id || ""),
    name: String(row.name || ""),
    email: String(row.email || ""),
    organization: row.organization ? String(row.organization) : "",
    enquiryType: String(row.enquiry_type || "General"),
    message: String(row.message || ""),
    status: (row.status as Enquiry["status"]) || "new",
    createdAt: String(row.created_at || ""),
  };
}

/* ==================== PUBLIC READS ==================== */

export async function getSiteSettings(): Promise<SiteSettings> {
  if (!supabase) return DEFAULT_SETTINGS;
  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("id", "singleton")
      .maybeSingle();
    if (error || !data) return DEFAULT_SETTINGS;
    return {
      aboutText: data.about_text || DEFAULT_SETTINGS.aboutText,
      avatarUrl: data.avatar_url || null,
      siteTagline: data.site_tagline || DEFAULT_SETTINGS.siteTagline,
      siteDescription: data.site_description || DEFAULT_SETTINGS.siteDescription,
      heroHeadline: data.hero_headline || DEFAULT_SETTINGS.heroHeadline,
      maintenanceMode: Boolean(data.maintenance_mode),
      homepageSections:
        (data.homepage_sections as HomepageSections) ||
        DEFAULT_SETTINGS.homepageSections,
      socials: {
        githubUrl: data.github_url || DEFAULT_SOCIALS.githubUrl,
        twitterUrl: data.twitter_url || DEFAULT_SOCIALS.twitterUrl,
        linkedinUrl: data.linkedin_url || DEFAULT_SOCIALS.linkedinUrl,
        telegramUrl: data.telegram_url || DEFAULT_SOCIALS.telegramUrl,
      },
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export async function getSocialLinks(): Promise<SocialLinks> {
  const settings = await getSiteSettings();
  return settings.socials;
}

export async function getProjects(): Promise<ProjectRecord[]> {
  if (!supabase) return DEFAULT_PROJECTS;
  try {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("featured", { ascending: false })
      .order("created_at", { ascending: false });
    if (error || !data || data.length === 0) return DEFAULT_PROJECTS;
    return data.map(mapProjectRow);
  } catch {
    return DEFAULT_PROJECTS;
  }
}

export async function getProjectBySlug(slug: string): Promise<ProjectRecord | null> {
  if (!supabase) {
    return DEFAULT_PROJECTS.find((p) => p.slug === slug) || null;
  }
  try {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .eq("slug", slug)
      .maybeSingle();
    if (error || !data) {
      return DEFAULT_PROJECTS.find((p) => p.slug === slug) || null;
    }
    return mapProjectRow(data);
  } catch {
    return DEFAULT_PROJECTS.find((p) => p.slug === slug) || null;
  }
}

export async function getVentures(includeUnpublished = false): Promise<Venture[]> {
  if (!supabase) return DEFAULT_VENTURES;
  try {
    let query = supabase
      .from("ventures")
      .select("*")
      .order("is_flagship", { ascending: false })
      .order("sort_order", { ascending: true });
    if (!includeUnpublished) query = query.eq("published", true);
    const { data, error } = await query;
    if (error || !data || data.length === 0) return DEFAULT_VENTURES;
    return data.map(mapVentureRow);
  } catch {
    return DEFAULT_VENTURES;
  }
}

export async function getVentureBySlug(slug: string): Promise<Venture | null> {
  const list = await getVentures(false);
  return list.find((v) => v.slug === slug) || null;
}

export async function getJournalEntries(includeDrafts = false): Promise<JournalEntry[]> {
  if (!supabase) return DEFAULT_JOURNAL;
  try {
    let query = supabase
      .from("journal_entries")
      .select("*")
      .order("published_at", { ascending: false });
    if (!includeDrafts) query = query.eq("status", "published");
    const { data, error } = await query;
    if (error || !data || data.length === 0) return DEFAULT_JOURNAL;
    return data.map(mapJournalRow);
  } catch {
    return DEFAULT_JOURNAL;
  }
}

export async function getJournalBySlug(slug: string): Promise<JournalEntry | null> {
  const list = await getJournalEntries(false);
  return list.find((j) => j.slug === slug) || null;
}

export async function getNowEntries(): Promise<NowEntry[]> {
  if (!supabase) return DEFAULT_NOW;
  try {
    const { data, error } = await supabase
      .from("now_entries")
      .select("*")
      .eq("active", true)
      .order("priority", { ascending: true });
    if (error || !data || data.length === 0) return DEFAULT_NOW;
    return data.map(mapNowRow);
  } catch {
    return DEFAULT_NOW;
  }
}

export async function getMediaAssets(includeUnpublished = false): Promise<MediaAsset[]> {
  if (!supabase) return DEFAULT_MEDIA;
  try {
    let query = supabase
      .from("media_assets")
      .select("*")
      .order("featured", { ascending: false })
      .order("created_at", { ascending: false });
    if (!includeUnpublished) query = query.eq("published", true);
    const { data, error } = await query;
    if (error || !data || data.length === 0) return DEFAULT_MEDIA;
    return data.map(mapMediaRow);
  } catch {
    return DEFAULT_MEDIA;
  }
}

function mapTradeRow(row: Record<string, unknown>): TradeLog {
  return {
    id: String(row.id || ""),
    symbol: String(row.symbol || ""),
    market: String(row.market || "Market"),
    direction: row.direction === "SELL" ? "SELL" : "BUY",
    entryPrice: String(row.entry_price || ""),
    stopLoss: String(row.stop_loss || ""),
    takeProfit: String(row.take_profit || ""),
    exitPrice: row.exit_price ? String(row.exit_price) : undefined,
    outcome: (row.outcome as TradeLog["outcome"]) || "open",
    rMultiple:
      row.r_multiple !== null && row.r_multiple !== undefined
        ? Number(row.r_multiple)
        : undefined,
    notes: String(row.notes || ""),
    chartUrl: row.chart_url ? String(row.chart_url) : undefined,
    tradeDate: String(row.trade_date || ""),
    published: row.published !== false,
  };
}

export async function getTradeLogs(includeUnpublished = false): Promise<TradeLog[]> {
  if (!supabase) return DEFAULT_TRADES;
  try {
    let query = supabase
      .from("trade_logs")
      .select("*")
      .order("trade_date", { ascending: false })
      .order("created_at", { ascending: false });
    if (!includeUnpublished) query = query.eq("published", true);
    const { data, error } = await query;
    if (error || !data) return DEFAULT_TRADES;
    return data.map(mapTradeRow);
  } catch {
    return DEFAULT_TRADES;
  }
}

export async function upsertTradeLog(trade: TradeLog): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from("trade_logs").upsert(
    {
      id: trade.id,
      symbol: trade.symbol,
      market: trade.market,
      direction: trade.direction,
      entry_price: trade.entryPrice,
      stop_loss: trade.stopLoss,
      take_profit: trade.takeProfit,
      exit_price: trade.exitPrice || "",
      outcome: trade.outcome,
      r_multiple: trade.rMultiple ?? null,
      notes: trade.notes,
      chart_url: trade.chartUrl || "",
      trade_date: trade.tradeDate,
      published: trade.published,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );
  if (error) throw error;
}

export async function deleteTradeLog(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from("trade_logs").delete().eq("id", id);
  if (error) throw error;
}

function mapCourseRow(row: Record<string, unknown>): Course {
  return {
    slug: String(row.slug || ""),
    title: String(row.title || ""),
    category: String(row.category || "Full-Stack"),
    level: (row.level as Course["level"]) || "All Levels",
    summary: String(row.summary || ""),
    coverUrl: row.cover_url ? String(row.cover_url) : undefined,
    lessons: Array.isArray(row.lessons) ? (row.lessons as CourseLesson[]) : [],
    featured: Boolean(row.featured),
    published: Boolean(row.published),
    createdAt: String(row.created_at || ""),
  };
}

export async function getCourses(includeUnpublished = false): Promise<Course[]> {
  if (!supabase) return DEFAULT_COURSES;
  try {
    let query = supabase
      .from("courses")
      .select("*")
      .order("featured", { ascending: false })
      .order("created_at", { ascending: false });
    if (!includeUnpublished) query = query.eq("published", true);
    const { data, error } = await query;
    if (error || !data) return DEFAULT_COURSES;
    return data.map(mapCourseRow);
  } catch {
    return DEFAULT_COURSES;
  }
}

export async function getCourseBySlug(slug: string): Promise<Course | null> {
  const list = await getCourses(false);
  return list.find((c) => c.slug === slug) || null;
}

export async function upsertCourse(course: Course): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from("courses").upsert(
    {
      slug: course.slug,
      title: course.title,
      category: course.category,
      level: course.level,
      summary: course.summary,
      cover_url: course.coverUrl || null,
      lessons: course.lessons,
      featured: course.featured,
      published: course.published,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "slug" }
  );
  if (error) throw error;
}

export async function deleteCourse(slug: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from("courses").delete().eq("slug", slug);
  if (error) throw error;
}

function mapPitchRow(row: Record<string, unknown>): PitchRecord {
  return {
    id: String(row.id || ""),
    platform: (row.platform as PitchRecord["platform"]) || "X DM",
    tone: (row.tone as PitchRecord["tone"]) || "Direct",
    clientName: row.client_name ? String(row.client_name) : "",
    sourceUrl: row.source_url ? String(row.source_url) : "",
    clientBrief: String(row.client_brief || ""),
    projectRef: row.project_ref ? String(row.project_ref) : "",
    draft: String(row.draft || ""),
    shorterDraft: row.shorter_draft ? String(row.shorter_draft) : "",
    followUpDraft: row.follow_up_draft ? String(row.follow_up_draft) : "",
    status: (row.status as PitchRecord["status"]) || "draft",
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

export async function getPitches(): Promise<PitchRecord[]> {
  if (!supabase) return [];
  try {
    const { data, error } = await supabase
      .from("pitches")
      .select("*")
      .order("created_at", { ascending: false });
    if (error || !data) return [];
    return data.map(mapPitchRow);
  } catch {
    return [];
  }
}

export async function upsertPitch(pitch: PitchRecord): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from("pitches").upsert(
    {
      id: pitch.id,
      platform: pitch.platform,
      tone: pitch.tone,
      client_name: pitch.clientName || "",
      source_url: pitch.sourceUrl || "",
      client_brief: pitch.clientBrief,
      project_ref: pitch.projectRef || "",
      draft: pitch.draft,
      shorter_draft: pitch.shorterDraft || "",
      follow_up_draft: pitch.followUpDraft || "",
      status: pitch.status,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );
  if (error) throw error;
}

export async function deletePitch(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from("pitches").delete().eq("id", id);
  if (error) throw error;
}

export async function getEnquiries(): Promise<Enquiry[]> {
  if (!supabase) return DEFAULT_ENQUIRIES;
  try {
    const { data, error } = await supabase
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false });
    if (error || !data) return DEFAULT_ENQUIRIES;
    return data.map(mapEnquiryRow);
  } catch {
    return DEFAULT_ENQUIRIES;
  }
}

/* ==================== ADMIN MUTATIONS (Require live Supabase Auth) ==================== */

function requireSupabase() {
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to save live changes."
    );
  }
  return supabase;
}

export async function upsertProject(project: ProjectRecord): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from("projects").upsert(
    {
      slug: project.slug,
      title: project.title,
      one_liner: project.oneLiner,
      description: project.description,
      problem: project.problem,
      stack: project.stack,
      status: project.status,
      phases: project.phases,
      video_url: project.videoUrl,
      github_url: project.githubUrl,
      live_url: project.liveUrl,
      contracts: project.contracts,
      featured: project.featured,
      thumbnail_url: project.thumbnailUrl,
    },
    { onConflict: "slug" }
  );
  if (error) throw error;
}

export async function deleteProject(slug: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from("projects").delete().eq("slug", slug);
  if (error) throw error;
}

export async function upsertVenture(v: Venture): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from("ventures").upsert(
    {
      slug: v.slug,
      name: v.name,
      category: v.category,
      summary: v.summary,
      description: v.description,
      status: v.status,
      featured: v.featured,
      is_flagship: v.isFlagship,
      logo_url: v.logoUrl || null,
      cover_url: v.coverUrl || null,
      external_url: v.externalUrl || null,
      links: v.links || [],
      published: v.published,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "slug" }
  );
  if (error) throw error;
}

export async function upsertJournalEntry(entry: JournalEntry): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from("journal_entries").upsert(
    {
      slug: entry.slug,
      title: entry.title,
      excerpt: entry.excerpt,
      content: entry.content,
      category: entry.category,
      tags: entry.tags,
      cover_url: entry.coverUrl || null,
      reading_time: entry.readingTime,
      status: entry.status,
      seo_title: entry.seoTitle || null,
      seo_description: entry.seoDescription || null,
      published_at:
        entry.status === "published"
          ? entry.publishedAt || new Date().toISOString()
          : entry.publishedAt || null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "slug" }
  );
  if (error) throw error;
}

export async function upsertNowEntry(item: NowEntry): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from("now_entries").upsert(
    {
      id: item.id,
      category: item.category,
      title: item.title,
      note: item.note,
      priority: item.priority,
      active: item.active,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );
  if (error) throw error;
}

export async function deleteNowEntry(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from("now_entries").delete().eq("id", id);
  if (error) throw error;
}

export async function upsertMediaAsset(asset: MediaAsset): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from("media_assets").upsert(
    {
      id: asset.id,
      title: asset.title,
      kind: asset.kind,
      url: asset.url,
      caption: asset.caption,
      external_url: asset.externalUrl || null,
      featured: asset.featured,
      published: asset.published,
    },
    { onConflict: "id" }
  );
  if (error) throw error;
}

export async function deleteMediaAsset(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from("media_assets").delete().eq("id", id);
  if (error) throw error;
}

export async function updateEnquiryStatus(
  id: string,
  status: Enquiry["status"]
): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from("enquiries")
    .update({ status })
    .eq("id", id);
  if (error) throw error;
}

export async function updateSiteSettings(
  patch: Partial<{
    about_text: string;
    avatar_url: string | null;
    site_tagline: string;
    site_description: string;
    hero_headline: string;
    maintenance_mode: boolean;
    homepage_sections: HomepageSections;
    github_url: string;
    twitter_url: string;
    linkedin_url: string;
    telegram_url: string;
  }>
): Promise<void> {
  const client = requireSupabase();
  const { error } = await client
    .from("site_settings")
    .upsert(
      { id: "singleton", ...patch, updated_at: new Date().toISOString() },
      { onConflict: "id" }
    );
  if (error) throw error;
}

export async function uploadStorageFile(
  bucket: "images" | "videos" | "avatars",
  file: File
): Promise<string> {
  const client = requireSupabase();
  const ext = file.name.split(".").pop() || "bin";
  const path = `${bucket}-${Date.now()}.${ext}`;
  const { data, error } = await client.storage
    .from(bucket)
    .upload(path, file, { cacheControl: "3600", upsert: true });
  if (error) throw error;
  const { data: pub } = client.storage.from(bucket).getPublicUrl(data.path);
  return pub.publicUrl;
}
