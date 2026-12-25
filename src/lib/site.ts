export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://www.mendezbuilds.xyz";

export const FUTURE_DOMAIN = "mendezbuilds.xyz";

export const GITHUB_USERNAME =
  process.env.GITHUB_USERNAME || "mendezbuilds";

export const BRAND = {
  name: "MENDEZ",
  officeLabel: "Private Office",
  ecosystem: "Mendez Empire",
  handle: "@mendezbuilds",
  location: "Lagos, Nigeria",
  timezone: "Africa/Lagos",
  tagline: "A mind for ideas. An instinct for building.",
  description:
    "Personal brand platform and holding ecosystem for Mendez — uniting Mendez Empire (HAFNIR, Empire Talent Global, MZ CLUB), live synced software builds, public trading research, modular build tutorials, essays, and media.",
};

export const PRIMARY_NAV = [
  { href: "/about", label: "Principal", index: "01" },
  { href: "/ventures", label: "Holdings", index: "02" },
  { href: "/work", label: "Archive", index: "03" },
  { href: "/trading", label: "Trading", index: "04" },
  { href: "/learn", label: "Learn", index: "05" },
  { href: "/journal", label: "Journal", index: "06" },
  { href: "/now", label: "Now", index: "07" },
] as const;

export const FULL_INDEX_NAV = [
  { href: "/", label: "Home", index: "00" },
  { href: "/about", label: "The Principal", index: "01" },
  { href: "/ventures", label: "Mendez Empire", index: "02" },
  { href: "/work", label: "Selected Archive", index: "03" },
  { href: "/trading", label: "Trading Journal", index: "04" },
  { href: "/journal", label: "Journal", index: "05" },
  { href: "/now", label: "Current Focus", index: "06" },
  { href: "/learn", label: "Learn & Courses", index: "07" },
  { href: "/media", label: "Media & Video", index: "08" },
  { href: "/contact", label: "Private Enquiries", index: "09" },
] as const;
