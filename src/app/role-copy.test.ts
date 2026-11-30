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

// The same holds for copy a visitor reads: the Resume app, the Writing and
// Essays intros, the article share image and the Contact app categories.
const VISIBLE_FILES = [
  "components/apps/ResumeApp.tsx",
  "content/writing.md",
  "content/essays.md",
  "app/writing/[slug]/opengraph-image.tsx",
];

describe("role copy a visitor reads", () => {
  test.each(VISIBLE_FILES)("%s has no growth strategy or AI operations positioning", (file) => {
    // The resume keeps "Growth Strategy" in its skills list. Only the header line is positioning.
    const text = file.endsWith("ResumeApp.tsx") ? read(file).split("EXPERIENCE")[0] : read(file);
    expect(text).not.toMatch(/growth strategy/i);
    expect(text).not.toMatch(/AI operations/i);
  });

  test("the Resume app header matches the resume page", () => {
    expect(read("content/resume.md")).toContain("Capital Formation and Private Wealth");
    expect(read("components/apps/ResumeApp.tsx")).toContain("Capital Formation and Private Wealth");
  });

  test("the Contact app offers the audiences the contact page names", () => {
    const app = read("components/apps/ContactApp.tsx");
    expect(app).toContain('["Investor or Advisor", "Sponsor or Operator", "Press or Speaking", "General"]');
    expect(app).not.toMatch(/AI and Operations|Founder or Operator/);
  });
});
