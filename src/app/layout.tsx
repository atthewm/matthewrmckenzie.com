import type { Metadata, Viewport } from "next";
import { Inter, Marcellus, Space_Mono } from "next/font/google";
import LinkClickTracker from "@/components/ui/LinkClickTracker";
import { Analytics } from "@vercel/analytics/react";
import JsonLd, { personSchema, websiteSchema } from "@/components/ui/JsonLd";
import { initialAppearanceScript } from "@/lib/appearance";
import "./globals.css";
import "@/styles/phone-home.css";
import "@/styles/board.css";
import "@/styles/board-cards.css";
import "@/styles/board-chrome.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  weight: ["400", "500", "600", "700"],
});

const marcellus = Marcellus({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-display",
  weight: "400",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-mono",
  weight: ["400", "700"],
});

// ============================================================================
// ROOT LAYOUT
// ============================================================================

export const metadata: Metadata = {
  metadataBase: new URL("https://matthewrmckenzie.com"),
  title: {
    default: "Matthew McKenzie | Capital Formation, Menlo Equities",
    template: "%s | Matthew McKenzie",
  },
  description:
    "Matthew McKenzie leads private wealth capital formation at Menlo Equities in Austin. Read his writing, explore his work, or visit his kitchen notebook.",
  keywords: [
    "Matthew McKenzie",
    "capital formation",
    "private wealth",
    "investor relations",
    "real estate",
    "alternative investments",
    "Menlo Equities",
    "family office",
    "registered investment advisors",
    "UHNW investors",
    "Austin",
  ],
  authors: [{ name: "Matthew McKenzie" }],
  creator: "Matthew McKenzie",
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://matthewrmckenzie.com",
    siteName: "Matthew McKenzie",
    title: "Matthew McKenzie | Capital Formation, Menlo Equities",
    description:
      "Senior Vice President, Capital Formation at Menlo Equities. Private wealth, family offices, and RIAs.",
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Matthew McKenzie | Capital Formation, Menlo Equities",
    description:
      "Senior Vice President, Capital Formation at Menlo Equities. Private wealth, family offices, and RIAs.",
    images: ["/opengraph-image"],
  },
  // No canonical here: each route sets its own (the home page in page.tsx), so
  // a route that forgets one never inherits the home page URL.
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e2e6e8" },
    { media: "(prefers-color-scheme: dark)", color: "#1c2329" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${marcellus.variable} ${spaceMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initialAppearanceScript }} />
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/icons/apple-touch-icon.png" />
        <link rel="alternate" type="application/rss+xml" title="Matthew McKenzie" href="/feed.xml" />
        <link rel="alternate" type="text/plain" title="LLM Context" href="/llms.txt" />
      </head>
      <body className="antialiased">
        <JsonLd data={personSchema} />
        <JsonLd data={websiteSchema} />
        {children}
        <Analytics />
        <LinkClickTracker />
      </body>
    </html>
  );
}
