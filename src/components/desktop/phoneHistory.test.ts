import { afterEach, expect, test, vi } from "vitest";
import { flattenFS } from "@/data/fs";
import { directPhoneEntry, followPhoneBack, phoneTrail, sharedDepth } from "./phoneHistory";

afterEach(() => vi.unstubAllGlobals());

test("Start Here and Stickies restore only public IDs", () => {
  for (const path of [
    ["start-here", "time-machine"], ["start-here", "startup-archive"],
    ["start-here", "kitchen-timer"], ["start-here", "bake-by-sunday"], ["start-here", "compare-brownies"],
    ["recipes", "city-loaf-master-recipe", "stickies"],
  ]) {
    expect(phoneTrail(path).map(item => item.id)).toEqual(path);
  }
  expect(directPhoneEntry("stickies")).toEqual({ phoneApps: ["stickies"], phoneDirect: true });
  expect(phoneTrail(["stickies", { text: "sample" }])).toEqual([]);
  expect(phoneTrail(["stickies", "saved-desks"])).toEqual([]);
});

test("Time Machine can close itself without leaving a stale phone entry", () => {
  const back = vi.fn(), replaceState = vi.fn();
  vi.stubGlobal("history", { state: { phoneApps: ["start-here", "time-machine"] }, back, replaceState });
  expect(followPhoneBack("stickies")).toBe(false);
  expect(back).not.toHaveBeenCalled();
  expect(followPhoneBack("time-machine")).toBe(true);
  expect(back).toHaveBeenCalledOnce();
  expect(replaceState).not.toHaveBeenCalled();
  vi.stubGlobal("history", { state: directPhoneEntry("time-machine"), back, replaceState });
  expect(followPhoneBack("time-machine")).toBe(false);
  expect(back).toHaveBeenCalledOnce();
  expect(replaceState).toHaveBeenCalledWith({}, "");
});

test("Back and Forward can restore a public launcher path", () => {
  for (const path of [["about"], ["card"], ["start-here", "github-projects"], ["recipes", "city-loaf-master-recipe"]]) {
    expect(phoneTrail(path).map(item => item.id)).toEqual(path);
  }
});

test("never trust malformed history or replay hidden and account-only items", () => {
  for (const value of [undefined, "card", [], ["card", "card"], ["card", "browser"], ["missing"], ["about", {}]]) {
    expect(phoneTrail(value)).toEqual([]);
  }
  for (const item of flattenFS().filter(item => item.hidden || item.ownerOnly)) {
    expect(phoneTrail([item.id])).toEqual([]);
    expect(phoneTrail(["start-here", item.id])).toEqual([]);
  }
});

test("Back closes just the reader and Forward only reopens the missing step", () => {
  const path = ["recipes", "city-loaf-master-recipe"];
  const windows = path.map(fsItemId => ({ fsItemId }));
  expect(sharedDepth(windows, phoneTrail(["recipes"]))).toBe(1);
  expect(sharedDepth(windows.slice(0, 1), phoneTrail(path))).toBe(1);
  expect(sharedDepth(windows, phoneTrail(["card"]))).toBe(0);
  expect(sharedDepth(windows, [])).toBe(0);
});

test("a direct visit is the parent for subsequent launches, without a new entry for the root", () => {
  for (const id of ["recipes", "start-here", "card"]) {
    const entry = directPhoneEntry(id);
    expect(entry).toEqual({ phoneApps: [id], phoneDirect: true });
    expect(phoneTrail(entry.phoneApps).map(item => item.id)).toEqual([id]);
  }
  for (const id of ["browser", "missing", ...flattenFS().filter(i => i.hidden || i.ownerOnly).map(i => i.id)]) {
    expect(directPhoneEntry(id)).toEqual({});
  }
});
