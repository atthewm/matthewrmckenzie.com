import { describe, expect, test } from "vitest";
import { findFSItem, type FSItem } from "@/data/fs";
import { boardColumns, buildGroups, CARD_SIZES, cardKind, computeLayout } from "./boardLayout";
import { fitCamera, initialCamera, zoomAround } from "@/hooks/useBoardCamera";

const ids = (folder: FSItem, isOwner?: boolean) =>
  buildGroups(folder, isOwner).flatMap((g) => g.items.map((i) => i.id));

function folder(id: string): FSItem {
  const item = findFSItem(id);
  if (!item) throw new Error(`missing folder ${id}`);
  return item;
}

describe("buildGroups", () => {
  test("leaves Nutrition off the Health board for visitors", () => {
    expect(ids(folder("health"))).not.toContain("nutrition");
    expect(ids(folder("health"), false)).not.toContain("nutrition");
    expect(ids(folder("health"))).toContain("whoop-dashboard");
  });

  test("shows Nutrition on the Health board to the owner", () => {
    expect(ids(folder("health"), true)).toContain("nutrition");
  });

  test("applies the owner rule inside nested folders and to pinned items", () => {
    const board: FSItem = {
      id: "test-board",
      name: "Test",
      type: "folder",
      icon: "Folder",
      pins: ["life", "about"],
      children: [
        { id: "a", name: "A", type: "app", icon: "File" },
        { id: "b", name: "B", type: "app", icon: "File", ownerOnly: true },
        {
          id: "sub",
          name: "Sub",
          type: "folder",
          icon: "Folder",
          children: [
            { id: "c", name: "C", type: "app", icon: "File" },
            { id: "d", name: "D", type: "app", icon: "File", ownerOnly: true },
          ],
        },
      ],
    };
    expect(ids(board).sort()).toEqual(["a", "about", "c"]);
    expect(ids(board, true).sort()).toEqual(["a", "about", "b", "c", "d", "life"]);
  });

  test("leaves every other board as it was", () => {
    for (const id of ["work", "recipes", "media"]) {
      expect(ids(folder(id), false), id).toEqual(ids(folder(id), true));
    }
  });
});

describe("board layout", () => {
  // Usable space after the phone header or desktop window, tabs and status bar.
  const views = [[382, 474], [390, 700], [669, 758], [921, 380], [1410, 660]];

  test.each(views)("keeps all notes separate and inside the board at %ix%i", (width, height) => {
    for (const id of ["work", "health", "media", "recipes"]) {
      const groups = buildGroups(folder(id));
      const layout = computeLayout(groups, boardColumns(width));
      const notes = groups.flatMap(g => g.items).map(item => ({
        ...layout.cards[item.id], ...CARD_SIZES[cardKind(item)],
      }));
      expect(Object.keys(layout.cards)).toEqual(ids(folder(id)));
      expect(notes.every(a => a.x > 0 && a.y > 0 && a.x + a.w < layout.width && a.y + a.h < layout.height)).toBe(true);
      expect(notes.every(a => notes.every(b =>
        a === b || a.x + a.w < b.x || b.x + b.w < a.x || a.y + a.h < b.y || b.y + b.h < a.y
      ))).toBe(true);

      const open = initialCamera(width, height, layout.width, layout.height);
      expect(open.x).toBeGreaterThanOrEqual(-0.001);
      if (id !== "recipes") expect(open.y + layout.height * open.scale).toBeLessThanOrEqual(height + 0.001);
      const fit = fitCamera(width, height, layout.width, layout.height);
      expect(fit.x).toBeGreaterThanOrEqual(-0.001);
      expect(fit.y).toBeGreaterThanOrEqual(-0.001);
    }
  });

  test("opens long collections at a readable size and zooms smoothly from Fit", () => {
    const { width, height } = computeLayout(buildGroups(folder("recipes")), boardColumns(390));
    expect(initialCamera(390, 700, width, height).scale).toBeGreaterThan(0.8);
    const fit = fitCamera(390, 700, width, height);
    const zoomed = zoomAround(fit, 195, 350, fit.scale * 1.2);
    expect(zoomed.scale).toBeCloseTo(fit.scale * 1.2);
    expect((195 - zoomed.x) / zoomed.scale).toBeCloseTo((195 - fit.x) / fit.scale);
    expect((350 - zoomed.y) / zoomed.scale).toBeCloseTo((350 - fit.y) / fit.scale);
  });
});
