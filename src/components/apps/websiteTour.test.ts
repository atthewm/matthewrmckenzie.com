import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { phoneTrail } from "@/components/desktop/phoneHistory";
import { publicTitles } from "@/components/home/publicTitles";
import StartHereVisit, { visits } from "./StartHereVisit";
import ToolArchive, { toolHistory } from "./ToolArchive";

test("Start Here opens on a five-minute visit and has three routes", () => {
  const html = renderToStaticMarkup(createElement(StartHereVisit, { open: () => {} }));
  expect(html).toMatch(/aria-pressed="true"[^>]*>5 min/);
  expect(html).toContain(visits[5].read[0]);
  expect(html).toContain(visits[5].kitchen[1]);
  expect(html).toContain("Tour the tools");
  expect(html).not.toMatch(/href="https?:\/\//);
});

test("each visit points at existing public reads and restorable, public tools", () => {
  const reads = new Set<string>(["/about", "/writing", ...publicTitles.map(([href]) => href)]);
  for (const visit of Object.values(visits)) {
    expect(reads.has(visit.read[0])).toBe(true);
    for (const [id] of [visit.kitchen, ...visit.tour]) {
      expect(phoneTrail(["start-here", id]).map(item => item.id)).toEqual(["start-here", id]);
    }
  }
});

test("the tool archive shows two dated public revisions and a reason for each change", () => {
  expect(toolHistory.map(item => item.tool)).toEqual(["Spotlight", "Recipe print", "GitHub"]);
  for (const entry of toolHistory) {
    const [first, next] = entry.revisions;
    expect(next.day).toBeGreaterThan(first.day);
    expect(next.sha).not.toBe(first.sha);
    expect(next.text).not.toBe(first.text);
    expect(entry.why.length).toBeGreaterThan(20);
  }
  const html = renderToStaticMarkup(createElement(ToolArchive));
  expect(html).toContain('dateTime="2026-12-17"');
  expect(html).toContain("1b4c978");
  expect(html).toContain("198d097");
  expect(html).toContain("2 results");
  expect(html).toContain("1 result");
  expect(html).not.toMatch(/<img|<iframe|href=/);
});
