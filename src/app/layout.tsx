import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Plus_Jakarta_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ScrollProgress from "@/components/ScrollProgress";
import BrandPreloader from "@/components/BrandPreloader";
import CommandTerminal from "@/components/CommandTerminal";
import SentinelAgent from "@/components/SentinelAgent";
import LiveChatWidget from "@/components/LiveChatWidget";
import { BRAND, SITE_URL } from "@/lib/site";
import { getSiteSettings } from "@/lib/supabase";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  interactiveWidget: "resizes-content",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${BRAND.name} — Personal Brand & Private Office`,
    template: `%s | ${BRAND.name}`,
  },
  description: BRAND.description,
  keywords: [
    "Mendez",
    "Mendez Empire",
    "HAFNIR",
    "Empire Talent Global",
    "MZ CLUB",
    "Entrepreneur",
    "Web3",
    "AI",
    "Software",
    "Financial Markets",
    "Lagos",
  ],
  authors: [{ name: "Mendez" }],
  creator: "Mendez",
  openGraph: {
    title: `${BRAND.name} — Personal Brand & Private Office`,
    description: BRAND.description,
    url: SITE_URL,
    siteName: BRAND.name,
    images: [{ url: "/images/og-banner.jpg", width: 1200, height: 675, alt: BRAND.name }],
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — Personal Brand & Private Office`,
    description: BRAND.description,
    creator: BRAND.handle,
    images: ["/images/og-banner.jpg"],
  },
  robots: { index: true, follow: true },
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const settings = await getSiteSettings();

  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${plusJakarta.variable} ${ibmPlexMono.variable}`}
    >
      <body>
        <BrandPreloader />
        <ScrollProgress />
        <div id="site-canvas" style={{ position: "relative", minHeight: "100vh", display: "flex", flexDirection: "column" }}>
          <Header socials={settings.socials} />
          <main style={{ flex: 1 }}>{children}</main>
          <Footer socials={settings.socials} />
          <SentinelAgent />
          <LiveChatWidget />
        </div>
        <CommandTerminal />
      </body>
    </html>
  );
}
