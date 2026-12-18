import type { Metadata, Viewport } from "next";
import LinkClickTracker from "@/components/ui/LinkClickTracker";
import { Analytics } from "@vercel/analytics/react";
import JsonLd, { personSchema, websiteSchema } from "@/components/ui/JsonLd";
import { initialAppearanceScript } from "@/lib/appearance";
import "@/styles/fonts.css";
import "./globals.css";
import "@/styles/phone-home.css";
import "@/styles/board.css";
import "@/styles/board-cards.css";
import "@/styles/board-chrome.css";
import "@/styles/os.css";
import "@/styles/stickies.css";
import "@/styles/time-machine.css";
import "@/styles/recipe-print.css";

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
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initialAppearanceScript }} />
        <link rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href="/fonts/inter-latin.c940764593d0.woff2" />
        <link rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href="/fonts/marcellus-latin.be9d4883e7f4.woff2" />
        <link rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href="/fonts/space-mono-regular-latin.e0c8e616bda2.woff2" />
        <link rel="preload" as="font" type="font/woff2" crossOrigin="anonymous" href="/fonts/space-mono-bold-latin.af7cf6d2b897.woff2" />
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
