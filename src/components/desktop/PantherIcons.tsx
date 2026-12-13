"use client";

import React from "react";
import { useEra, type Era } from "./EraProvider";

// ============================================================================
// MAC OS X 10.3 PANTHER ICONS - PNG Assets
// ============================================================================
// Authentic Mac OS X 10.3 Panther PNG icons mapped to filesystem items.
// ============================================================================

interface IconProps {
  size?: number;
}

// ---------------------------------------------------------------------------
// Icon filename mapping: fsItem ID -> PNG filename in /icons/panther/
// ---------------------------------------------------------------------------

const iconMap: Record<string, string> = {
  // Core apps
  "card":           "address-book.png",
  "hobbies":        "home-folder.png",
  "top-foods":      "documents-folder.png",
  "url-shortener":  "network.png",
  "nutrition":      "documents.png",
  "work-overview":  "applications.png",
  "media-movies":   "imovie-hd.png",
  "media-tv":       "quicktime-player.png",
  "media-audiobooks": "itunes-3.png",
  "start-here":     "help.png",
  "about":          "finder.png",
  "work":           "applications-folder.png",
  "writing":        "textedit.png",
  "now":            "sherlock.png",
  "browser":        "safari.png",
  "settings":       "system-preferences.png",
  "terminal":       "terminal.png",
  "stickies":       "stickies.png",
  "contact":        "mail.png",
  "guestbook":      "textedit.png",
  "linktree":       "internet-connection.png",
  "schedule":       "ical.png",
  "ichat":          "ichat.png",
  "photo-booth":    "image-capture.png",
  "chess":          "chess.webp",
  "minesweeper":    "calculator.png",
  "github-projects":"sites-folder.png",
  "whats-new":      "desktop.png",
  "trash":          "trash-full.png",

  "saved-desks":        "desktop.png",
  "startup-archive":    "macintosh-hd.png",
  "mix-cd":             "itunes-2.png",
  "daily-minesweeper":  "daily-survey.png",
  "bake-by-sunday":     "ical.png",
  "compare-brownies":   "preview.png",
  "kitchen-timer":      "kitchen-timer.png",

  // Media
  "media":          "movies-folder.png",
  "photos":         "iphoto.png",
  "music":          "dvd-player.png",
  "videos":         "quicktime-player.png",
  "apple-music":    "itunes-3.png",

  // Work children
  "projects":       "applications.png",
  "resume":         "textedit.png",

  // Writing children
  "essays":         "documents.png",

  // Life + Health
  "life":           "macosx.png",
  "health":         "disk-utility.png",
  "whoop-dashboard":"console.png",
  "whoop-splits":   "folder.png",
  "whoop-split-arms-abs":   "generic-application.png",
  "whoop-split-back":       "generic-application.png",
  "whoop-split-chest":      "generic-application.png",
  "whoop-split-legs":       "generic-application.png",
  "whoop-split-shoulders":  "generic-application.png",
  "get-whoop":      "external-link.png",

  // Recipes
  "recipes":                "library-folder.png",
  "rye-starter":            "documents.png",
  "city-loaf-master-recipe":"documents.png",
  "strawberry-jam-honey":   "documents.png",
  "cinnamon-protein-overnight-oats": "documents.png",
  "brownies-9x13":          "documents.png",
  "high-protein-heirloom-blue-corn-tortillas": "documents.png",
  "mamas-healthy-meatballs":"documents.png",
  "parmesan-crusted-baked-chicken-tenders": "documents.png",

  // Start Here children
  "readme":         "documents.png",
  "linkedin":       "external-link.png",
  "github":         "external-link.png",

  // Secrets
  "secrets":        "smart-folder.png",
  "secrets-readme": "documents.png",
};

// Fallback icon for items not in the map
const FALLBACK_ICON = "generic-application.png";

// ---------------------------------------------------------------------------
// Icon component that renders a PNG <img>
// ---------------------------------------------------------------------------

// These five carry a gamma chunk that browsers apply to the PNG. A plain WebP
// copy would render a different tone, so they have no WebP copy.
const PNG_ONLY = new Set(["external-link.png", "folder.png", "internet-connection.png", "itunes-2.png", "quicktime-player.png"]);

function PantherIconImg({ src, size = 32, alt, loading }: { src: string; size?: number; alt?: string; loading?: "lazy" | "eager" }) {
  const webp = src.endsWith(".webp") || PNG_ONLY.has(src.split("/").pop() ?? "") ? null : src.replace(/\.png$/, ".webp");
  // Lossless WebP first (same pixels, about a third lighter), PNG as fallback.
  // display: contents keeps the <img> as the only box, so layout is unchanged.
  return (
    <picture style={{ display: "contents" }}>
      {webp && <source srcSet={webp} type="image/webp" />}
      <img
        src={src}
        alt={alt || ""}
        width={size}
        height={size}
        draggable={false}
        loading={loading}
        style={{
          width: size,
          height: size,
          objectFit: "contain",
          imageRendering: "auto",
        }}
      />
    </picture>
  );
}


// Leopard reused some older artwork, but replaced the folders, many apps and
// the Dock. Every surface resolves the same icon for a given app and era.
const leopardIcons: Record<string, string> = {
  "time-machine": "time-machine", card: "address-book", about: "finder", work: "applications-folder",
  writing: "textedit", now: "clock", trash: "trash-full", photos: "iphoto", music: "dvd-player",
  videos: "quicktime-player", "apple-music": "itunes-3", contact: "mail", guestbook: "textedit",
  health: "activity-monitor", hobbies: "home-folder", "top-foods": "documents-folder",
  recipes: "library-folder", media: "movies-folder", ichat: "ichat", "photo-booth": "photo-booth",
  chess: "chess", minesweeper: "calculator", terminal: "terminal", stickies: "stickies",
  "saved-desks": "spaces", settings: "system-preferences", browser: "safari", "start-here": "help",
  "github-projects": "folder", "whats-new": "dashboard", linktree: "network", schedule: "ical",
  "work-overview": "desktop", resume: "documents", "media-movies": "imovie-hd",
  "media-tv": "dvd", "media-audiobooks": "music-folder", "mix-cd": "cd", "whoop-splits": "folder",
  "startup-archive": "macintosh-hd", "whoop-dashboard": "disk-utility", "compare-brownies": "preview",
  "bake-by-sunday": "ical", life: "macosx", "url-shortener": "safari", essays: "documents",
  secrets: "smart-folder", "secrets-readme": "documents", readme: "documents",
};

export function getPantherIconPath(id: string, era: Era = "panther"): string {
  if (id === "time-machine" || (era === "leopard" && leopardIcons[id])) {
    return `/icons/leopard/${leopardIcons[id]}.webp`;
  }
  return `/icons/panther/${iconMap[id] || FALLBACK_ICON}`;
}

interface AppIconProps extends IconProps {
  itemId: string;
  alt?: string;
  loading?: "lazy" | "eager";
  era?: Era;
}

export function PantherIcon({ itemId, size = 32, alt = itemId, loading, era }: AppIconProps) {
  const current = useEra();
  return <PantherIconImg src={getPantherIconPath(itemId, era ?? current.era)} size={size} alt={alt} loading={loading} />;
}

export type { IconProps };
