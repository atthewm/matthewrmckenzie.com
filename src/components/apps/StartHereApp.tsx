"use client";

import React from "react";
import Link from "next/link";
import { Shelf } from "@/components/reading/Reading";
import { Building2, Compass } from "lucide-react";
import StartHereVisit from "./StartHereVisit";
import { useIsMobile } from "@/hooks/useIsMobile";
import { saveState, useDesktop } from "@/hooks/useDesktopStore";
import { findFSItem } from "@/data/fs";
import { PantherIcon } from "@/components/desktop/PantherIcons";
import { pinnedCards, STATUS_LABELS } from "./github/pinned";

// ============================================================================
// START HERE APP (Mac OS X 10.3 Panther Style)
// ============================================================================
// Welcome hub with quick-access grid + tips for navigating the desktop OS.
// ============================================================================

const quickLinks = [
  { id: "about", label: "About Me", desc: "Background and bio" },
  { id: "work", label: "Work", desc: "Resume and work overview" },
  { id: "contact", label: "Contact", desc: "Get in touch" },
  { id: "guestbook", label: "Guestbook", desc: "Leave a message" },
];

const exploreLinks = [
  { id: "photos", label: "Photos" },
  { id: "music", label: "Music" },
  { id: "recipes", label: "Recipes" },
  { id: "health", label: "Health" },
  { id: "whats-new", label: "What's New" },
  { id: "ichat", label: "iChat" },
  { id: "chess", label: "Chess" },
];

const phoneTips = [
  "Tap Search on the home screen to find a recipe or essay.",
  "Try 5 km to mi in Search to convert a distance.",
  "Use Back after each tour stop to return here.",
];

const tips = [
  "⌘+Space: Spotlight search to find anything",
  "F9: Exposé to see all open windows",
  "Right-click the desktop for quick actions",
  "Drag the desktop icons to rearrange them",
  "Try typing \"whoami\" in Terminal",
];

export default function StartHereApp() {
  const { openItem, state } = useDesktop();
  const phone = useIsMobile();
  const parent = state.windows.find(win => win.fsItemId === "start-here");

  const open = (id: string) => {
    const item = findFSItem(id);
    if (item) openItem(item);
  };

  return (
    <div className="flex flex-col h-full" style={{ background: "var(--desktop-surface)" }}>
      {/* Hero header */}
      <div className="shrink-0 px-5 pt-5 pb-3">
        <h1 className="text-[18px] font-bold" style={{ color: "var(--desktop-text)" }}>
          Welcome to McKenzie OS
        </h1>
        <p className="text-[12px] mt-1" style={{ color: "var(--desktop-text-secondary)" }}>
          {phone
            ? "Tap an app on the home screen to open it. Use Back to return."
            : "Double-click an icon to open it. Drag a window by its title bar."}
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-4" onClickCapture={event => {
        // A quick link can unmount the desktop before the debounced save runs.
        // The phone manages its own browser trail.
        if (!phone && event.target instanceof Element && event.target.closest('a[href^="/"]')) {
          saveState(state);
        }
      }}>
        <StartHereVisit open={open} parent={parent} />

        <nav aria-label="Website tools" className="grid grid-cols-2 gap-2 text-sm text-desktop-text">
          <Link prefetch={false} href="/real-estate" className="flex items-center gap-2 rounded-md border border-desktop-border px-3 py-2 min-h-11 hover:underline">
            <Building2 aria-hidden size={18} className="shrink-0"/> Real estate
          </Link>
          <Link prefetch={false} href="/travel" className="flex items-center gap-2 rounded-md border border-desktop-border px-3 py-2 min-h-11 hover:underline">
            <Compass aria-hidden size={18} className="shrink-0"/> Austin and travel
          </Link>
        </nav>
        <Shelf />
        {/* Quick access grid */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {quickLinks.map((card) => (
            <button
              key={card.id}
              onClick={() => open(card.id)}
              className="flex items-center gap-3 p-3 rounded-lg text-left
                         transition-all duration-150
                         hover:shadow-md active:scale-[0.98]"
              style={{
                background: "var(--desktop-surface-raised)",
                border: "1px solid var(--desktop-border)",
              }}
            >
              <PantherIcon itemId={card.id} size={36} />
              <div>
                <div className="text-[12px] font-semibold" style={{ color: "var(--desktop-text)" }}>
                  {card.label}
                </div>
                <div className="text-[12px] text-desktop-text-secondary dark:text-desktop-text">
                  {card.desc}
                </div>
              </div>
            </button>
          ))}
        </div>

        <section
          aria-label="Current projects"
          className="mb-4 rounded-lg border p-3"
          style={{ borderColor: "var(--desktop-border)", color: "var(--desktop-text)" }}
        >
          <h2 className="text-[13px] font-semibold">Current projects</h2>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
            {pinnedCards.map(({ name, status }) => (
              <li key={name} className="min-w-0 max-w-full break-words">
                <div className="text-[12px] font-medium">{name}</div>
                <div className="text-[11px]" style={{ color: "var(--desktop-text-secondary)" }}>
                  {STATUS_LABELS[status]}
                </div>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => open("github-projects")}
            className="mt-2 inline-flex min-h-[44px] max-w-full items-center gap-2 rounded-md
                       border px-2.5 py-1.5 text-left text-[12px] font-semibold hover:shadow-sm
                       focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              background: "var(--desktop-surface)",
              borderColor: "var(--desktop-border)",
              outlineColor: "var(--desktop-accent)",
            }}
          >
            <span aria-hidden="true" className="shrink-0">
              <PantherIcon itemId="github-projects" size={16} />
            </span>
            Open GitHub window
          </button>
        </section>

        {/* Explore row */}
        <div className="mb-4">
          <div className="text-[10px] font-semibold uppercase tracking-wider mb-2"
               style={{ color: "var(--desktop-text-secondary)" }}>
            Explore
          </div>
          <div className="flex flex-wrap gap-2">
            {exploreLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => open(link.id)}
                className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px]
                           font-medium transition-colors hover:bg-desktop-accent hover:text-white"
                style={{
                  background: "var(--desktop-surface-raised)",
                  border: "1px solid var(--desktop-border)",
                  color: "var(--desktop-text)",
                }}
              >
                <PantherIcon itemId={link.id} size={16} />
                {link.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tips */}
        <div
          className="rounded-lg p-3"
          style={{ background: "var(--desktop-bg)", border: "1px solid var(--desktop-border)" }}
        >
          <div className="text-[10px] font-semibold uppercase tracking-wider mb-1.5"
               style={{ color: "var(--desktop-text-secondary)" }}>
            Tips &amp; Shortcuts
          </div>
          {(phone ? phoneTips : tips).map((tip, i) => (
            <div key={i} className="text-[11px] py-0.5" style={{ color: "var(--desktop-text)" }}>
              {tip}
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div
        className="shrink-0 flex items-center justify-center py-1.5 border-t text-[10px]"
        style={{
          borderColor: "var(--desktop-border)",
          color: "var(--desktop-text-secondary)",
        }}
      >
        Built with Next.js • Deployed on Vercel • View source on GitHub
      </div>
    </div>
  );
}
