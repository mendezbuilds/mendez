import {
  Course,
  Enquiry,
  JournalEntry,
  MediaAsset,
  NowEntry,
  ProjectRecord,
  SiteSettings,
  TradeLog,
  Venture,
} from "./types";

export const DEFAULT_SOCIALS = {
  githubUrl: "https://github.com/mendezbuilds",
  twitterUrl: "https://x.com/mendezbuilds",
  linkedinUrl: "https://linkedin.com/in/alex-mendez",
  telegramUrl: "https://t.me/mendezbuilds",
};

export const DEFAULT_SETTINGS: SiteSettings = {
  aboutText:
    "Mendez is an independent builder and founder based in Lagos, Nigeria — operating across entrepreneurship, software engineering, artificial intelligence, decentralized finance, financial markets, media, and research.\n\nThis platform brings those pursuits together under one name while giving room to Mendez Empire, the parent ecosystem housing ventures such as HAFNIR, Empire Talent Global, MZ CLUB, and future initiatives.\n\nEvery engagement, product, or experiment is approached with long-horizon thinking and disciplined execution.",
  avatarUrl: null,
  siteTagline: "A mind for ideas. An instinct for building.",
  siteDescription:
    "Personal brand platform and holding ecosystem for Mendez — uniting Mendez Empire (HAFNIR, Empire Talent Global, MZ CLUB), live synced software builds, public trading research, modular build tutorials, essays, and media.",
  heroHeadline: "MENDEZ",
  maintenanceMode: false,
  homepageSections: {
    now: true,
    intro: true,
    ventures: true,
    work: true,
    beyond: true,
    journal: true,
  },
  socials: DEFAULT_SOCIALS,
};

export const DEFAULT_NOW: NowEntry[] = [
  {
    id: "now-hafnir",
    category: "Ventures",
    title: "Building HAFNIR",
    note: "Flagship mandate inside the Mendez Empire ecosystem.",
    priority: 1,
    active: true,
  },
  {
    id: "now-markets",
    category: "Markets",
    title: "Financial Markets",
    note: "Studying macro conditions, trading discipline, and asymmetric opportunities.",
    priority: 2,
    active: true,
  },
  {
    id: "now-ecosystem",
    category: "Holdings",
    title: "Expanding Mendez Empire",
    note: "Structuring Empire Talent Global, MZ CLUB, and future initiatives.",
    priority: 3,
    active: true,
  },
  {
    id: "now-research",
    category: "Research",
    title: "AI & Emerging Tech",
    note: "Exploring automation, applied AI, and next-generation systems.",
    priority: 4,
    active: true,
  },
];

export const DEFAULT_VENTURES: Venture[] = [
  {
    slug: "hafnir",
    name: "HAFNIR",
    category: "Flagship Division",
    summary:
      "Non-custodial multi-chain Web3 trading, token launchpad, and trader progression ecosystem across Solana and Robinhood Chain (4663).",
    description:
      "HAFNIR Gate is a full-stack, non-custodial multi-chain Web3 trading, token launchpad, and competitive trader ecosystem built for Solana and Robinhood Chain (4663) — bringing spot execution, early-stage Trenches discovery, Meteora Dynamic Bonding Curve launches, on-chain fee reconciliation, Arena progression, and verified-volume referrals into one unified product.",
    status: "active",
    featured: true,
    isFlagship: true,
    coverUrl: "/images/hafnir-monolith.jpg",
    externalUrl: "https://hafnir.vercel.app",
    links: [],
    published: true,
  },
  {
    slug: "empire-talent-global",
    name: "Empire Talent Global",
    category: "Talent & Growth",
    summary:
      "Global talent, creator growth, and brand partnership initiative developing inside Mendez Empire.",
    description:
      "Empire Talent Global is an initiative inside Mendez Empire focused on connecting creative talent, digital operators, and growth-stage brands. Detailed case profiles, roster guidelines, and partnership tracks are rolling out as the division matures.",
    status: "developing",
    featured: true,
    isFlagship: false,
    coverUrl: "/images/archive-corridor.jpg",
    externalUrl: "https://empiretalentglb.vercel.app",
    links: [],
    published: true,
  },
  {
    slug: "mz-club",
    name: "MZ CLUB",
    category: "Community & Culture",
    summary:
      "Private circle for builders, founders, traders, and creatives aligned with the Mendez Empire thesis.",
    description:
      "MZ CLUB is currently in the planning stage inside Mendez Empire. It is envisioned as a selective space for direct conversation, shared market and builder research, and long-horizon collaboration rather than a noisy public feed.",
    status: "planned",
    featured: false,
    isFlagship: false,
    coverUrl: "/images/empire-boardroom.jpg",
    externalUrl: "",
    links: [],
    published: true,
  },
];

