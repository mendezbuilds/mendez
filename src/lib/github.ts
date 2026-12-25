import { GITHUB_USERNAME } from "./site";
import type { GitHubRepo } from "./types";

interface RawGitHubRepo {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  default_branch?: string;
  topics?: string[];
  stargazers_count: number;
  forks_count: number;
  archived: boolean;
  fork: boolean;
  updated_at: string;
  pushed_at: string;
}

export interface GitHubRepoDetail extends GitHubRepo {
  defaultBranch: string;
  previewImageUrl: string;
  extractedImages: { url: string; caption: string; kind?: "image" | "video" }[];
  readmeSummary: string[];
  detectedStack: string[];
  detectedCapabilities: string[];
  languagesBreakdown: { name: string; pct: number }[];
  structureHighlights: string[];
  autoSummary: string;
}

const DEP_LABELS: [RegExp, string, string | null][] = [
  [/^next$/i, "Next.js", "Full-stack React framework & SSR"],
  [/^react$/i, "React", "Interactive component UI"],
  [/^react-router/i, "React Router", "Client-side multi-page routing"],
  [/@solana\/web3|@solana\/wallet/i, "Solana Web3", "Solana wallet connection & on-chain actions"],
  [/@meteora-ag/i, "Meteora SDK", "Dynamic bonding-curve / DeFi token mechanics"],
  [/^(wagmi|viem|ethers|@walletconnect)/i, "EVM / Wagmi / Viem", "Ethereum & multi-chain wallet integration"],
  [/@supabase\/supabase-js/i, "Supabase", "Postgres database, Auth & storage backend"],
  [/drizzle-orm|@neondatabase|prisma/i, "Postgres / ORM", "Relational database & typed schema layer"],
  [/better-auth|next-auth|@clerk/i, "Authentication", "Protected sessions & user authentication"],
  [/lightweight-charts|recharts|chart\.js/i, "Data / Trading Charts", "Real-time charting & analytics visualization"],
  [/resend|nodemailer/i, "Transactional Email", "Automated email dispatch & notifications"],
  [/zod|react-hook-form/i, "Schema Validation", "Strict form & payload validation"],
  [/tailwindcss/i, "Tailwind CSS", "Utility-first responsive styling"],
  [/zustand|@tanstack\/react-query/i, "State & Data Sync", "Async caching & client state management"],
  [/hardhat|foundry/i, "Smart Contract Tooling", "Solidity compilation & testing pipeline"],
  [/three|@react-three/i, "Three.js / 3D", "Interactive WebGL 3D scenes"],
];

function classifyRepo(repo: RawGitHubRepo): GitHubRepo["category"] {
  const hay = [
    repo.name,
    repo.description || "",
    repo.language || "",
    ...(repo.topics || []),
  ]
    .join(" ")
    .toLowerCase();

  if (
    hay.includes("godot") ||
    hay.includes("gdscript") ||
    hay.includes("game") ||
    hay.includes("unity") ||
    hay.includes("shader")
  ) {
    return "Godot / Games";
  }

  if (
    hay.includes("solidity") ||
    hay.includes("web3") ||
    hay.includes("blockchain") ||
    hay.includes("defi") ||
    hay.includes("contract") ||
    hay.includes("wagmi") ||
    hay.includes("viem") ||
    hay.includes("token") ||
    hay.includes("ethereum") ||
    hay.includes("dao") ||
    hay.includes("hafnir") ||
    hay.includes("vault")
  ) {
    return "Web3";
  }

  if (
    hay.includes("ai") ||
    hay.includes("llm") ||
    hay.includes("agent") ||
    hay.includes("automation") ||
    hay.includes("bot") ||
    hay.includes("ml")
  ) {
    return "AI & Automation";
  }

  if (repo.language === "GDScript") {
    return "Godot / Games";
  }

  if (hay.includes("experiment") || hay.includes("proto") || hay.includes("sandbox")) {
    return "Experiment";
  }

  return "Software";
}

function buildHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "mendez-platform",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

function normalizeRepo(r: RawGitHubRepo): GitHubRepo {
  const sixMonthsAgo = Date.now() - 1000 * 60 * 60 * 24 * 180;
  const pushedMs = new Date(r.pushed_at || r.updated_at).getTime();
  const isPaused = r.archived || pushedMs < sixMonthsAgo;
  return {
    id: r.id,
    name: r.name,
    fullName: r.full_name,
    description:
      r.description?.trim() ||
      `Active ${r.language || "software"} build synced from @${GITHUB_USERNAME}. Open dossier for detected stack, architecture, and live links.`,
    url: r.html_url,
    homepage: r.homepage && r.homepage.trim() !== "" ? r.homepage : null,
    language: r.language,
    topics: r.topics || [],
    stars: r.stargazers_count,
    forks: r.forks_count,
    archived: r.archived,
    isPaused,
    category: classifyRepo(r),
    updatedAt: r.updated_at,
    pushedAt: r.pushed_at,
  };
}

