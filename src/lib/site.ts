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
  email: "mendez@mendezbuilds.xyz",
  generalEmail: "hello@mendezbuilds.xyz",
  officeEmail: "office@mendezbuilds.xyz",
  location: "Lagos, Nigeria",
  timezone: "Africa/Lagos",
  tagline: "A mind for ideas. An instinct for building.",
  description:
    "A mind for ideas. An instinct for building. Ventures, software, markets, tutorials, and Mendez Empire.",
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
  { href: "/motion", label: "Motion & Films", index: "09" },
  { href: "/services", label: "Client Services", index: "10" },
  { href: "/contact", label: "Private Enquiries", index: "11" },
] as const;
