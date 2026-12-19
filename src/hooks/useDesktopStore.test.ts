import { afterEach, expect, test, vi } from "vitest";
import type { FSItem } from "@/data/fs";
import { desktopReducer, initialDesktopState, saveState } from "./useDesktopStore";

const item: FSItem = {
  id: "trash", name: "Trash", type: "app", icon: "Trash2",
  defaultSize: { width: 520, height: 550 },
};

afterEach(() => vi.unstubAllGlobals());

test("maximizing keeps window controls below the menu and restoring recovers the original frame", () => {
  vi.stubGlobal("window", { innerWidth: 1440, innerHeight: 900 });
  const open = desktopReducer(initialDesktopState, { type: "OPEN_WINDOW", payload: { fsItem: item } });
  const original = open.windows[0];
  const maximized = desktopReducer(open, { type: "MAXIMIZE_WINDOW", payload: { id: original.id } });
  const frame = maximized.windows[0];
  expect(frame.y).toBeGreaterThanOrEqual(22);
  expect(frame.y + frame.height).toBeLessThanOrEqual(900 - 64);
  const restored = desktopReducer(maximized, { type: "UNMAXIMIZE_WINDOW", payload: { id: original.id } });
  expect(restored.windows[0]).toMatchObject({
    x: original.x, y: original.y, width: original.width, height: original.height, isMaximized: false,
  });
});

test("a newly opened window fits a short landscape workspace", () => {
  vi.stubGlobal("window", { innerWidth: 844, innerHeight: 390 });
  const state = desktopReducer(initialDesktopState, { type: "OPEN_WINDOW", payload: { fsItem: item } });
  const frame = state.windows[0];
  expect(frame.y).toBeGreaterThanOrEqual(22);
  expect(frame.height).toBeGreaterThan(0);
  expect(frame.y + frame.height).toBeLessThanOrEqual(390 - 64);
});

const schedule: FSItem = { id: "schedule", name: "Schedule", type: "app", icon: "Calendar" };
const browser: FSItem = { id: "browser", name: "Browser", type: "app", icon: "Globe" };

function scheduleThenBrowser() {
  vi.stubGlobal("window", { innerWidth: 1440, innerHeight: 900 });
  const one = desktopReducer(initialDesktopState, { type: "OPEN_WINDOW", payload: { fsItem: schedule } });
  return desktopReducer(one, { type: "OPEN_WINDOW", payload: { fsItem: browser } });
}

// The Schedule app opens the Browser when it mounts. When every request for the
// window already in front made a new state, each one re-rendered the desktop
// and the desktop asked again, until React stopped the page (error 185).
test("asking for the window that is already in front returns the same state", () => {
  const state = scheduleThenBrowser();
  const front = state.windows.find((w) => w.fsItemId === "browser")!;
  expect(state.focusedWindowId).toBe(front.id);
  expect(desktopReducer(state, { type: "OPEN_WINDOW", payload: { fsItem: browser } })).toBe(state);
  expect(desktopReducer(state, { type: "FOCUS_WINDOW", payload: { id: front.id } })).toBe(state);
});

test("focusing a window behind still brings it to the front", () => {
  const state = scheduleThenBrowser();
  const behind = state.windows.find((w) => w.fsItemId === "schedule")!;
  const front = state.windows.find((w) => w.fsItemId === "browser")!;
  const next = desktopReducer(state, { type: "FOCUS_WINDOW", payload: { id: behind.id } });
  expect(next.focusedWindowId).toBe(behind.id);
  expect(next.windows.find((w) => w.id === behind.id)!.zIndex).toBeGreaterThan(front.zIndex);
});

test("a focused window that is not on top is still raised", () => {
  const state = scheduleThenBrowser();
  const front = state.windows.find((w) => w.fsItemId === "browser")!;
  const lowered = { ...state, windows: state.windows.map((w) => (w.id === front.id ? { ...w, zIndex: 0 } : w)) };
  const next = desktopReducer(lowered, { type: "FOCUS_WINDOW", payload: { id: front.id } });
  expect(next.windows.find((w) => w.id === front.id)!.zIndex).toBe(lowered.nextZIndex);
});

// The Browser address lives in memory only. A Browser window restored on the
// next visit would be empty ("No page loaded"), so it is not saved.
test("the saved desktop leaves out the Browser window and keeps the rest", () => {
  const stored: Record<string, string> = {};
  const state = scheduleThenBrowser();
  vi.stubGlobal("localStorage", { setItem: (key: string, value: string) => { stored[key] = value; } });
  saveState(state);
  const saved = JSON.parse(Object.values(stored)[0]);
  expect(saved.windows.map((w: { fsItemId: string }) => w.fsItemId)).toEqual(["schedule"]);
  expect(saved.focusedWindowId).toBe(saved.windows[0].id);
  expect(saved.theme).toBe(state.theme);
});

test("a desktop with only the Browser open saves no window and no focus", () => {
  const stored: Record<string, string> = {};
  vi.stubGlobal("window", { innerWidth: 1440, innerHeight: 900 });
  vi.stubGlobal("localStorage", { setItem: (key: string, value: string) => { stored[key] = value; } });
  saveState(desktopReducer(initialDesktopState, { type: "OPEN_WINDOW", payload: { fsItem: browser } }));
  const saved = JSON.parse(Object.values(stored)[0]);
  expect(saved.windows).toEqual([]);
  expect(saved.focusedWindowId).toBeNull();
});

test("closing the foreground skips a minimized higher layer", () => {
  const pair = scheduleThenBrowser();
  const [back, front] = pair.windows;
  const third = desktopReducer(pair, { type: "OPEN_WINDOW", payload: { fsItem: item } });
  const minimized = desktopReducer(third, { type: "MINIMIZE_WINDOW", payload: { id: front.id } });
  const closed = desktopReducer(minimized, { type: "CLOSE_WINDOW", payload: { id: third.windows[2].id } });
  expect(closed.focusedWindowId).toBe(back.id);
  const empty = desktopReducer(closed, { type: "CLOSE_WINDOW", payload: { id: back.id } });
  expect(empty.focusedWindowId).toBeNull();
});
