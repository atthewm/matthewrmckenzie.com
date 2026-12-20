"use client";

import React, { useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { findFSItem, type FSItem } from "@/data/fs";
import { useDesktop } from "@/hooks/useDesktopStore";
import { trackLink } from "@/lib/analytics";
import { useOwnerSession } from "@/hooks/useOwnerSession";
import WindowContent from "./WindowContent";
import BoardView from "@/components/board/BoardView";
import { directPhoneEntry } from "./phoneHistory";
import { usePhoneNavigation } from "./usePhoneNavigation";
import HomeIntro from "@/components/home/HomeIntro";

// ============================================================================
// MOBILE VIEW
// ============================================================================
// Phone layout: a home screen of apps, and each opened item full screen. The
// home screen is PhoneHome, the same markup the server paints first.
// Shares the desktop store, so anything that calls openItem (Spotlight, Start
// Here, folder lists, ?open= links) shows up here. Back closes the top window.
// ============================================================================

interface MobileViewProps {
  contentMap: Record<string, string>;
  firstPaint: boolean;
}

export default function MobileView({ contentMap, firstPaint }: MobileViewProps) {
  const { state, openItem, dispatch } = useDesktop();
  const { owner } = useOwnerSession();
  const startedRef = useRef(false);
  const [ready, setReady] = useState(false);

  // Start every phone visit on the home screen; honor ?open=<id> deep links.
  useLayoutEffect(() => {
    if (firstPaint || startedRef.current) return;
    startedRef.current = true;
    setReady(true);
    dispatch({ type: "CLOSE_ALL_WINDOWS" });
    const id = new URLSearchParams(window.location.search).get("open");
    const item = id ? findFSItem(id) : undefined;
    // Owner-only apps cannot be opened by link.
    if (item && !item.ownerOnly) {
      openItem(item);
      // Leave OAuth outcomes for the dashboard to consume after it opens.
      const url = new URL(window.location.href);
      url.searchParams.delete("open");
      window.history.replaceState(directPhoneEntry(item.id), "", url.toString());
    }
  }, [firstPaint, dispatch, openItem]);

  const top = useMemo(
    () =>
      [...state.windows]
        .filter((w) => !w.isMinimized)
        .sort((a, b) => b.zIndex - a.zIndex)[0],
    [state.windows],
  );
  const currentItem = top ? findFSItem(top.fsItemId) : undefined;

  const { back, goBack, startTrail } = usePhoneNavigation(ready, top);

  function open(item: FSItem) {
    if (item.type === "link" && item.href) {
      trackLink(item.href);
      window.open(item.href, "_blank", "noopener,noreferrer");
      return;
    }
    if (!top) startTrail(item.id);
    openItem(item);
  }

  const deskWindows = state.deskWindowIds?.includes(top?.id ?? "")
    ? state.windows.filter(w => state.deskWindowIds?.includes(w.id)) : [];

  if (ready && top && currentItem) {
    return (
      <main aria-label={currentItem.name} className="fixed inset-0 bg-desktop-surface flex flex-col z-50 safe-area-bottom"
        onKeyDown={event => {
          if (event.key === "Escape" && !event.defaultPrevented && !event.nativeEvent.isComposing &&
              !(event.target as HTMLElement).closest("dialog, select, input, textarea, [contenteditable]")) {
            event.preventDefault();
            goBack();
          }
        }}>
        <div className="os-mobile-bar flex items-center h-12 px-2 border-b border-desktop-border shrink-0 safe-area-top">
          <button
            ref={back}
            onClick={goBack}
            className="flex items-center gap-1 text-desktop-accent text-sm px-2 py-2"
            aria-label="Go back"
          >
            <ArrowLeft size={18} />
            Back
          </button>
          <h1 className="flex-1 text-center text-sm font-semibold text-desktop-text truncate px-2">
            {currentItem.name}
          </h1>
          {deskWindows.length > 1 ? (
            <label className="relative flex items-center justify-center min-h-11 min-w-12 text-xs font-medium text-desktop-accent px-2 focus-within:outline">
              Switch
              <select aria-label="Switch desk window" value={top.id}
                className="absolute inset-0 opacity-0 w-full h-full"
                onChange={event => dispatch({ type: "RESTORE_WINDOW", payload: { id: event.target.value } })}>
                {deskWindows.map(w => <option key={w.id} value={w.id}>{w.title}</option>)}
              </select>
            </label>
          ) : <div className="w-16" />}
        </div>
        <div className={`flex-1 overscroll-contain ${currentItem.type === "folder" ? "overflow-hidden" : "overflow-auto"}`}>
          {currentItem.type === "folder" ? (
            <BoardView item={currentItem} contentMap={contentMap} onOpen={open} />
          ) : (
            <WindowContent windowState={top} contentMap={contentMap} />
          )}
        </div>
      </main>
    );
  }

  return <HomeIntro owner={owner} onOpen={firstPaint ? undefined : open} />;
}
