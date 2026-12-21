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
    for (const path of ["/about", "/work", "/writing", "/recipes", "/travel", "/real-estate"]) {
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

  test("draws launcher icons as WebP with a PNG fallback, loaded lazily", () => {
    const apps = html.slice(html.indexOf("phone-home-apps"), html.indexOf("phone-home-bio"));
    expect(apps).toMatch(/<source srcSet="\/icons\/panther\/finder\.webp" type="image\/webp"\/><img[^>]*src="\/icons\/panther\/finder\.png"/);
    const images = apps.match(/<img[^>]*>/g) ?? [];
    expect(images.length).toBeGreaterThan(0);
    for (const img of images) {
      expect(img).toContain('loading="lazy"');
      expect(img).toContain('alt=""');
    }
  });
});

describe("phone launcher", () => {
  const items = getRootItems(false, false);
  const html = renderToStaticMarkup(createElement(PhoneHome, { items, onOpen: () => {} }));

  test("opens every app from a button once React runs", () => {
    const apps = html.slice(html.indexOf("phone-home-apps"), html.indexOf("phone-home-bio"));
    expect(apps.match(/<button/g)).toHaveLength(items.length);
    expect(html).toContain('aria-label="Open About"');
    expect(html).toContain('<source srcSet="/icons/panther/finder.webp" type="image/webp"/>');
    expect(html).not.toContain('loading="lazy"');
  });

  test("keeps reading controls outside the launcher grid", () => {
    expect(html).toContain("Reading Stack");
    expect(html).toContain("Clear history");
    expect(html.indexOf("Reading Stack")).toBeGreaterThan(html.indexOf("phone-home-bio"));
  });

  test("offers labelled search outside the app grid with no initial results", () => {
    expect(html).toMatch(/<button[^>]+aria-haspopup="dialog"[^>]*>.*?Search<\/span><\/button>/);
    const dialog = html.slice(html.indexOf("<dialog"), html.indexOf("</dialog>"));
    expect(dialog).toContain('aria-labelledby="phone-search-title"');
    expect(dialog).toContain('id="phone-search-title">Search Writing and Recipes</h2>');
    expect(dialog).toContain('aria-label="Search by title"');
    expect(dialog).toContain(">Close</button>");
    expect(dialog).not.toContain("href=");
  });
});
