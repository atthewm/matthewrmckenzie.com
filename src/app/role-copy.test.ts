import { describe, expect, test } from "vitest";
import fs from "fs";
import path from "path";

const read = (file: string) => fs.readFileSync(path.join(process.cwd(), "src", file), "utf8");

// Search snippets, the feed and the share image describe the current role:
// capital formation for private wealth at Menlo Equities. The older "growth
// strategy" positioning stays out of them.
const METADATA_FILES = ["app/contact/page.tsx", "app/work/page.tsx", "app/feed.xml/route.ts", "app/opengraph-image.tsx"];

describe("role copy in metadata", () => {
  test.each(METADATA_FILES)("%s has no growth strategy positioning", (file) => {
    expect(read(file)).not.toMatch(/growth strategy/i);
  });

  test.each(["app/contact/page.tsx", "app/work/page.tsx"])("%s descriptions fit a search snippet", (file) => {
    const descriptions = [...read(file).matchAll(/description:\s*"([^"]+)"/g)].map((match) => match[1]);
    expect(descriptions.length).toBeGreaterThan(0);
    for (const description of descriptions) expect(description.length).toBeLessThanOrEqual(155);
  });

  test("the chat brief does not offer the owner-only health app to visitors", () => {
    expect(read("app/api/chat/route.ts")).not.toMatch(/apps like[^\n]*Health/);
  });
});
