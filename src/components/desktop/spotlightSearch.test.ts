import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { flattenFS, type FSItem } from "@/data/fs";
import Spotlight from "./Spotlight";
import { clampSpotlightIndex, searchSpotlight } from "./spotlightSearch";

vi.mock("@/hooks/useDesktopStore", () => ({ useDesktop: () => ({ dispatch: vi.fn() }) }));
vi.mock("@/hooks/useOwnerSession", () => ({ useOwnerSession: () => ({ owner: false }) }));

const items = flattenFS();
const guestIds = (query: string) => searchSpotlight(items, query, false).map(item => item.id);

test.each(["  Time Machine  ", "\ttImE mAchINe\u00a0", " time-machine ", " Switch between Mac OS X "])(
  "matches a padded name, ID or description for %j",
  query => expect(guestIds(query)).toEqual(["time-machine"])
);

test("whitespace alone keeps the default eight results in order", () => {
  expect(guestIds(" \t ")).toEqual(guestIds(""));
  expect(guestIds("")).toHaveLength(8);
});

test("visibility is enforced before the result limit for guests and owners", () => {
  const item: FSItem = { id: "visible", name: "Match", type: "app", icon: "Search" };
  const fixtures: FSItem[] = [
    { ...item, id: "hidden", hidden: true },
    { ...item, id: "link", type: "link" },
    ...Array.from({ length: 8 }, (_, i) => ({ ...item, id: "private-" + i, ownerOnly: true })),
    item,
  ];
  expect(searchSpotlight(fixtures, " match ", false)).toEqual([item]);
  expect(searchSpotlight(fixtures, " match ", true)).toEqual(fixtures.slice(2, 10));
  for (const excluded of items.filter(i => i.hidden || i.ownerOnly || i.type === "link")) {
    expect(guestIds(" " + excluded.id + " ")).not.toContain(excluded.id);
  }
});

test("arrow movement stays bounded through an empty search and recovery", () => {
  expect(guestIds("no-such-entry-888")).toHaveLength(0);
  const empty = clampSpotlightIndex(1, 0);
  expect(empty).toBe(0);
  expect(clampSpotlightIndex(-1, 0)).toBe(0);
  expect(guestIds(" Time Machine ")[empty]).toBe("time-machine");
  expect(clampSpotlightIndex(-1, 8)).toBe(0);
  expect(clampSpotlightIndex(8, 8)).toBe(7);
});

test("the combobox controls the list and identifies exactly one selected option", () => {
  const html = renderToStaticMarkup(createElement(Spotlight, { active: true, onClose: vi.fn() }));
  const input = html.match(/<input[^>]+>/)?.[0] ?? "";
  const list = input.match(/aria-controls="([^"]+)"/)?.[1];
  const active = input.match(/aria-activedescendant="([^"]+)"/)?.[1];
  expect(input).toContain('role="combobox"');
  expect(input).toContain('aria-expanded="true"');
  expect(html).toContain(`id="${list}" role="listbox"`);
  expect(html).toContain(`id="${active}" role="option" aria-selected="true"`);
  expect(html.match(/aria-selected="true"/g)).toHaveLength(1);
  expect(html.match(/role="option"/g)).toHaveLength(8);
});

test("only the public README appears, even when matching the hidden copy by ID", () => {
  expect(guestIds("readme")).toEqual(["readme"]);
  expect(guestIds("secrets-readme")).toEqual([]);
  expect(guestIds("essays")).toEqual(["essays"]);
});
