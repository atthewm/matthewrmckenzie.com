import { afterEach, expect, test, vi } from "vitest";
import fs from "fs";
import path from "path";
import type { FSItem } from "@/data/fs";
import { desktopReducer, initialDesktopState } from "@/hooks/useDesktopStore";

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), "src", file), "utf8");
const schedule: FSItem = { id: "schedule", name: "Schedule", type: "app", icon: "Calendar" };
const browser: FSItem = { id: "browser", name: "Browser", type: "app", icon: "Globe" };

afterEach(() => vi.unstubAllGlobals());

// Schedule only hands the calendar to the Browser. If its own window stayed
// open, a second Schedule open would focus that empty window and never reach
// the calendar, and on a phone Back from the Browser would land on it and open
// the Browser again.
test("the Schedule app closes its own window after handing the calendar to the Browser", () => {
  const app = read("components/apps/ScheduleApp.tsx");
  expect(app).toMatch(/openInBrowser\("https:\/\/cal\.com\/mattmck\/site", "Schedule"\)/);
  expect(app).toMatch(/closeWindow\(ownWindowId\)/);
});

test("closing Schedule after it opened the Browser leaves the Browser focused and alone", () => {
  vi.stubGlobal("window", { innerWidth: 1440, innerHeight: 900 });
  const one = desktopReducer(initialDesktopState, { type: "OPEN_WINDOW", payload: { fsItem: schedule } });
  const two = desktopReducer(one, { type: "OPEN_WINDOW", payload: { fsItem: browser } });
  const three = desktopReducer(two, { type: "CLOSE_WINDOW", payload: { id: one.windows[0].id } });
  expect(three.windows.map((w) => w.fsItemId)).toEqual(["browser"]);
  expect(three.focusedWindowId).toBe(three.windows[0].id);
});

test("a second Schedule open after the hand-off opens a new Schedule window, so the calendar opens again", () => {
  vi.stubGlobal("window", { innerWidth: 1440, innerHeight: 900 });
  const one = desktopReducer(initialDesktopState, { type: "OPEN_WINDOW", payload: { fsItem: schedule } });
  const two = desktopReducer(one, { type: "OPEN_WINDOW", payload: { fsItem: browser } });
  const three = desktopReducer(two, { type: "CLOSE_WINDOW", payload: { id: one.windows[0].id } });
  const four = desktopReducer(three, { type: "OPEN_WINDOW", payload: { fsItem: schedule } });
  expect(four.windows.map((w) => w.fsItemId)).toEqual(["browser", "schedule"]);
});
