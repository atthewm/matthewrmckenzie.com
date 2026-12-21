"use client";

import React, { useRef, useEffect, useState, useCallback } from "react";
import { useSettings } from "@/hooks/useSettingsStore";
import { useWorkspaceOption } from "./workspaceOptions";
import { getZenTheme } from "@/config/themes";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useEra } from "./EraProvider";
import { Volume2, VolumeX } from "lucide-react";

// ============================================================================
// ZEN BACKGROUND
// ============================================================================
// Renders either the current era’s wallpaper or an ambient video loop.
// - Desktop: <video> with WebM (VP9) primary + MP4 fallback
// - Mobile: static portrait image (no video to save data/battery)
// - prefers-reduced-motion: uses poster image instead of video
// - Sound toggle: muted by default, user can unmute after interaction
// - Crossfade transitions when switching themes
// - Only one audio source plays at a time (keyed by theme id)
// ============================================================================

const SOUND_PREF_KEY = "mmck-bg-sound";

export default function ZenBackground() {
  const { settings, updateSettings } = useSettings();
  const isMobile = useIsMobile();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [fadeKey, setFadeKey] = useState(settings.zenThemeId);
  const [fading, setFading] = useState(false);
  const prevThemeRef = useRef(settings.zenThemeId);
  const [videoError, setVideoError] = useState(false);

  // Detect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  // Load sound preference from localStorage
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = localStorage.getItem(SOUND_PREF_KEY);
      if (saved === "true") setSoundEnabled(true);
    } catch {
      // ignore
    }
  }, []);

  // Crossfade when theme changes
  useEffect(() => {
    if (prevThemeRef.current !== settings.zenThemeId) {
      setFading(true);
      setVideoError(false);
      const timer = setTimeout(() => {
        setFadeKey(settings.zenThemeId);
        prevThemeRef.current = settings.zenThemeId;
        setFading(false);
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [settings.zenThemeId]);

  // Sync video muted state & ensure only one audio source plays
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.muted = !soundEnabled;
    }
  }, [soundEnabled, fadeKey]);

  // Sync ambient volume
  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = settings.ambientVolume / 100;
    }
  }, [settings.ambientVolume, fadeKey]);

  // Toggle sound & persist
  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SOUND_PREF_KEY, String(next));
      } catch {
        // ignore
      }
      if (!settings.userHasInteracted) {
        updateSettings({ userHasInteracted: true });
      }
      return next;
    });
  }, [settings.userHasInteracted, updateSettings]);

  const activeTheme = getZenTheme(fadeKey);
  const isDefault =
    !activeTheme ||
    activeTheme.id === "default" ||
    (!activeTheme.videoWebm && !activeTheme.videoMp4);
  const lowData = useWorkspaceOption("low-data");
  const useStatic = lowData || isMobile || prefersReducedMotion || settings.reduceMotion;
  const hasVideo = !!activeTheme?.videoWebm || !!activeTheme?.videoMp4;

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Layer: either gradient or video/image */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{ opacity: fading ? 0 : 1 }}
      >
        {isDefault || lowData ? (
          <EraWallpaper still={useStatic} />
        ) : useStatic || videoError ? (
          /* Mobile / reduced-motion / video-error: static image */
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${
                isMobile && activeTheme!.mobilePoster
                  ? activeTheme!.mobilePoster
                  : activeTheme!.poster
              })`,
            }}
            role="img"
            aria-label={`${activeTheme!.name} background`}
          />
        ) : (
          /* Desktop: video loop with WebM primary + MP4 fallback */
          <video
            ref={videoRef}
            key={activeTheme!.id}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            poster={activeTheme!.poster}
            className="absolute inset-0 w-full h-full object-cover"
            aria-label={`${activeTheme!.name} ambient video background`}
            onError={() => setVideoError(true)}
          >
            {activeTheme!.videoWebm && (
              <source src={activeTheme!.videoWebm} type="video/webm" />
            )}
            {activeTheme!.videoMp4 && (
              <source src={activeTheme!.videoMp4} type="video/mp4" />
            )}
          </video>
        )}
      </div>

      {/* Dim overlay */}
      {settings.backgroundDim > 0 && (
        <div
          className="absolute inset-0 bg-black transition-opacity duration-500"
          style={{ opacity: settings.backgroundDim / 100 }}
        />
      )}

      {/* Blur overlay */}
      {settings.backgroundBlur > 0 && (
        <div
          className="absolute inset-0 transition-[backdrop-filter] duration-500"
          style={{ backdropFilter: `blur(${settings.backgroundBlur}px)` }}
        />
      )}

      {/* Sound toggle: only show when video theme is active on desktop */}
      {!isDefault && !useStatic && hasVideo && !videoError && (
        <button
          onClick={toggleSound}
          className="absolute bottom-2 right-2 z-10 p-1.5 rounded-full
                     bg-black/30 hover:bg-black/50 backdrop-blur-sm
                     text-white/70 hover:text-white transition-all
                     focus:outline-none focus:ring-2 focus:ring-white/50"
          aria-label={soundEnabled ? "Mute background audio" : "Unmute background audio"}
          title={soundEnabled ? "Mute" : "Unmute"}
        >
          {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
        </button>
      )}
    </div>
  );
}

function EraWallpaper({ still }: { still: boolean }) {
  const { era } = useEra();
  const [failed, setFailed] = useState(false);
  return (
    <div className="os-wallpaper" aria-hidden="true">
      {era === "panther" && !still && !failed && (
        <video autoPlay muted loop playsInline poster="/eras/panther.webp"
          src="/eras/panther.mp4" onError={() => setFailed(true)} />
      )}
    </div>
  );
}