export async function fetchGitHubRepos(forceRefresh = false): Promise<GitHubRepo[]> {
  const username = GITHUB_USERNAME;
  try {
    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=pushed&direction=desc`,
      {
        headers: buildHeaders(),
        next: forceRefresh ? { revalidate: 0 } : { revalidate: 3600 },
      }
    );

    if (!res.ok) return [];
    const raw = (await res.json()) as RawGitHubRepo[];
    return raw
      .filter((r) => !r.fork && r.name.toLowerCase() !== username.toLowerCase())
      .map(normalizeRepo);
  } catch {
    return [];
  }
}

function extractImagesFromMarkdown(
  md: string,
  username: string,
  repoName: string,
  branch: string
): { url: string; caption: string; kind?: "image" | "video" }[] {
  const out: { url: string; caption: string; kind?: "image" | "video" }[] = [];
  const seen = new Set<string>();

  const toAbs = (src: string): { url: string; kind: "image" | "video" } | null => {
    const clean = src.trim().split(" ")[0];
    if (!clean || clean.startsWith("data:")) return null;
    if (/^https?:\/\/(img\.shields\.io|badge\.|github\.com\/.*\/badge)/i.test(clean)) {
      return null;
    }
    const isVid = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(clean);
    const isImg = /\.(png|jpe?g|webp|gif)(\?|$)/i.test(clean);
    if (/^https?:\/\//i.test(clean)) {
      if (isVid) return { url: clean, kind: "video" };
      if (isImg || clean.includes("githubusercontent.com")) {
        return { url: clean, kind: "image" };
      }
      return null;
    }
    const rel = clean.replace(/^\.?\//, "");
    if (/\.(mp4|webm|mov|m4v)$/i.test(rel)) {
      return {
        url: `https://raw.githubusercontent.com/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/${encodeURIComponent(branch)}/${rel}`,
        kind: "video",
      };
    }
    if (!/\.(png|jpe?g|webp|gif)$/i.test(rel)) return null;
    return {
      url: `https://raw.githubusercontent.com/${encodeURIComponent(username)}/${encodeURIComponent(repoName)}/${encodeURIComponent(branch)}/${rel}`,
      kind: "image",
    };
  };

  const mdRegex = /!\[([^\]]*)\]\(([^)]+)\)/g;
  let match: RegExpExecArray | null;
  while ((match = mdRegex.exec(md)) !== null) {
    const resolved = toAbs(match[2]);
    if (resolved && !seen.has(resolved.url)) {
      seen.add(resolved.url);
      out.push({ url: resolved.url, caption: match[1].trim() || repoName, kind: resolved.kind });
    }
  }

  const htmlRegex = /<(?:img|video|source)[^>]+src=["']([^"']+)["'][^>]*>/gi;
  while ((match = htmlRegex.exec(md)) !== null) {
    const resolved = toAbs(match[1]);
    if (resolved && !seen.has(resolved.url)) {
      seen.add(resolved.url);
      const altMatch = match[0].match(/alt=["']([^"']*)["']/i);
      out.push({ url: resolved.url, caption: altMatch?.[1]?.trim() || repoName, kind: resolved.kind });
    }
  }

  const rawVidRegex = /https?:\/\/[^\s)"'<>]+\.(?:mp4|webm|mov)(?:\?[^\s)"'<>]*)?/gi;
  while ((match = rawVidRegex.exec(md)) !== null) {
    const url = match[0];
    if (!seen.has(url)) {
      seen.add(url);
      out.push({ url, caption: `${repoName} — Demo Video`, kind: "video" });
    }
  }

  return out.slice(0, 10);
}