export const DEFAULT_PROJECTS: ProjectRecord[] = [
  {
    slug: "gatewrx",
    title: "Gatewrx",
    oneLiner: "Enterprise-grade blockchain access gating protocol.",
    description:
      "Gatewrx provides secure, automated, and cryptographically verified access control gates for Web3 communities and real-world spaces, checking token balances and NFT ownership on-chain in real-time.",
    problem:
      "Traditional community access and gating solutions rely on centralized APIs, lack cryptographic proof of ownership, and cannot easily verify multi-chain token balances or smart contract stakes without risking user privacy.",
    stack: ["Next.js", "Solidity", "Viem", "Wagmi", "Ethers.js", "PostgreSQL"],
    status: "active",
    category: "Web3",
    phases: [
      { name: "Phase 1: Core Smart Contracts", status: "done" },
      { name: "Phase 2: Web3 Connection Hub", status: "done" },
      { name: "Phase 3: Cryptographic Signature Gating", status: "done" },
      { name: "Phase 4: Multi-chain Verification Engine", status: "done" },
      { name: "Phase 5: Discord Role Synchronizer", status: "deferred-paid-addon" },
    ],
    videoUrl: "",
    githubUrl: "https://github.com/mendezbuilds/gatewrx",
    liveUrl: "https://gatewrx.xyz",
    contracts: [
      {
        name: "GatewrxGatedAccess",
        address: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
        network: "Ethereum Mainnet",
      },
      {
        name: "GateTokenVerifier",
        address: "0x2289437293a9B3029D898283a218BC8293d8b2d1",
        network: "Arbitrum One",
      },
    ],
    featured: true,
    thumbnailUrl: "/images/hafnir-monolith.jpg",
  },
];

export const DEFAULT_JOURNAL: JournalEntry[] = [
  {
    slug: "building-beyond-one-title",
    title: "Building beyond a single title",
    excerpt:
      "Draft essay slot exploring why modern builders operate across ventures, software, markets, media, and personal curiosity.",
    content:
      "Most digital portfolios force an individual into a single box: developer, designer, trader, or founder. That structure breaks the moment your interests outgrow a résumé.\n\n> \"A mind for ideas. An instinct for building.\"\n\nThis platform gives every essay, market note, venture dossier, and experiment a permanent home under Mendez — without flattening the person behind the operation into a job title.",
    category: "Perspective",
    tags: ["Identity", "Strategy"],
    coverUrl: "/images/archive-corridor.jpg",
    readingTime: "3 min",
    status: "published",
    publishedAt: "2026-12-25",
  },
  {
    slug: "notes-on-patience-and-markets",
    title: "Notes on patience and financial markets",
    excerpt:
      "Framework for market research, invalidation before entry, and building a verifiable public trading record.",
    content:
      "Good trading starts long before clicking buy or sell. It starts with defining structure, understanding liquidity and macro context, knowing exactly what invalidates the thesis, and respecting risk sizing enough to stay in the game.\n\nThe public Trading Journal exists to keep that discipline visible over time — documenting setups, execution levels, outcomes, and honest post-trade notes side by side.",
    category: "Markets",
    tags: ["Markets", "Discipline"],
    coverUrl: "/images/markets-horizon.jpg",
    readingTime: "4 min",
    status: "published",
    publishedAt: "2026-12-20",
  },
  {
    slug: "structuring-mendez-empire",
    title: "Structuring the Mendez Empire ecosystem",
    excerpt:
      "How Mendez stays the individual identity while Mendez Empire scales as the parent ecosystem for ventures.",
    content:
      "Separating the principal (Mendez) from the holding ecosystem (Mendez Empire) keeps the platform durable as HAFNIR, Empire Talent Global, MZ CLUB, and future initiatives evolve.\n\nEach venture gets room for its own identity, product documentation, and status — active, developing, or planned — while Mendez remains the person connecting the ideas, capital, software, and long-term direction.",
    category: "Holdings",
    tags: ["Mendez Empire", "Ventures"],
    coverUrl: "/images/hafnir-monolith.jpg",
    readingTime: "3 min",
    status: "published",
    publishedAt: "2026-12-12",
  },
];

export const DEFAULT_MEDIA: MediaAsset[] = [
  {
    id: "media-tower",
    title: "Brutalist Tower Study",
    kind: "photography",
    url: "/images/hero-architecture.jpg",
    caption: "Architectural monochrome study representing the Private Office aesthetic.",
    featured: true,
    published: true,
  },
  {
    id: "media-monolith",
    title: "HAFNIR Monolith Study",
    kind: "photography",
    url: "/images/hafnir-monolith.jpg",
    caption: "Minimalist obsidian monolith study for the HAFNIR division.",
    featured: true,
    published: true,
  },
  {
    id: "media-boardroom",
    title: "Private Boardroom",
    kind: "photography",
    url: "/images/empire-boardroom.jpg",
    caption: "Executive lounge & boardroom study for Mendez Empire & MZ CLUB.",
    featured: true,
    published: true,
  },
  {
    id: "media-markets",
    title: "Capital Horizon",
    kind: "photography",
    url: "/images/markets-horizon.jpg",
    caption: "Monochrome architectural skyline representing markets, macro & patience.",
    featured: false,
    published: true,
  },
  {
    id: "media-corridor",
    title: "Gallery Corridor",
    kind: "photography",
    url: "/images/archive-corridor.jpg",
    caption: "Light-and-shadow concrete corridor study for the visual archive.",
    featured: false,
    published: true,
  },
];

export const DEFAULT_ENQUIRIES: Enquiry[] = [];

// Intentionally empty by default so no fake trading performance is ever shown publicly.
// Log real trades from /studio -> Trading to populate /trading automatically.
export const DEFAULT_TRADES: TradeLog[] = [];

// Intentionally empty by default — publish real courses & build tutorials in /studio -> Learn & Courses.
export const DEFAULT_COURSES: Course[] = [];
