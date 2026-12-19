"use client";

import React, { useLayoutEffect, useRef, useState } from "react";
import { fitWindow } from "./windowBounds";
import { useDesktop } from "@/hooks/useDesktopStore";
import Window from "./Window";
import WindowContent from "./WindowContent";

// ============================================================================
// WINDOW MANAGER
// ============================================================================
// Renders all open (non-minimized) windows.
// ============================================================================

interface WindowManagerProps {
  contentMap: Record<string, string>;
}

export default function WindowManager({ contentMap }: WindowManagerProps) {
  const { state } = useDesktop();
  const [screen, setScreen] = useState(() => ({ innerWidth: window.innerWidth, innerHeight: window.innerHeight }));
  const openers = useRef(new Map<string, HTMLElement>());
  const previous = useRef<string | null>(null);

  useLayoutEffect(() => {
    function resize() {
      setScreen({ innerWidth: window.innerWidth, innerHeight: window.innerHeight });
    }
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  // Remember the launcher before the dialog moves focus. A second window
  // should take focus on close if one is still visible.
  useLayoutEffect(() => {
    const front = state.focusedWindowId;
    const last = previous.current;
    const active = document.activeElement;
    if (front && front !== last) {
      const app = state.windows.find(w => w.id === front)?.fsItemId;
      const button = active instanceof HTMLElement && active.matches(".dock-app, .desktop-alias, #spotlight-trigger")
        ? active
        : app && document.querySelector<HTMLElement>(`[data-dock-item="${CSS.escape(app)}"]`);
      if (button && (!openers.current.has(front) || button === active)) openers.current.set(front, button);
    }
    if (last && !state.windows.some(w => w.id === last && !w.isMinimized)) {
      const opener = openers.current.get(last);
      if (opener?.isConnected && !state.windows.some(w => !w.isMinimized)) {
        opener.focus({ preventScroll: true });
      }
      openers.current.delete(last);
    }
    previous.current = front;
  }, [state.focusedWindowId, state.windows]);

  return (
    <>
      {state.windows.map((win) => (
        <Window key={win.id} windowState={win.isMaximized ? win : { ...win, ...fitWindow(win, screen) }}>
          <WindowContent windowState={win} contentMap={contentMap} />
        </Window>
      ))}
    </>
  );
}
