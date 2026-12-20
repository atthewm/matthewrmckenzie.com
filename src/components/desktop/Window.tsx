"use client";

import React, { useCallback, useRef, useEffect, useState } from "react";
import { DESKTOP_DOCK_CLEARANCE, MENU_BAR_HEIGHT, useDesktop, type WindowState } from "@/hooks/useDesktopStore";
import { fitWindow, resizeWindow } from "./windowBounds";
import { useSettings } from "@/hooks/useSettingsStore";
import { useIsMobile } from "@/hooks/useIsMobile";
import { playWindowClose, playMinimize } from "@/lib/soundEffects";

// ============================================================================
// WINDOW COMPONENT (Mac OS X 10.3 Panther Aqua)
// ============================================================================
// Brushed metal title bar with glossy gradient, rounded 10px corners,
// Aqua traffic lights with gloss highlight, soft drop shadow.
// Drag from title bar, resize from edges/corners.
// ============================================================================

interface WindowProps {
  windowState: WindowState;
  children: React.ReactNode;
}

type ResizeDirection =
  | "n" | "s" | "e" | "w"
  | "ne" | "nw" | "se" | "sw"
  | null;

const RESIZE_HANDLE_SIZE = 6;
// Local to the window's own stacking context (the window root sets a z-index),
// so this only needs to beat in-window content, not the global z-index scale.
const RESIZE_HANDLE_Z_INDEX = 10;

export function windowTabTarget(dialog: HTMLElement, backwards: boolean): HTMLElement | null {
  const focusable = dialog.querySelectorAll<HTMLElement>(
    'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])'
  );
  if (focusable.length === 0) return null;

  const active = dialog.ownerDocument.activeElement;
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  // Restored windows initially focus the dialog itself, before its first control.
  if (backwards && (active === dialog || active === first)) return last;
  if (!backwards && active === last) return first;
  return null;
}

