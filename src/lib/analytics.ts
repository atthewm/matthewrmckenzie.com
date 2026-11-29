// ============================================================================
// ANALYTICS: Vercel Analytics + custom event tracking
// ============================================================================
// Uses Vercel Analytics (already loaded via <Analytics /> in layout).
// The track() function sends custom events to Vercel's dashboard.
// ============================================================================

import { track } from "@vercel/analytics/react";

export function trackPageView(path: string) {
  if (typeof window === "undefined") return;
  // Vercel Analytics handles page views automatically via the <Analytics /> component.
  // This function exists for any manual page view tracking needs.
  if (process.env.NODE_ENV === "development") {
    console.log(`[analytics] pageview: ${path}`);
  }
}

export function trackEvent(name: string, data?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  try {
    track(name, data as Record<string, string | number | boolean>);
  } catch {
    // Silently fail if analytics is not available
  }
  if (process.env.NODE_ENV === "development") {
    console.log(`[analytics] event: ${name}`, data);
  }
}

// ---------------------------------------------------------------------------
// Link events: contact links, the vCard and profile links
// ---------------------------------------------------------------------------

export interface LinkEvent {
  event: "contact_link_clicked" | "vcard_downloaded" | "profile_link_clicked";
  data: Record<string, string>;
}

const PROFILE_SITES: ReadonlyArray<readonly [domain: string, site: string]> = [
  ["linkedin.com", "linkedin"],
  ["github.com", "github"],
  ["instagram.com", "instagram"],
  ["menloequities.com", "menlo"],
  ["mckm.at", "mckm"],
];

const isHost = (host: string, domain: string) => host === domain || host.endsWith("." + domain);

/**
 * Which goal, if any, a link stands for. The result names the kind of link
 * only: an email address or phone number never goes into an event.
 */
export function classifyLink(href: string, origin: string): LinkEvent | null {
  let url: URL;
  try {
    url = new URL(href, origin);
  } catch {
    return null;
  }
  if (url.protocol === "mailto:") return { event: "contact_link_clicked", data: { kind: "email" } };
  if (url.protocol === "tel:") return { event: "contact_link_clicked", data: { kind: "phone" } };
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.origin === origin) {
    return url.pathname === "/card/vcard" ? { event: "vcard_downloaded", data: {} } : null;
  }
  const host = url.hostname.toLowerCase();
  if (isHost(host, "cal.com")) return { event: "contact_link_clicked", data: { kind: "schedule" } };
  const profile = PROFILE_SITES.find(([domain]) => isHost(host, domain));
  return profile ? { event: "profile_link_clicked", data: { site: profile[1] } } : null;
}

/** Send the event for a followed link, with the page it was followed from. */
export function trackLink(href: string) {
  if (typeof window === "undefined") return;
  const hit = classifyLink(href, window.location.origin);
  if (hit) trackEvent(hit.event, { ...hit.data, path: window.location.pathname });
}
