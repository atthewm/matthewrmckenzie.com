import { existsSync } from "node:fs";
import path from "node:path";
import { afterEach, expect, test, vi } from "vitest";
import { dockItemIds, findFSItem, getRootItems } from "@/data/fs";
import { desktopReducer, initialDesktopState, MENU_BAR_HEIGHT, DESKTOP_DOCK_CLEARANCE } from "@/hooks/useDesktopStore";
import { getPantherIconPath } from "./PantherIcons";

afterEach(() => vi.unstubAllGlobals());

test("Time Machine is a single public app with its original 10.5 artwork on both desktops", () => {
  expect(dockItemIds.filter(id => id === "time-machine")).toHaveLength(1);
  expect(getRootItems().filter(item => item.appComponent === "TimeMachineApp")).toHaveLength(1);
  for (const era of ["panther", "leopard"] as const) {
    expect(getPantherIconPath("time-machine", era)).toBe("/icons/leopard/time-machine.webp");
    for (const item of getRootItems(false, true)) {
      const src = getPantherIconPath(item.id, era);
      expect(existsSync(path.join("public", src)), src).toBe(true);
    }
  }
  expect(getPantherIconPath("work", "leopard")).not.toBe(getPantherIconPath("work", "panther"));
});

test.each([[951, 620], [1440, 900]])("a round trip at %ix%i preserves the existing window", (width, height) => {
  vi.stubGlobal("window", { innerWidth: width, innerHeight: height });
  const desk = desktopReducer(initialDesktopState, { type: "OPEN_WINDOW", payload: { fsItem: findFSItem("work")! } });
  const visiting = desktopReducer(desk, { type: "OPEN_WINDOW", payload: { fsItem: findFSItem("time-machine")! } });
  const machine = visiting.windows[1];
  expect(machine.y).toBeGreaterThanOrEqual(MENU_BAR_HEIGHT);
  expect(machine.y + machine.height).toBeLessThanOrEqual(height - DESKTOP_DOCK_CLEARANCE);
  expect(Math.abs(machine.x * 2 + machine.width - width)).toBeLessThanOrEqual(1);
  const back = desktopReducer(visiting, { type: "CLOSE_WINDOW", payload: { id: machine.id } });
  expect(back.windows).toEqual(desk.windows);
  expect(back.focusedWindowId).toBe(desk.focusedWindowId);
});
