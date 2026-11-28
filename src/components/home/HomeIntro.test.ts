import { describe, expect, test } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getRootItems } from "@/data/fs";
import HomeIntro from "./HomeIntro";
import PhoneHome from "./PhoneHome";

// The server's first paint of "/" is also what a crawler reads.
describe("home first paint", () => {
  const html = renderToStaticMarkup(createElement(HomeIntro));

  test("names Matthew once, with his role at Menlo Equities", () => {
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain(">Matthew McKenzie</h1>");
    expect(html).toContain("Senior Vice President, Capital Formation at Menlo Equities");
  });

  test("links to the reading pages in plain HTML, outside noscript", () => {
    expect(html).not.toContain("<noscript");
    const sections = html.slice(html.indexOf('aria-label="Site sections"'));
    for (const path of ["/about", "/work", "/writing", "/recipes"]) {
      expect(sections, path).toContain(`href="${path}"`);
    }
  });

  test("paints the phone launcher without scripts: links where a page exists, no buttons", () => {
    expect(html).toContain("phone-home-apps");
    expect(html).not.toContain("<button");
    expect(html).toMatch(/<a href="\/card" class="phone-home-app"/);
    expect(html).toMatch(/<a href="\/recipes" class="phone-home-app"/);
  });

  test("lists no owner-only app", () => {
    expect(html).not.toContain(">Life<");
  });
});

describe("phone launcher", () => {
  test("opens every app from a button once React runs", () => {
    const items = getRootItems(false, false);
    const html = renderToStaticMarkup(createElement(PhoneHome, { items, onOpen: () => {} }));
    expect(html.match(/<button/g)).toHaveLength(items.length);
    expect(html).toContain('aria-label="Open About"');
  });
});