function extractReadableSummary(md: string): string[] {
  if (/this is a \[next\.js\]\([^)]+\) project bootstrapped/i.test(md)) {
    return [];
  }
  const withoutCode = md.replace(/```[\s\S]*?```/g, "");
  const withoutHtml = withoutCode.replace(/<[^>]+>/g, "");
  return withoutHtml
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(
      (l) =>
        l.length > 28 &&
        !l.startsWith("![") &&
        !l.startsWith("[![") &&
        !l.startsWith("#") &&
        !l.startsWith("|") &&
        !l.startsWith("-") &&
        !/next\.js documentation|deploy on vercel|create-next-app|getting started/i.test(l)
    )
    .map((l) =>
      l
        .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
        .replace(/[*_`]+/g, "")
        .trim()
    )
    .slice(0, 6);
}

export async function fetchGitHubRepoDetail(
  repoSlug: string
): Promise<GitHubRepoDetail | null> {
  const username = GITHUB_USERNAME;
  const headers = buildHeaders();
  try {
    const res = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(repoSlug)}`,
      { headers, next: { revalidate: 1800 } }
    );
    if (!res.ok) return null;

    const raw = (await res.json()) as RawGitHubRepo;
    const base = normalizeRepo(raw);
    const defaultBranch = raw.default_branch || "main";
    const previewImageUrl = `https://opengraph.githubassets.com/1/${encodeURIComponent(username)}/${encodeURIComponent(raw.name)}`;

    let extractedImages: { url: string; caption: string; kind?: "image" | "video" }[] = [];
    let readmeSummary: string[] = [];
    const detectedStack = new Set<string>();
    const detectedCapabilities = new Set<string>();
    let languagesBreakdown: { name: string; pct: number }[] = [];
    let structureHighlights: string[] = [];

    if (raw.language) detectedStack.add(raw.language);

    // Parallel inspection: README, package.json, languages, and root file structure
    const [readmeRes, pkgRes, langRes, treeRes] = await Promise.all([
      fetch(
        `https://raw.githubusercontent.com/${encodeURIComponent(username)}/${encodeURIComponent(raw.name)}/${encodeURIComponent(defaultBranch)}/README.md`,
        { next: { revalidate: 1800 } }
      ).catch(() => null),
      fetch(
        `https://raw.githubusercontent.com/${encodeURIComponent(username)}/${encodeURIComponent(raw.name)}/${encodeURIComponent(defaultBranch)}/package.json`,
        { next: { revalidate: 1800 } }
      ).catch(() => null),
      fetch(
        `https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(raw.name)}/languages`,
        { headers, next: { revalidate: 3600 } }
      ).catch(() => null),
      fetch(
        `https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(raw.name)}/contents`,
        { headers, next: { revalidate: 3600 } }
      ).catch(() => null),
    ]);

    if (readmeRes?.ok) {
      const md = await readmeRes.text();
      extractedImages = extractImagesFromMarkdown(md, username, raw.name, defaultBranch);
      readmeSummary = extractReadableSummary(md);
    }

    if (pkgRes?.ok) {
      try {
        const pkg = (await pkgRes.json()) as {
          description?: string;
          dependencies?: Record<string, string>;
          devDependencies?: Record<string, string>;
        };
        const depNames = Object.keys({
          ...(pkg.dependencies || {}),
          ...(pkg.devDependencies || {}),
        });
        for (const dep of depNames) {
          for (const [pattern, label, cap] of DEP_LABELS) {
            if (pattern.test(dep)) {
              detectedStack.add(label);
              if (cap) detectedCapabilities.add(cap);
            }
          }
        }
        if (pkg.description && !raw.description) {
          base.description = pkg.description;
        }
      } catch {
        // ignore invalid package.json
      }
    }

    if (langRes?.ok) {
      try {
        const langs = (await langRes.json()) as Record<string, number>;
        const total = Object.values(langs).reduce((a, b) => a + b, 0);
        if (total > 0) {
          languagesBreakdown = Object.entries(langs)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([name, bytes]) => ({
              name,
              pct: Math.max(1, Math.round((bytes / total) * 100)),
            }));
        }
      } catch {
        // ignore
      }
    }

    if (treeRes?.ok) {
      try {
        const entries = (await treeRes.json()) as { name: string; type: string }[];
        if (Array.isArray(entries)) {
          const names = entries.map((e) => e.name);
          if (names.includes("project.godot")) {
            detectedStack.add("Godot Engine");
            detectedCapabilities.add("Interactive game / Godot Engine build");
          }
          if (names.includes("supabase")) {
            detectedStack.add("Supabase Schema");
            detectedCapabilities.add("Database migrations & backend schema");
          }
          if (names.includes("contracts") || names.includes("hardhat.config.ts")) {
            detectedStack.add("Smart Contracts");
            detectedCapabilities.add("On-chain Solidity contract architecture");
          }
          structureHighlights = entries
            .filter((e) => !e.name.startsWith(".") && e.name !== "node_modules")
            .slice(0, 10)
            .map((e) => (e.type === "dir" ? `${e.name}/` : e.name));
        }
      } catch {
        // ignore
      }
    }

    const stackArr = Array.from(detectedStack);
    const capArr = Array.from(detectedCapabilities);
    const autoSummary =
      raw.description?.trim() ||
      (stackArr.length > 0
        ? `${raw.name} is built with ${stackArr.slice(0, 5).join(", ")}${
            base.homepage ? ` and deployed live at ${base.homepage.replace(/^https?:\/\//, "")}` : ""
          }. ${
            capArr.length > 0
              ? `Core capabilities include ${capArr.slice(0, 3).join(", ").toLowerCase()}.`
              : "All details below are analyzed automatically straight from the live GitHub repository."
          }`
        : base.description);

    return {
      ...base,
      description: raw.description?.trim() || autoSummary,
      defaultBranch,
      previewImageUrl,
      extractedImages,
      readmeSummary,
      detectedStack: stackArr,
      detectedCapabilities: capArr,
      languagesBreakdown,
      structureHighlights,
      autoSummary,
    };
  } catch {
    return null;
  }
}
