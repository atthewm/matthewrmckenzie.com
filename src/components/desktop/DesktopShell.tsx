"use client";

import React, { useState, useEffect, useCallback, useRef, useLayoutEffect } from "react";
import EraProvider from "./EraProvider";
import { loadSettings } from "@/hooks/useSettingsStore";
import DesktopProvider from "./DesktopProvider";
import SettingsProvider from "./SettingsProvider";
import Desktop from "./Desktop";
import KitchenTimersProvider from "@/components/kitchen/KitchenTimersProvider";
import MobileView from "./MobileView";
import { useViewport } from "@/hooks/useIsMobile";
import Screensaver from "./Screensaver";
import { playStartupChime } from "@/lib/startupChime";
import { playShutdown } from "@/lib/soundEffects";
import { ShutdownProvider } from "./ShutdownContext";

// ============================================================================
// BOOT SEQUENCE (Retro Mac Startup)
// ============================================================================
// Classic Macintosh-style boot: gray screen -> happy Mac icon -> progress bar
// -> fade into desktop. Runs once per session.
// ============================================================================

function BootSequence({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState<"chime" | "icon" | "progress" | "fade">("chime");
  const [progress, setProgress] = useState(0);
  const chimePlayed = useRef(false);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase("icon"), 400);
    const t2 = setTimeout(() => setPhase("progress"), 1200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  useEffect(() => {
    if (phase !== "progress") return;
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setPhase("fade");
          setTimeout(onComplete, 400);
          return 100;
        }
        return p + 4;
      });
    }, 30);
    return () => clearInterval(interval);
  }, [phase, onComplete]);

  return (
    <div
      className={`boot-sequence fixed inset-0 z-boot flex flex-col items-center justify-center ${
        phase === "fade" ? "opacity-0" : "opacity-100"
      }`}
      style={{
        background: "#e8e8e8",
        transition: "opacity 0.4s ease",
      }}
    >
      {/* The chime never starts on its own. It plays once, on a real press. */}
      <button
        type="button"
        className="boot-chime"
        onClick={(event) => {
          if (!event.nativeEvent.isTrusted || chimePlayed.current) return;
          chimePlayed.current = true;
          playStartupChime();
        }}
      >
        Play startup sound
      </button>
      {/* Happy Mac icon */}
      <div
        style={{
          opacity: phase === "chime" ? 0 : 1,
          transition: "opacity 0.3s ease",
        }}
      >
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <rect x="12" y="4" width="40" height="48" rx="4" stroke="#333" strokeWidth="2.5" fill="none" />
          <rect x="16" y="8" width="32" height="28" rx="2" fill="#333" />
          <circle cx="26" cy="19" r="2" fill="#e8e8e8" />
          <circle cx="38" cy="19" r="2" fill="#e8e8e8" />
          <path d="M26 27 C28 31, 36 31, 38 27" stroke="#e8e8e8" strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <rect x="24" y="40" width="16" height="3" rx="1" fill="#333" />
          <rect x="8" y="52" width="48" height="4" rx="2" fill="#333" />
          <line x1="20" y1="56" x2="44" y2="56" stroke="#333" strokeWidth="2" />
        </svg>
      </div>

      <p
        style={{
          marginTop: "16px",
          fontSize: "11px",
          fontWeight: 500,
          letterSpacing: "0.12em",
          textTransform: "uppercase" as const,
          color: "#666",
          opacity: phase === "chime" ? 0 : 1,
          transition: "opacity 0.3s ease",
        }}
      >
        McKenzie OS
      </p>

      {/* Progress bar */}
      <div
        style={{
          marginTop: "24px",
          opacity: phase === "progress" || phase === "fade" ? 1 : 0,
          transition: "opacity 0.2s ease",
        }}
      >
        <div
          style={{
            width: "200px",
            height: "10px",
            borderRadius: "2px",
            border: "1px solid #999",
            background: "#d4d4d4",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${progress}%`,
              background: "repeating-linear-gradient(120deg, #fff3 0 5px, transparent 5px 10px), linear-gradient(#b6ecff, #1576dd 56%, #70c7ff)",
              borderRadius: "1px",
              transition: "width 0.075s linear",
            }}
          />
        </div>
        <p style={{ fontSize: "9px", textAlign: "center", marginTop: "6px", color: "#888" }}>
          {progress < 30 ? "Loading system..." : progress < 70 ? "Preparing desktop..." : "Welcome to McKenzie OS"}
        </p>
      </div>
    </div>
  );
}

// ============================================================================
// SHUTDOWN SEQUENCE
// ============================================================================
// Fades to black with "It is now safe to turn off your computer" then reboots.
// ============================================================================

function ShutdownSequence({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState<"fadeOut" | "black" | "reboot">("fadeOut");

  useEffect(() => {
    playShutdown();
    const t1 = setTimeout(() => setPhase("black"), 800);
    const t2 = setTimeout(() => setPhase("reboot"), 3500);
    const t3 = setTimeout(() => onComplete(), 4000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onComplete]);

  return (
    <div
      className="fixed inset-0 z-shutdown flex flex-col items-center justify-center"
      style={{
        background: phase === "fadeOut" ? "rgba(0,0,0,0)" : "#000",
        transition: "background 0.8s ease",
      }}
    >
      {phase === "black" && (
        <div className="text-center animate-fade-in">
          <p style={{ color: "#666", fontSize: "14px", fontWeight: 500 }}>
            It is now safe to turn off your computer.
          </p>
          <p style={{ color: "#444", fontSize: "11px", marginTop: "12px" }}>
            Restarting...
          </p>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// DESKTOP SHELL
// ============================================================================
// Top-level client component that decides between desktop and mobile views.
// A single server-rendered launcher becomes interactive in place on phones.
// Only mount browser-specific desktop code after restoring local state.
// ============================================================================

interface DesktopShellProps {
  contentMap: Record<string, string>;
}

const BOOT_SESSION_KEY = "mmck-booted";

export default function DesktopShell({ contentMap }: DesktopShellProps) {
  const [booting, setBooting] = useState(false);
  const [shuttingDown, setShuttingDown] = useState(false);
  // Null on the server and during hydration: the static first paint already
  // has the right layout for this screen (see HomeIntro).
  const viewport = useViewport();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Skip boot for reduced-motion preference or repeat visits
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!prefersReducedMotion && !loadSettings()?.reduceMotion && !sessionStorage.getItem(BOOT_SESSION_KEY)) {
      setBooting(true);
    }
  }, []);

  const handleBootComplete = useCallback(() => {
    sessionStorage.setItem(BOOT_SESSION_KEY, "1");
    setBooting(false);
  }, []);

  const handleShutdown = useCallback(() => {
    setShuttingDown(true);
  }, []);

  const handleShutdownComplete = useCallback(() => {
    setShuttingDown(false);
    sessionStorage.removeItem(BOOT_SESSION_KEY);
    setBooting(true);
  }, []);

  const firstPaint = !mounted || viewport === null;
  const desktop = !firstPaint && viewport === "desktop";

  return (
    <ShutdownProvider value={handleShutdown}>
      <DesktopProvider>
        <SettingsProvider>
          {!firstPaint && <ReadyWorkspace />}
          {booting && desktop && <BootSequence onComplete={handleBootComplete} />}
          {shuttingDown && <ShutdownSequence onComplete={handleShutdownComplete} />}
          {!firstPaint && <Screensaver />}
          <KitchenTimersProvider>
            <EraProvider>
              {desktop
                ? <Desktop contentMap={contentMap} />
                : <MobileView contentMap={contentMap} firstPaint={firstPaint} />}
            </EraProvider>
          </KitchenTimersProvider>
        </SettingsProvider>
      </DesktopProvider>
    </ShutdownProvider>
  );
}

/** Signal that the interactive workspace has mounted. */
function ReadyWorkspace() {
  useLayoutEffect(() => {
    document.documentElement.dataset.desktopReady = "true";
    return () => { delete document.documentElement.dataset.desktopReady; };
  }, []);
  return null;
}
