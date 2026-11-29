import { afterEach, beforeEach, expect, test, vi } from "vitest";
import fs from "fs";
import path from "path";
import { findFSItem } from "@/data/fs";
import { profile } from "@/config/profile";
import { desktopReducer, initialDesktopState, type DesktopAction, type DesktopState } from "@/hooks/useDesktopStore";

vi.mock("@vercel/analytics/react", () => ({ track: vi.fn() }));

import { getBrowserState, handOffToBrowser } from "@/lib/browserStore";

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), "src", file), "utf8");
const schedule = findFSItem("schedule")!;
const browser = findFSItem("browser")!;

/** A dispatch that runs the real reducer, as the desktop provider does. */
function desktop(start: DesktopState = initialDesktopState) {
  const box = { state: start };
  const dispatch = (action: DesktopAction) => {
    box.state = desktopReducer(box.state, action);
  };
  return { box, dispatch };
}

beforeEach(() =>
  vi.stubGlobal("window", {
    innerWidth: 1440,
    innerHeight: 900,
    location: { origin: "https://matthewrmckenzie.com", pathname: "/" },
  })
);
afterEach(() => vi.unstubAllGlobals());

// Schedule only hands the calendar to the Browser. If its own window stayed
// open, a second Schedule open would focus that empty window and never reach
// the calendar, and on a phone Back from the Browser would land on it and open
// the Browser again.
test("the hand-off leaves the Browser as the only window, focused, showing the calendar", () => {
  const { box, dispatch } = desktop();
  dispatch({ type: "OPEN_WINDOW", payload: { fsItem: schedule } });
  handOffToBrowser(dispatch, box.state.windows[0].id, profile.scheduleUrl, "Schedule");
  expect(box.state.windows.map((w) => w.fsItemId)).toEqual(["browser"]);
  expect(box.state.focusedWindowId).toBe(box.state.windows[0].id);
  expect(getBrowserState()).toEqual({ url: profile.scheduleUrl, title: "Schedule" });
});

test("the Browser opens where a direct Browser open would, not one step down the cascade", () => {
  const direct = desktop();
  direct.dispatch({ type: "OPEN_WINDOW", payload: { fsItem: browser } });
  const viaSchedule = desktop();
  viaSchedule.dispatch({ type: "OPEN_WINDOW", payload: { fsItem: schedule } });
  handOffToBrowser(viaSchedule.dispatch, viaSchedule.box.state.windows[0].id, profile.scheduleUrl, "Schedule");
  const { x, y } = direct.box.state.windows[0];
  expect(viaSchedule.box.state.windows[0]).toMatchObject({ x, y });
});

test("a second Schedule open after the hand-off reaches the calendar again", () => {
  const { box, dispatch } = desktop();
  for (let round = 0; round < 2; round++) {
    dispatch({ type: "OPEN_WINDOW", payload: { fsItem: schedule } });
    const own = box.state.windows.find((w) => w.fsItemId === "schedule")!;
    handOffToBrowser(dispatch, own.id, profile.scheduleUrl, "Schedule");
    expect(box.state.windows.map((w) => w.fsItemId)).toEqual(["browser"]);
    const open = box.state.windows[0];
    dispatch({ type: "CLOSE_WINDOW", payload: { id: open.id } });
    expect(box.state.windows).toEqual([]);
  }
});

test("the hand-off keeps other open windows and puts the Browser in front of them", () => {
  const { box, dispatch } = desktop();
  dispatch({ type: "OPEN_WINDOW", payload: { fsItem: findFSItem("contact")! } });
  dispatch({ type: "OPEN_WINDOW", payload: { fsItem: schedule } });
  const own = box.state.windows.find((w) => w.fsItemId === "schedule")!;
  handOffToBrowser(dispatch, own.id, profile.scheduleUrl, "Schedule");
  expect(box.state.windows.map((w) => w.fsItemId)).toEqual(["contact", "browser"]);
  const [contact, front] = box.state.windows;
  expect(front.zIndex).toBeGreaterThan(contact.zIndex);
  expect(box.state.focusedWindowId).toBe(front.id);
});

test("the Schedule and Contact apps take the calendar address from the profile", () => {
  expect(read("components/apps/ScheduleApp.tsx")).toMatch(/handOffToBrowser\(dispatch, ownWindowId, profile\.scheduleUrl, "Schedule"\)/);
  expect(read("components/apps/ScheduleApp.tsx")).not.toMatch(/cal\.com/);
  expect(read("components/apps/ContactApp.tsx")).not.toMatch(/cal\.com/);
});
