"use client";

import { useEffect } from "react";
import { trackLink } from "@/lib/analytics";

// ============================================================================
// LINK CLICK TRACKER (Client Component)
// ============================================================================
// One listener for the whole site. When a visitor follows a contact link
// (email, phone, calendar), saves the vCard, or opens a profile link, it
// sends a Vercel Analytics event that says which kind, never the address.
// Mounted once in the root layout; renders nothing.
// ============================================================================

export default function LinkClickTracker() {
  useEffect(() => {
    function onClick(event: MouseEvent) {
      const target = event.target instanceof Element ? event.target.closest("a[href]") : null;
      const href = target?.getAttribute("href");
      if (href) trackLink(href);
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
