import { afterEach, beforeEach, expect, test, vi } from "vitest";
import fs from "fs";
import path from "path";

const track = vi.hoisted(() => vi.fn());
vi.mock("@vercel/analytics/react", () => ({ track }));

import { profile } from "@/config/profile";
import { getBrowserState, openBrowserWindow } from "./browserStore";

const CALENDAR = profile.scheduleUrl;

beforeEach(() => {
  track.mockClear();
  vi.stubGlobal("window", { location: { origin: "https://matthewrmckenzie.com", pathname: "/" } });
});
afterEach(() => vi.unstubAllGlobals());

test("opening an address in the in-OS Browser sets it and asks for the Browser window once", () => {
  const dispatch = vi.fn();
  openBrowserWindow(dispatch, CALENDAR, "Schedule");
  expect(getBrowserState()).toEqual({ url: CALENDAR, title: "Schedule" });
  expect(dispatch).toHaveBeenCalledTimes(1);
  expect(dispatch.mock.calls[0][0]).toMatchObject({ type: "OPEN_WINDOW", payload: { fsItem: { id: "browser" } } });
});

test("the calendar counts as a followed contact link, not as a second app open", () => {
  openBrowserWindow(vi.fn(), CALENDAR, "Schedule");
  expect(track).toHaveBeenCalledTimes(1);
  expect(track).toHaveBeenCalledWith("contact_link_clicked", { kind: "schedule", path: "/" });
});

test("a profile address counts as a followed profile link", () => {
  openBrowserWindow(vi.fn(), "https://mckm.at/", "Links");
  expect(track).toHaveBeenCalledTimes(1);
  expect(track).toHaveBeenCalledWith("profile_link_clicked", { site: "mckm", path: "/" });
});

test("an address that is no contact or profile link opens the Browser and sends no event", () => {
  const dispatch = vi.fn();
  openBrowserWindow(dispatch, "https://example.com/");
  expect(dispatch).toHaveBeenCalledTimes(1);
  expect(getBrowserState()).toEqual({ url: "https://example.com/", title: "" });
  expect(track).not.toHaveBeenCalled();
});

// An effect that depends on this function (the Schedule app) runs again
// whenever its identity changes, so it must stay the same between renders.
test("useOpenInBrowser hands out a stable callback", () => {
  const source = fs.readFileSync(path.join(process.cwd(), "src/lib/browserStore.ts"), "utf8");
  const hook = source.slice(source.indexOf("export function useOpenInBrowser"));
  expect(hook).toMatch(/return useCallback\(/);
  expect(hook).toMatch(/\[dispatch\]/);
});
