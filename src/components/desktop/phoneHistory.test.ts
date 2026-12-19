import { expect, test } from "vitest";
import { flattenFS } from "@/data/fs";
import { phoneTrail } from "./phoneHistory";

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
