import { describe, expect, test } from "vitest";
import { personSchema, profilePageSchema, websiteSchema } from "./JsonLd";
import { contentDate, PAGE_UPDATED } from "@/lib/page-dates";

describe("structured data", () => {
  test("Person lists capital formation topics only", () => {
    expect(personSchema.knowsAbout).toEqual([
      "Capital Formation",
      "Private Wealth",
      "Investor Relations",
      "Family Offices",
      "Registered Investment Advisors",
      "Real Estate Investment",
      "Alternative Investments",
    ]);
  });

  test("Person keeps its alumniOf entries untouched", () => {
    expect(personSchema.alumniOf.map((school) => school.name)).toEqual([
      "Southern Methodist University",
      "Villanova University",
    ]);
  });

  test("WebSite describes the site by the owner's role at Menlo Equities", () => {
    expect(websiteSchema.description).toBe(
      "Personal site of Matthew McKenzie, Senior Vice President, Capital Formation at Menlo Equities."
    );
  });

  test("ProfilePage describes the Menlo role and nothing on the side", () => {
    const description = profilePageSchema(PAGE_UPDATED.home).mainEntity.description;
    expect(description).toContain("Menlo Equities");
    expect(description).not.toMatch(/\bAI\b|MCP|agents?|tooling/i);
  });

  test("each profile carries the same editorial date as its sitemap entry", () => {
    for (const date of [PAGE_UPDATED.home, contentDate("about"), "2026-04-12"]) {
      const profile = profilePageSchema(date);
      expect(profile.dateModified).toBe(date);
      expect(profile.dateCreated).toBe("2026-01-01");
    }
  });
});
