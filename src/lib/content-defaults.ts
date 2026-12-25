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
      "Why operating across ventures, software, markets, media, and tutorials under one name outlasts flattening yourself into a résumé box.",
    content:
      "Most personal websites are built to answer a narrow question: what job title are you applying for? Developer, designer, trader, founder — pick one lane and hide everything else so the template stays tidy.\n\nThat approach breaks the moment your real work spans multiple arenas. Software informs how you evaluate products. Markets sharpen patience and risk sizing. Media and teaching force clarity of thought. Ventures tie those skills into assets that compound over time.\n\n> \"A mind for ideas. An instinct for building.\"\n\nSeparating the person from the category lets you grow without rebuilding your identity every twelve months. A hiring manager or founder looking for serious engineering depth still sees live GitHub repositories, real system architecture, and deployed products. A partner looking for venture thinking sees HAFNIR, Empire Talent Global, and MZ CLUB. A reader or trader sees honest market frameworks rather than hype.\n\nThe goal is never to pretend to be everything at once. The goal is to build one honest headquarters where every serious pursuit has its own room — connected by the person doing the work.",
    category: "Perspective",
    tags: ["Identity", "Strategy"],
    coverUrl: "/images/archive-corridor.jpg",
    readingTime: "4 min",
    status: "published",
    publishedAt: "2026-12-25",
  },
  {
    slug: "notes-on-patience-and-markets",
    title: "Notes on patience and financial markets",
    excerpt:
      "A practical framework for market structure, invalidation before entry, R-multiple accounting, and building a verifiable public trading record.",
    content:
      "Most bad trades happen before the entry button is ever pressed. They happen when someone chases noise on a timeline, skips higher-timeframe context, or enters a position without deciding where the idea is objectively wrong.\n\nThe discipline behind the public Trading Desk comes down to four simple rules:\n\n1. Context before triggers — Understand macro conditions, liquidity levels, and higher-timeframe structure before zooming into an entry chart.\n\n2. Invalidation before size — Every trade needs a defined stop loss and target before execution. If the invalidation point is unclear, there is no trade.\n\n3. Measure in R, not ego — Tracking outcomes strictly in R-multiples keeps wins and losses comparable regardless of account size or market volatility.\n\n4. Keep the record unfiltered — Cherry-picked screenshots teach nothing. Publishing open setups, TP hits, SL hits, breakevens, and flat weeks side by side is the only way to build real accountability.\n\n> \"The market does not reward urgency. It rewards preparation, risk control, and the patience to wait for asymmetric spots.\"\n\nAs real positions are taken and logged on the Trading Desk, the journal alongside it captures the thesis behind the setups — separating repeatable process from short-term outcome noise.",
    category: "Markets",
    tags: ["Markets", "Trading", "Discipline"],
    coverUrl: "/images/markets-horizon.jpg",
    readingTime: "5 min",
    status: "published",
    publishedAt: "2026-12-22",
  },
  {
    slug: "structuring-mendez-empire",
    title: "Structuring the Mendez Empire ecosystem",
    excerpt:
      "How Mendez stays the individual face of the brand while Mendez Empire scales as the parent home for operating ventures and future initiatives.",
    content:
      "When a founder puts every product, experiment, and community under their personal name directly, the identity eventually gets cluttered. When they hide behind a generic corporate logo, the website feels cold and fictional.\n\nThe cleaner model is two clear layers:\n\nMendez is the individual — the builder, thinker, trader, and creative voice behind the work. Mendez Empire is the holding ecosystem connecting standalone ventures and future operations.\n\nRight now that ecosystem spans three distinct stages:\n\n1. HAFNIR (Active) — The flagship non-custodial multi-chain Web3 trading, launchpad, and competitive trader platform engineered across Solana and Robinhood Chain (4663).\n\n2. Empire Talent Global (Developing) — A growing initiative built around creative operators, talent alignment, and brand partnerships.\n\n3. MZ CLUB (Planned) — A selective circle envisioned for builders, traders, and founders focused on research, discussion, and long-horizon collaboration.\n\nBecause each division owns its own dossier, status badge, and roadmap, nothing gets inflated before it ships — and new ventures, acquisitions, or partnerships can plug right in without forcing another website rebuild.",
    category: "Holdings",
    tags: ["Mendez Empire", "Ventures", "Strategy"],
    coverUrl: "/images/hafnir-monolith.jpg",
    readingTime: "4 min",
    status: "published",
    publishedAt: "2026-12-18",
  },
  {
    slug: "engineering-notes-from-hafnir",
    title: "Engineering notes from building HAFNIR",
    excerpt:
      "Architectural tradeoffs behind a non-custodial multi-chain Web3 platform — dual-chain execution, strict database security, and post-trade reliability.",
    content:
      "Building consumer Web3 infrastructure quickly exposes the difference between a demo frontend and a system that handles real money safely. On HAFNIR Gate, three architectural choices carried most of the weight.\n\nFirst, keep custody boundaries non-negotiable. HAFNIR never holds user private keys or custodies user funds. Live execution flags stay gated behind explicit readiness checks until mainnet verification steps pass.\n\nSecond, design for dual-chain reality cleanly. Solana execution uses Jupiter v6 and Meteora Dynamic Bonding Curve flows toward DAMM v2, while Robinhood Chain (4663) uses viem, wagmi, and a custom Solidity fee router tested with Foundry. Keeping execution adapters modular stops chain-specific quirks from leaking into UI code.\n\nThird, treat post-trade state like real accounting. Referrals, XP progression, Arena quests, and achievements all depend on reconciled on-chain trades — so each stage runs idempotently against PostgreSQL with Row Level Security enabled across public tables, deterministic row locking, and safe error redaction.\n\n> \"Shipping fast matters, but knowing exactly where state locks, reconciles, and fails safely is what turns a prototype into real infrastructure.\"\n\nFull repository structure, stack breakdown, and recent shipped commits sync live inside the HAFNIR dossier under Holdings.",
    category: "Engineering",
    tags: ["Web3", "HAFNIR", "Architecture"],
    coverUrl: "/images/hero-architecture.jpg",
    readingTime: "5 min",
    status: "published",
    publishedAt: "2026-12-14",
  },
  {
    slug: "teaching-and-building-in-public",
    title: "Why tutorials and paused builds belong in public",
    excerpt:
      "Turning short clips on X into structured courses on your own domain, while keeping unfinished experiments visible in the Archive.",
    content:
      "Social platforms are great for discovery and terrible for depth. A 45-second video clip on X catches attention in a crowded feed, but timelines bury threads within hours and rarely give viewers a structured way to actually build what you showed.\n\nThat is why the Learn Hub exists right inside this domain. Short teasers live where attention flows; full walkthroughs, module playlists, Previous / Next lessons, written notes, and GitHub links live at a permanent URL you own.\n\nThe same honesty applies to the Archive. Not every experiment becomes a flagship company — Godot prototypes, early Web3 contracts, and paused concepts still teach real lessons about architecture, scope, and taste. Keeping them documented shows real momentum instead of curated perfection.\n\nBuild something real. Share the sharp version in public. House the full depth on ground you control.",
    category: "Learning",
    tags: ["Tutorials", "Media", "Building in Public"],
    coverUrl: "/images/empire-boardroom.jpg",
    readingTime: "3 min",
    status: "published",
    publishedAt: "2026-12-10",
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
