import { describe, expect, test } from "vitest";
import fs from "fs";
import path from "path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import GitHubApp from "../GitHubApp";
import PinnedCards from "./PinnedCards";
import { pinnedCards, publicLink } from "./pinned";
import { unsafeLinks, unverifiedCard, verifiedCard } from "@/test/pinned-fixtures";

const render = (cards = pinnedCards) => renderToStaticMarkup(createElement(PinnedCards, { cards }));
const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
const source = (file: string) => fs.readFileSync(path.join(process.cwd(), "src/components/apps/github", file), "utf8");

/** The markup of one card, from its name to the end of its list item. */
function cardMarkup(html: string, name: string): string {
  const start = html.indexOf(name);
  return html.slice(start, html.indexOf("</li>", start));
}

describe("the three pinned cards", () => {
  test("are DJ Sets Offline, Shelf Reader and Movie Shelf, in that order", () => {
    expect(pinnedCards.map((card) => card.name)).toEqual(["DJ Sets Offline", "Shelf Reader", "Movie Shelf"]);
  });

  test("render in that order, numbered, above the repository list", () => {
    const app = renderToStaticMarkup(createElement(GitHubApp));
    const positions = ["DJ Sets Offline", "Shelf Reader", "Movie Shelf", "eightsleep-consumer"].map((name) => app.indexOf(name));

    expect(positions.every((at) => at > -1)).toBe(true);
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
    expect(text(render())).toMatch(/1\s+DJ Sets Offline.*2\s+Shelf Reader.*3\s+Movie Shelf/);
  });

  test("introduce the personal apps separately from public repository filters", () => {
    const app = text(renderToStaticMarkup(createElement(GitHubApp)));
    expect(app).toContain("I build apps for myself");
    expect(app).toContain("Personal apps");
    expect(text(cardMarkup(render(), "DJ Sets Offline"))).toContain("Apple Watch");
    expect(app.indexOf("Movie Shelf")).toBeLessThan(app.indexOf("Health Data"));
  });

  test("scroll the profile with the filters in a short desktop window", () => {
    const app = renderToStaticMarkup(createElement(GitHubApp));
    const scroll = app.indexOf("overflow-auto");
    const intro = app.indexOf("@atthewm");
    const filters = app.indexOf('aria-label="Filter repositories"');
    expect(scroll).toBeGreaterThan(-1);
    expect(intro).toBeGreaterThan(scroll);
    expect(filters).toBeGreaterThan(intro);
  });

  test("offer Get Info for each app without changing link eligibility", () => {
    const html = render();
    expect(html.match(/<details\b/g)).toHaveLength(3);
    for (const card of pinnedCards) {
      const copy = text(cardMarkup(html, card.name));
      expect(cardMarkup(html, card.name)).toContain(`aria-label="Get Info for ${card.name}"`);
      expect(card.question).toMatch(/\?$/);
      expect(copy).toContain(card.question);
    }
    expect(render([unverifiedCard])).not.toContain("Get Info");
  });

  test("explain the missing links once and keep the reason on each card", () => {
    const html = render();

    expect(text(cardMarkup(html, "DJ Sets Offline"))).toContain("Private repo");
    expect(text(cardMarkup(html, "Shelf Reader"))).toContain("In progress");
    expect(text(cardMarkup(html, "Movie Shelf"))).toContain("Private");
    expect(text(html).match(/no public links/gi)).toHaveLength(1);
  });
});

describe("no private link reaches the page", () => {
  test("none of the three cards carries an address", () => {
    expect(pinnedCards.map((card) => card.link)).toEqual([undefined, undefined, undefined]);
    expect(pinnedCards.map(publicLink)).toEqual([null, null, null]);
  });

  test("the card data holds no address of any kind", () => {
    expect(source("pinned.ts")).not.toMatch(/https?:\/\/|www\.|github\.com|\.app\b|\.dev\b|\.io\b|localhost/i);
  });

  test("the rendered cards hold no link and no address", () => {
    const html = render();

    expect(html).not.toMatch(/<a[\s>]|href=|https?:\/\/|github\.com/i);
  });

  test("the pinned section inside the app holds no link, and the six repository links are untouched", () => {
    const app = renderToStaticMarkup(createElement(GitHubApp));
    const start = app.indexOf('aria-labelledby="pinned-heading"');
    const pinned = app.slice(start, app.indexOf("</section>", start));

    expect(start).toBeGreaterThan(-1);
    expect(pinned).not.toMatch(/<a[\s>]|href=/);
    expect(app.match(/href="https:\/\/github\.com\/atthewm\/[^"]+"/g)).toHaveLength(6);
  });
});

describe("no private detail reaches the page", () => {
  test("Movie Shelf says nothing about access, playback or accounts", () => {
    const card = text(cardMarkup(render(), "Movie Shelf"));

    expect(card).not.toMatch(/access|playback|play\b|stream|watch|account|sign[ -]?in|log[ -]?in|password|invite|server|library of/i);
  });

  test("no card names a host, a credential or a person", () => {
    const all = text(render());

    expect(all).not.toMatch(/password|passcode|token|api key|invite|@|plex|jellyfin|emby|testflight|vercel|supabase/i);
  });

  test("the copy keeps the site's wording rules", () => {
    const files = source("pinned.ts") + source("PinnedCards.tsx");

    expect(files).not.toMatch(/[–—]/);
    expect(files).not.toMatch(/side[ -]projects?/i);
    expect(files).not.toMatch(/"Projects"/);
  });
});

describe("only a checked public address becomes a link", () => {
  test("a card with a checked address renders one safe link", () => {
    const html = render([verifiedCard]);

    expect(publicLink(verifiedCard)).toEqual(verifiedCard.link);
    expect(html.match(/<a /g)).toHaveLength(1);
    expect(html).toContain('href="https://example.com/sample-public"');
    expect(text(html)).not.toContain("No public links");
    expect(html).toContain('rel="noopener noreferrer"');
  });

  test("an address nobody checked is not rendered", () => {
    const html = render([unverifiedCard]);

    expect(publicLink(unverifiedCard)).toBeNull();
    expect(html).not.toMatch(/<a[\s>]|href=|example\.com/);
    expect(text(html)).toContain("Sample Unchecked App");
  });

  test.each(unsafeLinks.map((link) => [link.label, link] as const))("an address that is %s is refused", (_label, link) => {
    const card = { ...verifiedCard, link };

    expect(publicLink(card)).toBeNull();
    expect(render([card])).not.toMatch(/<a[\s>]|href=/);
  });
});

test("public filters expose the current selection and announce only linked repositories", () => {
  const html = renderToStaticMarkup(createElement(GitHubApp));
  const count = html.match(/href="https:\/\/github\.com\/atthewm\//g)?.length;
  expect(count).toBe(6);
  expect(html).toContain('role="status"');
  expect(text(html)).toContain(count + " repos");
  expect(html.match(/aria-pressed="true"/g)).toHaveLength(1);
  expect(html.match(/aria-pressed="false"/g)).toHaveLength(3);
});
