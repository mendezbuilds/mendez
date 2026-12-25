import {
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
    "Personal brand platform and holding ecosystem for Mendez — entrepreneurship, technology, AI, Web3, markets, media, and Mendez Empire.",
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
    summary: "Priority venture inside the Mendez Empire ecosystem.",
    description:
      "[Editable Venture Copy] — Replace this summary in /studio → Ventures with verified HAFNIR positioning, product details, and official links. No metrics or operational claims have been fabricated.",
    status: "active",
    featured: true,
    isFlagship: true,
    coverUrl: "/images/hafnir-monolith.jpg",
    externalUrl: "",
    links: [],
    published: true,
  },
  {
    slug: "empire-talent-global",
    name: "Empire Talent Global",
    category: "Talent & Growth",
    summary: "Ecosystem initiative under Mendez Empire.",
    description:
      "[Editable Venture Copy] — Update details, imagery, status, and external URL inside /studio → Ventures when ready for public launch.",
    status: "developing",
    featured: true,
    isFlagship: false,
    coverUrl: "/images/archive-corridor.jpg",
    externalUrl: "",
    links: [],
    published: true,
  },
  {
    slug: "mz-club",
    name: "MZ CLUB",
    category: "Community & Culture",
    summary: "Private executive community and ecosystem initiative inside Mendez Empire.",
    description:
      "[Editable Venture Copy] — Reserved dossier slot for MZ CLUB. Publish verified updates, membership details, and links through /studio → Ventures.",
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
    videoUrl: "https://opfzwdxqbnkqevmmdlrq.supabase.co/storage/v1/object/public/videos/video-1783258249231.mp4",
    githubUrl: "https://github.com/mendezbuilds/gatewrx",
    liveUrl: "https://gatewrx.vercel.app/test-gate",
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
    thumbnailUrl: "https://opfzwdxqbnkqevmmdlrq.supabase.co/storage/v1/object/public/images/thumb-1783258301552.jpg",
  },
];

export const DEFAULT_JOURNAL: JournalEntry[] = [
  {
    slug: "building-beyond-one-title",
    title: "Building beyond a single title",
    excerpt:
      "Draft essay slot exploring why modern builders operate across ventures, software, markets, media, and personal curiosity.",
    content:
      "[Unpublished Draft Slot — Replace in /studio → Journal]\n\nMost digital portfolios force an individual into a single box: developer, designer, trader, or founder. That structure breaks the moment your interests outgrow a résumé.\n\n> \"One name. Multiple arenas. A holding-company mindset applied to a personal brand.\"\n\nThis publishing system gives every essay, market note, research brief, and personal reflection a calm editorial home under Mendez.",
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
      "Draft research slot reserved for trading observations, risk framing, and long-horizon thinking.",
    content:
      "[Unpublished Draft Slot — Replace in /studio → Journal]\n\nUse this category to publish structured observations on market structure, patience, conviction, and macro shifts without mixing them into generic social feeds.",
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
      "[Unpublished Draft Slot — Replace in /studio → Journal]\n\nSeparating the principal (Mendez) from the holding ecosystem (Mendez Empire) keeps the platform durable as HAFNIR, Empire Talent Global, MZ CLUB, and future initiatives evolve.",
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
