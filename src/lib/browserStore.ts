// ============================================================================
// BROWSER URL STORE
// ============================================================================
// Lightweight external store for cross-app communication. When an app wants
// to open a URL in the in-OS Browser window, it calls the function from
// useOpenInBrowser(), which sets the URL and opens or focuses the Browser
// window. The BrowserApp subscribes via useSyncExternalStore to pick up URL
// changes.
// ============================================================================

import { useCallback, useSyncExternalStore, type Dispatch } from "react";
import { findFSItem } from "@/data/fs";
import { useDesktop, type DesktopAction } from "@/hooks/useDesktopStore";
import { trackLink } from "@/lib/analytics";

// ---------------------------------------------------------------------------
// Store state
// ---------------------------------------------------------------------------

interface BrowserState {
  url: string;
  title: string;
}

let state: BrowserState = { url: "", title: "" };
let listeners: Array<() => void> = [];

function emitChange() {
  for (const listener of listeners) {
    listener();
  }
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export function setBrowserUrl(url: string, title?: string) {
  state = { url, title: title || "" };
  emitChange();
}

export function getBrowserState(): BrowserState {
  return state;
}

export function subscribeBrowser(listener: () => void): () => void {
  listeners = [...listeners, listener];
  return () => {
    listeners = listeners.filter((l) => l !== listener);
  };
}

// ---------------------------------------------------------------------------
// React hook
// ---------------------------------------------------------------------------

export function useBrowserUrl(): BrowserState {
  return useSyncExternalStore(subscribeBrowser, getBrowserState, getBrowserState);
}

// ---------------------------------------------------------------------------
// Open a URL in the in-OS Browser window
// ---------------------------------------------------------------------------

/**
 * Sets the address and opens or focuses the Browser window. One app opening
 * the Browser is a followed link, not a second app open: the event, if the
 * address is a contact or profile link, comes from trackLink.
 */
export function openBrowserWindow(dispatch: Dispatch<DesktopAction>, url: string, title?: string) {
  setBrowserUrl(url, title);
  const browserItem = findFSItem("browser");
  if (browserItem) {
    dispatch({ type: "OPEN_WINDOW", payload: { fsItem: browserItem } });
  }
  trackLink(url);
}

/**
 * The returned function keeps its identity between renders. The Schedule app
 * calls it from an effect; a new function on every render made that effect
 * run again each time the desktop state changed.
 */
export function useOpenInBrowser() {
  const { dispatch } = useDesktop();

  return useCallback(
    (url: string, title?: string) => openBrowserWindow(dispatch, url, title),
    [dispatch]
  );
}
