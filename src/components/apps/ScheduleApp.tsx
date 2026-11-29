"use client";

import React, { useEffect } from "react";
import { profile } from "@/config/profile";
import { handOffToBrowser } from "@/lib/browserStore";
import { useDesktop } from "@/hooks/useDesktopStore";

// ============================================================================
// SCHEDULE APP - Opens the calendar in the in-OS Browser
// ============================================================================
// Schedule has no screen of its own. It hands the calendar to the Browser and
// closes its own window, so the next Schedule open starts fresh and Back on a
// phone returns to the launcher instead of an empty Schedule screen.
// ============================================================================

export default function ScheduleApp() {
  const { state, dispatch } = useDesktop();
  const ownWindowId = state.windows.find((w) => w.fsItemId === "schedule")?.id;

  useEffect(() => {
    if (!ownWindowId) return;
    handOffToBrowser(dispatch, ownWindowId, profile.scheduleUrl, "Schedule");
  }, [dispatch, ownWindowId]);

  return (
    <div className="flex items-center justify-center h-full text-[11px] text-desktop-text-secondary">
      Opening Schedule in Browser...
    </div>
  );
}
