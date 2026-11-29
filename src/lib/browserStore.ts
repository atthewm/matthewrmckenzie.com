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
 * For an app with no screen of its own (Schedule): close that app's window,
 * then open the address in the Browser. Closing first lets the Browser take
 * the spot a direct open would get, and leaves no empty window behind.
 */
export function handOffToBrowser(
  dispatch: Dispatch<DesktopAction>,
  ownWindowId: string,
  url: string,
  title?: string
) {
  dispatch({ type: "CLOSE_WINDOW", payload: { id: ownWindowId } });
  openBrowserWindow(dispatch, url, title);
}

/**
 * The returned function keeps its identity between renders, so an effect or
 * a memo that depends on it does not run again on every desktop state change.
 */
export function useOpenInBrowser() {
  const { dispatch } = useDesktop();

  return useCallback(
    (url: string, title?: string) => openBrowserWindow(dispatch, url, title),
    [dispatch]
  );
}
