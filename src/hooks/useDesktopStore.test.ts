import { afterEach, expect, test, vi } from "vitest";
import type { FSItem } from "@/data/fs";
import { desktopReducer, initialDesktopState } from "./useDesktopStore";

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
