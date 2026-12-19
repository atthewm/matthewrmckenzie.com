import { expect, test } from "vitest";
import { flattenFS } from "@/data/fs";
import { directPhoneEntry, phoneTrail, sharedDepth } from "./phoneHistory";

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
