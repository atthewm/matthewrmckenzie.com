import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { metadata } from "./not-found";

const source = (path: string) => readFileSync("src/" + path, "utf8");

test("missing pages let Next supply noindex without inheriting index directives", () => {
  expect(metadata.robots).toBeNull();
});

test("visiting the card avoids downloading the desktop until it is requested", () => {
  expect(source("app/card/page.tsx")).toMatch(/<Link\s+[^>]*href="\/"[^>]*prefetch=\{false\}/);
});

test("font preloads belong to the readers that use those fonts", () => {
  expect(source("app/layout.tsx")).not.toContain('as="font"');
  expect(source("app/card/page.tsx")).toContain("<ReadingFonts");
  expect(source("components/ui/StaticPageLayout.tsx")).toContain("<ReadingFonts mono");
});

test("the reading shell and recipe index do not issue speculative route requests on Back", () => {
  for (const file of ["components/ui/StaticPageLayout.tsx", "app/recipes/page.tsx", "app/recipes/[slug]/page.tsx", "components/ui/CtaBlock.tsx"]) {
    const links = source(file).match(/<Link\b[^>]*>/g) ?? [];
    expect(links.length).toBeGreaterThan(0);
    for (const link of links) expect(link).toContain("prefetch={false}");
  }
});
