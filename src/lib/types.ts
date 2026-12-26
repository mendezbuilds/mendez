export interface Phase {
  name: string;
  status: "done" | "deferred-paid-addon" | "planned";
}

export interface Contract {
  name: string;
  address: string;
  network: string;
}

export interface ProjectRecord {
  slug: string;
  title: string;
  oneLiner: string;
  description: string;
  problem: string;
  stack: string[];
  status: "active" | "phase-in-progress" | "completed" | "available-for-clients" | "archived" | "paused";
  phases: Phase[];
  videoUrl: string;
  githubUrl: string;
  liveUrl: string;
  contracts: Contract[];
  featured: boolean;
  thumbnailUrl: string;
  category?: string;
}

export interface Venture {
  slug: string;
  name: string;
  category: string;
  summary: string;
  description: string;
  status: "active" | "developing" | "planned" | "archived";
  featured: boolean;
  isFlagship: boolean;
  logoUrl?: string;
  coverUrl?: string;
  externalUrl?: string;
  links?: { label: string; url: string }[];
  published: boolean;
}

export interface JournalEntry {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  coverUrl?: string;
  readingTime: string;
  status: "draft" | "published" | "scheduled";
  seoTitle?: string;
  seoDescription?: string;
  publishedAt: string;
}

export interface NowEntry {
  id: string;
  category: string;
  title: string;
  note: string;
  priority: number;
  active: boolean;
}

export interface MediaAsset {
  id: string;
  title: string;
  kind: "photography" | "video" | "appearance" | "interview" | "publication";
  url: string;
  caption: string;
  externalUrl?: string;
  featured: boolean;
  published: boolean;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  organization?: string;
  enquiryType: string;
  message: string;
  status: "new" | "reviewed" | "archived";
  createdAt: string;
}

export interface SocialLinks {
  githubUrl: string;
  twitterUrl: string;
  linkedinUrl: string;
  telegramUrl: string;
}

export interface HomepageSections {
  now: boolean;
  intro: boolean;
  ventures: boolean;
  work: boolean;
  beyond: boolean;
  journal: boolean;
}

export interface SiteSettings {
  aboutText: string;
  avatarUrl: string | null;
  siteTagline: string;
  siteDescription: string;
  heroHeadline: string;
  maintenanceMode: boolean;
  homepageSections: HomepageSections;
  socials: SocialLinks;
}

export interface GitHubRepo {
  id: number;
  name: string;
  fullName: string;
  description: string;
  url: string;
  homepage: string | null;
  language: string | null;
  topics: string[];
  stars: number;
  forks: number;
  archived: boolean;
  isPaused: boolean;
  category: "Godot / Games" | "Web3" | "AI & Automation" | "Software" | "Experiment";
  updatedAt: string;
  pushedAt: string;
}

export interface TradeLog {
  id: string;
  symbol: string;
  market: string;
  direction: "BUY" | "SELL";
  entryPrice: string;
  stopLoss: string;
  takeProfit: string;
  exitPrice?: string;
  outcome: "open" | "tp_hit" | "sl_hit" | "breakeven" | "closed";
  rMultiple?: number;
  notes: string;
  chartUrl?: string;
  tradeDate: string;
  published: boolean;
}

export interface CourseLesson {
  id: string;
  title: string;
  module: string;
  duration?: string;
  videoUrl: string;
  notes?: string;
  resourceUrl?: string;
  resourceLabel?: string;
}

export interface Course {
  slug: string;
  title: string;
  category: string;
  level: "Beginner" | "Intermediate" | "All Levels";
  summary: string;
  coverUrl?: string;
  lessons: CourseLesson[];
  featured: boolean;
  published: boolean;
  createdAt: string;
}

export interface PitchRecord {
  id: string;
  platform: "X DM" | "Upwork" | "Email" | "LinkedIn" | "Telegram / Discord" | "Other";
  tone: "Direct" | "Warm & Casual" | "Short DM" | "Executive";
  clientName?: string;
  sourceUrl?: string;
  clientBrief: string;
  projectRef?: string;
  draft: string;
  shorterDraft?: string;
  followUpDraft?: string;
  status: "draft" | "sent" | "replied" | "won" | "archived";
  createdAt: string;
}

export interface ChatThread {
  id: string;
  visitorName: string;
  visitorContact: string;
  sourcePage: string;
  status: "open" | "closed";
  unreadForAdmin: number;
  unreadForVisitor: number;
  lastMessagePreview: string;
  lastMessageAt: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  sender: "visitor" | "mendez";
  body: string;
  attachmentUrl?: string;
  attachmentName?: string;
  attachmentType?: string;
  createdAt: string;
}