export default function Window({ windowState, children }: WindowProps) {
  const { state, dispatch, closeWindow, minimizeWindow, toggleMaximize, focusWindow } = useDesktop();
  const { settings } = useSettings();
  const windowRef = useRef<HTMLDivElement>(null);
  const isFocused = state.focusedWindowId === windowState.id;
  const isMobile = useIsMobile();

  // Drag state
  const isDragging = useRef(false);
  const dragOffset = useRef({ x: 0, y: 0 });

  // Resize state
  const isResizing = useRef(false);
  const resizeDir = useRef<ResizeDirection>(null);
  const resizeStart = useRef({ x: 0, y: 0, winX: 0, winY: 0, winW: 0, winH: 0 });

  // Closing & minimizing animations
  const [isClosing, setIsClosing] = useState(false);
  const [isMinimizing, setIsMinimizing] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const prevMinimized = useRef(windowState.isMinimized);

  const handleWindowPointerDown = useCallback(() => {
    if (!isFocused) focusWindow(windowState.id);
  }, [isFocused, focusWindow, windowState.id]);

  // -- CLOSE (defined early so focus trap can reference it) --
  const handleClose = useCallback(() => {
    if (settings.uiSoundsEnabled) playWindowClose();
    setIsClosing(true);
    setTimeout(() => closeWindow(windowState.id), 150);
  }, [closeWindow, windowState.id, settings.uiSoundsEnabled]);

  // -- FOCUS MANAGEMENT --
  // Move DOM focus into the window when it becomes the focused window
  useEffect(() => {
    if (isFocused && windowRef.current) {
      if (!windowRef.current.contains(document.activeElement)) {
        windowRef.current.focus({ preventScroll: true });
      }
    }
  }, [isFocused]);

  // Trap Tab focus within the focused dialog window; Escape closes
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        handleClose();
        return;
      }
      if (e.key !== "Tab" || !windowRef.current) return;
      const target = windowTabTarget(windowRef.current, e.shiftKey);
      if (target) {
        e.preventDefault();
        target.focus();
      }
    },
    [handleClose]
  );

  // -- DRAG --
  const handleDragStart = useCallback(
    (e: React.PointerEvent) => {
      if (windowState.isMaximized || (e.target as Element).closest("button")) return;
      isDragging.current = true;
      dragOffset.current = { x: e.clientX - windowState.x, y: e.clientY - windowState.y };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      e.preventDefault();
    },
    [windowState.x, windowState.y, windowState.isMaximized]
  );

  const handleDragMove = useCallback(
    (e: React.PointerEvent) => {
      if (!isDragging.current) return;
      dispatch({
        type: "MOVE_WINDOW",
        payload: {
          id: windowState.id,
          ...fitWindow({
            ...windowState,
            x: e.clientX - dragOffset.current.x,
            y: e.clientY - dragOffset.current.y,
          }, window),
        },
      });
    },
    [dispatch, windowState]
  );

  const handleDragEnd = useCallback(() => { isDragging.current = false; }, []);

  // -- RESIZE --
  const handleResizeStart = useCallback(
    (e: React.PointerEvent, direction: ResizeDirection) => {
      if (windowState.isMaximized) return;
      isResizing.current = true;
      resizeDir.current = direction;
      resizeStart.current = {
        x: e.clientX, y: e.clientY,
        winX: windowState.x, winY: windowState.y,
        winW: windowState.width, winH: windowState.height,
      };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
      e.preventDefault();
      // Bubble to the root so grabbing an exposed edge also raises the window.
    },
    [windowState]
  );

  const handleResizeMove = useCallback(
    (e: PointerEvent) => {
      if (!isResizing.current || !resizeDir.current) return;
      const dx = e.clientX - resizeStart.current.x;
      const dy = e.clientY - resizeStart.current.y;
      const dir = resizeDir.current;
      const { winX: x, winY: y, winW: width, winH: height } = resizeStart.current;
      const frame = resizeWindow({ x, y, width, height }, dir, dx, dy, window);
      dispatch({ type: "RESIZE_WINDOW", payload: { id: windowState.id, ...frame } });
    },
    [dispatch, windowState.id]
  );

  const handleResizeEnd = useCallback(() => {
    isResizing.current = false;
    resizeDir.current = null;
  }, []);

  useEffect(() => {
    window.addEventListener("pointermove", handleResizeMove);
    window.addEventListener("pointerup", handleResizeEnd);
    window.addEventListener("pointercancel", handleResizeEnd);
    return () => {
      window.removeEventListener("pointermove", handleResizeMove);
      window.removeEventListener("pointerup", handleResizeEnd);
      window.removeEventListener("pointercancel", handleResizeEnd);
    };
  }, [handleResizeMove, handleResizeEnd]);

  const handleTitleDoubleClick = useCallback(() => {
    toggleMaximize(windowState.id);
  }, [toggleMaximize, windowState.id]);

  // Mobile fullscreen: push history state when maximized, pop to exit
  useEffect(() => {
    if (!isMobile || !windowState.isMaximized) return;

    // Push a state so the browser back button can exit fullscreen
    const stateKey = { ui: "fullscreen", windowId: windowState.id };
    history.pushState(stateKey, "");

    const onPopState = () => {
      // Exit fullscreen on back
      dispatch({ type: "UNMAXIMIZE_WINDOW", payload: { id: windowState.id } });
    };

    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
    };
  }, [isMobile, windowState.isMaximized, windowState.id, dispatch]);

  const handleExitFullscreen = useCallback(() => {
    dispatch({ type: "UNMAXIMIZE_WINDOW", payload: { id: windowState.id } });
    // Also go back in history to clean up the pushed state
    if (isMobile) history.back();
  }, [dispatch, windowState.id, isMobile]);

  // Genie minimize: animate out then hide
  const handleMinimize = useCallback(() => {
    if (settings.uiSoundsEnabled) playMinimize();
    setIsMinimizing(true);
    setTimeout(() => {
      setIsMinimizing(false);
      minimizeWindow(windowState.id);
    }, 350);
  }, [minimizeWindow, windowState.id, settings.uiSoundsEnabled]);

  // Detect restore (was minimized, now isn't)
  useEffect(() => {
    if (prevMinimized.current && !windowState.isMinimized) {
      setIsRestoring(true);
      const t = setTimeout(() => setIsRestoring(false), 300);
      return () => clearTimeout(t);
    }
    prevMinimized.current = windowState.isMinimized;
  }, [windowState.isMinimized]);

  if (windowState.isMinimized && !isMinimizing) return null;

  const cursorMap: Record<string, string> = {
    n: "cursor-n-resize", s: "cursor-s-resize",
    e: "cursor-e-resize", w: "cursor-w-resize",
    ne: "cursor-ne-resize", nw: "cursor-nw-resize",
    se: "cursor-se-resize", sw: "cursor-sw-resize",
  };

  // Panther Aqua shadows
  const focusedShadow = "0 14px 34px rgba(0,0,0,0.30), 0 3px 9px rgba(0,0,0,0.22)";
  const unfocusedShadow = "0 2px 12px rgba(0,0,0,0.08), 0 1px 4px rgba(0,0,0,0.04)";

  // Title bar gradient from CSS vars
  const titleBarBg = isFocused
    ? "var(--window-title-focused)"
    : "var(--window-title-unfocused)";

  return (
    <div
      ref={windowRef}
      id={windowState.id}
      data-app-id={windowState.fsItemId}
      role="dialog"
      aria-label={windowState.title}
      aria-modal={isFocused}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className={`
        os-window fixed select-none flex flex-col overflow-hidden outline-none
        ${windowState.isMaximized ? "rounded-none" : ""}
        ${isClosing ? "animate-window-close" : isMinimizing ? "animate-window-minimize" : isRestoring ? "animate-window-restore" : "animate-window-open"}
      `}
      style={{
        left: isMobile && !windowState.isMaximized
          ? Math.max(0, Math.min(windowState.x, window.innerWidth - Math.min(windowState.width, window.innerWidth - 4)))
          : windowState.x,
        top: isMobile && !windowState.isMaximized
          ? Math.max(22, Math.min(windowState.y, window.innerHeight - 120))
          : windowState.y,
        width: isMobile && !windowState.isMaximized
          ? Math.min(windowState.width, window.innerWidth - 4)
          : windowState.width,
        height: isMobile && !windowState.isMaximized
          ? Math.min(windowState.height, window.innerHeight - 94)
          : windowState.height,
        // Fit the current workspace even when restoring an older saved window.
        ...(windowState.isMaximized && !isMobile && {
          top: MENU_BAR_HEIGHT,
          left: 0,
          right: 0,
          bottom: DESKTOP_DOCK_CLEARANCE,
          width: "auto",
          height: "auto",
        }),
        zIndex: windowState.zIndex,
        borderRadius: windowState.isMaximized ? 0 : "8px 8px 5px 5px",
        boxShadow: isFocused ? focusedShadow : unfocusedShadow,
        border: `0.5px solid ${isFocused ? "rgba(0,0,0,0.35)" : "rgba(0,0,0,0.15)"}`,
      }}
      onPointerDown={handleWindowPointerDown}
    >
      {/* RESIZE HANDLES (hidden on mobile) */}
      {!windowState.isMaximized && !isMobile && (
        <>
          {(["n","s","e","w","ne","nw","se","sw"] as ResizeDirection[]).map((dir) => {
            if (!dir) return null;
            const s: React.CSSProperties = { position: "absolute", zIndex: RESIZE_HANDLE_Z_INDEX };
            if (dir.includes("n")) { s.top = 0; s.height = RESIZE_HANDLE_SIZE; }
            if (dir.includes("s")) { s.bottom = 0; s.height = RESIZE_HANDLE_SIZE; }
            if (dir.includes("e")) { s.right = 0; s.width = RESIZE_HANDLE_SIZE; }
            if (dir.includes("w")) { s.left = 0; s.width = RESIZE_HANDLE_SIZE; }
            if (dir === "n" || dir === "s") { s.left = RESIZE_HANDLE_SIZE; s.right = RESIZE_HANDLE_SIZE; }
            if (dir === "e" || dir === "w") { s.top = RESIZE_HANDLE_SIZE; s.bottom = RESIZE_HANDLE_SIZE; }
            if (dir === "ne" || dir === "nw") { s.top = 0; s.height = RESIZE_HANDLE_SIZE * 2; }
            if (dir === "se" || dir === "sw") { s.bottom = 0; s.height = RESIZE_HANDLE_SIZE * 2; }
            if (dir === "ne" || dir === "se") { s.right = 0; s.width = RESIZE_HANDLE_SIZE * 2; }
            if (dir === "nw" || dir === "sw") { s.left = 0; s.width = RESIZE_HANDLE_SIZE * 2; }
            return <div key={dir} className={cursorMap[dir]} style={s} onPointerDown={(e) => handleResizeStart(e, dir)} />;
          })}
        </>
      )}

      {/* TITLE BAR - Panther Aqua brushed metal */}
      <div
        className={`
          os-titlebar flex items-center ${isMobile ? "h-titlebar-mobile" : "h-titlebar"} px-2 shrink-0
          ${windowState.isMaximized ? "" : "cursor-grab active:cursor-grabbing"}
        `}
        style={{
          background: titleBarBg,
          borderBottom: `0.5px solid ${isFocused ? "rgba(0,0,0,0.15)" : "rgba(0,0,0,0.08)"}`,
        }}
        onPointerDown={handleDragStart}
        onPointerMove={handleDragMove}
        onPointerUp={handleDragEnd}
        onLostPointerCapture={handleDragEnd}
        onDoubleClick={handleTitleDoubleClick}
      >
        {/* Traffic lights - larger touch targets on mobile */}
        <div
          className={`flex items-center ${isMobile ? "gap-[10px]" : "gap-3"} mr-3 z-20 ${isFocused ? "" : "aqua-buttons-unfocused"}`}
        >
          <button onClick={handleClose} aria-label="Close window" className={`aqua-btn aqua-close ${isMobile ? "aqua-btn-mobile" : ""}`} />
          <button onClick={handleMinimize} aria-label="Minimize window" className={`aqua-btn aqua-minimize ${isMobile ? "aqua-btn-mobile" : ""}`} />
          <button onClick={() => toggleMaximize(windowState.id)} aria-label={windowState.isMaximized ? "Restore window" : "Maximize window"} className={`aqua-btn aqua-zoom ${isMobile ? "aqua-btn-mobile" : ""}`} />
        </div>

        {/* Title */}
        <div
          className="os-window-title flex-1 text-center text-title font-semibold truncate pointer-events-none"
          style={{
            color: isFocused ? "var(--window-title-text, rgba(0,0,0,0.85))" : "var(--window-title-text-inactive, rgba(0,0,0,0.35))",
            textShadow: isFocused ? "0 1px 0 rgba(255,255,255,0.5)" : "none",
          }}
        >
          {windowState.title}
        </div>

        {/* Exit fullscreen button on mobile */}
        {isMobile && windowState.isMaximized ? (
          <button
            onClick={handleExitFullscreen}
            className="shrink-0 text-3xs font-medium px-2 py-0.5 rounded z-20
                       hover:bg-black/5 active:bg-black/10 transition-colors"
            style={{ color: isFocused ? "rgba(0,0,0,0.6)" : "rgba(0,0,0,0.3)" }}
          >
            Exit
          </button>
        ) : (
          <div className="w-[54px]" />
        )}
      </div>

      {/* WINDOW BODY */}
      <div
        className="flex-1 overflow-auto scrollbar-thin"
        style={{
          backgroundColor: "var(--desktop-surface)",
          fontFamily: "var(--user-font-family, inherit)",
          fontSize: "var(--user-font-size, 13px)",
          lineHeight: "var(--user-line-height, 1.5)",
          color: "var(--desktop-text)",
        }}
      >
        {children}
      </div>
    </div>
  );
}
