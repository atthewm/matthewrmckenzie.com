"use client";

import { useSyncExternalStore } from "react";

type Option = "quiet" | "low-data";
const eventName = "mrm-workspace-options";
const memory = new Map<Option, boolean>();
const store = (key: Option) => key === "quiet" ? sessionStorage : localStorage;
function read(key: Option) {
  if (memory.has(key)) return memory.get(key)!;
  try { return store(key).getItem("mrm." + key) === "on"; } catch { return false; }
}
function subscribe(refresh: () => void) {
  window.addEventListener(eventName, refresh);
  window.addEventListener("storage", refresh);
  return () => {
    window.removeEventListener(eventName, refresh);
    window.removeEventListener("storage", refresh);
  };
}
export function useWorkspaceOption(key: Option) {
  return useSyncExternalStore(subscribe, () => read(key), () => false);
}
export function toggleWorkspaceOption(key: Option) {
  const next = !read(key);
  try { store(key).setItem("mrm." + key, next ? "on" : "off"); memory.delete(key); }
  catch { memory.set(key, next); }
  window.dispatchEvent(new Event(eventName));
}

const previews = new Set([
  "SoundCloudPlayer", "YouTubeWinampPlayer", "ZunePlayer", "AppleMusicFolder",
  "GalleryApp", "InstagramApp", "MediaShelfApp", "StartupArchiveApp", "MixCDApp", "TrashApp",
]);
export const deferMedia = (name?: string) => !!name && previews.has(name);
