import { describe, expect, test } from "vitest";
import fs from "fs";
import path from "path";

const source = fs.readFileSync(path.join(process.cwd(), "src/components/ui/StaticPageLayout.tsx"), "utf8");

// The home page ships the whole desktop. A reading page must not download it
// just because its header links there.
describe("reading page header", () => {
  test("the link to the desktop does not prefetch the home page", () => {
    const link = source.match(/<Link\s[^>]*href="\/"[^>]*>/)?.[0] ?? "";
    expect(link).toContain("prefetch={false}");
  });
});
