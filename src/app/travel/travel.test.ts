import { describe, expect, it } from "vitest";
import { bagItems, checkedBag, emptyBag, isBag, toggle } from "./packing";
import { callPlan, dinners, freeTime, minutes, places, showTime, supperOptions } from "./planners";
import { addressWarning, guidePage, isRaster, photoGroups, sheetPage } from "./pages";
import { recipes } from "@/content/recipes/index";

describe("Travel windows", () => {
  it("reserves time to get back, including a window shorter than the return", () => {
    expect(freeTime("10:00", "11:00", "15")).toEqual({gap: 60, available: 45, reserve: 15, leave: 645});
    expect(freeTime("10:00", "10:05", "10")?.available).toBe(0);
    expect(freeTime("10:00", "10:05", "0")?.available).toBe(5);
    expect(freeTime("10:00", "10:05", "")).toBeNull();
    expect(freeTime("10:00", "09:05", "0")).toBeNull();
    expect(freeTime("10:00", "12:00", "-1")).toBeNull();
    expect(freeTime("", "12:00", "5")).toBeNull();
    expect(minutes("24:00")).toBeNaN();
    expect(showTime(0)).toBe("12:00 am");
    expect(showTime(720)).toBe("12:00 pm");
  });

  it("matches real recipe pages and sorts dinner by missing ingredients", () => {
    for (const dinner of dinners) expect(recipes.some(recipe => recipe.slug === dinner.slug && recipe.category === "Dinner")).toBe(true);
    expect(supperOptions(3, 2, [])).toEqual([]);
    expect(supperOptions(60, 0, []).map(i => i.slug)).toEqual(["cowboy-caviar-lupini"]);
    const chicken = ["Parmesan", "Bread crumbs", "Chicken tenders", "Butter"];
    expect(supperOptions(54, 1, chicken).some(i => i.slug.includes("chicken"))).toBe(false);
    expect(supperOptions(55, 1, chicken)[0].slug).toBe("parmesan-crusted-baked-chicken-tenders");
    expect(supperOptions(55, 1, chicken)[0].missing).toEqual([]);
  });

  it("uses the offset on the proposed date in both cities", () => {
    const december = callPlan("2026-12-21", "10:00", places.London);
    expect(december.proposal[0].there.time).toEqual("16:00");
    expect(december.overlap).toMatchObject({ from: 540, to: 660 });
    expect(callPlan("2026-12-21", "05:00", places.Sydney).overlap?.fromThere.date).toBe("2026-12-22");
    const march = callPlan("2026-03-16", "10:00", places.London);
    expect(march.proposal[0].there.time).toEqual("15:00");
    expect(march.overlap).toMatchObject({ from: 540, to: 720 });
    expect(callPlan("2026-12-20", "10:00", places.London).overlap).toBeNull();
    expect(callPlan("2026-12-21", "13:00", places.Tokyo).proposal[0].there.date).toBe("2026-12-22");
    expect(callPlan("2026-12-21", "08:00", places.Mumbai).proposal[0].there.time).toBe("19:30");
  });

  it("exposes nonexistent and duplicate clock readings instead of guessing", () => {
    expect(callPlan("2026-03-08", "02:30", places.London).proposal).toEqual([]);
    expect(callPlan("2026-11-01", "01:30", places.London).proposal.map(p => p.there.time)).toEqual(["06:30","07:30"]);
    expect(callPlan("", "", places.London)).toEqual({ proposal: [], overlap: null });
  });
});

describe("Browser-only travel documents", () => {
  it("includes only the active packing list and handles bad storage", () => {
    expect(isBag(emptyBag)).toBe(true);
    expect(isBag({ ...emptyBag, activities: ["constructor"] })).toBe(false);
    expect(isBag({ ...emptyBag, packed: [42] })).toBe(false);
    expect(isBag(null)).toBe(false);
    const bag = { ...emptyBag, laundry: true, activities: ["Running"], extras: ["Book"], packed: ["Book", "Socks 3"] };
    expect(bagItems(bag)).toContain("Running shoes");
    expect(bagItems(bag)).not.toContain("Walking shoes");
    expect(checkedBag(bag)).toContain("[x] Book");
    expect(checkedBag(bag)).not.toContain("[x] Socks 3");
    expect(toggle(toggle([], "Book"), "Book")).toEqual([]);
  });

  it("accepts only raster photo signatures", () => {
    expect(isRaster(new Uint8Array([255,216,255,224]))).toBe(true);
    expect(isRaster(new TextEncoder().encode("RIFF1234WEBP"))).toBe(true);
    expect(isRaster(new TextEncoder().encode("<svg/>"))).toBe(false);
  });

  it("flags common home addresses without blocking a street name on its own", () => {
    expect(addressWarning("Austin", "Meet at 123 Example Street", [])).toBe(true);
    expect(addressWarning("Austin", "Walk 2 blocks on Main Street", [])).toBe(false);
    for (const suffix of ["Parkway", "Trail", "Terrace"]) {
      expect(addressWarning("Austin", "123 Example " + suffix, [])).toBe(true);
    }
    expect(addressWarning("Austin", "Walk east along Example Street", [])).toBe(false);
    expect(addressWarning("Austin", "Walk east", [{ name: "My home", note: "", image: "" }])).toBe(true);
  });

  it("escapes walk notes and never turns user text into requests", () => {
    const body = guidePage("A & B", "<script>alert(1)</script>", [
      { name: "Two & Three", note: "<img>", image: "https://example.org/photo" },
      { name: "Museum", note: "Next", image: "data:image/svg+xml,<svg>" },
    ]);
    expect(body).toContain("A &amp; B");
    expect(body).toContain("&lt;script&gt;");
    expect(body).not.toMatch(/<script|<img|example\.org|<svg/);
    expect(body).toContain("Content-Security-Policy");
  });

  it("groups nonconsecutive photos by visit and exports captions, no original file details", () => {
    const items = ["East", "West", " East "].map((visit, i) => ({
      visit, image: "data:image/jpeg;base64,YQ==", caption: "<caption " + i + ">", filename: "PRIVATE",
    }));
    expect(photoGroups(items)).toEqual([["East", [0, 2]], ["West", [1]]]);
    const html = sheetPage(items);
    expect(html.match(/<figure>/g)).toHaveLength(3);
    expect(html).toContain("&lt;caption 1&gt;");
    expect(html).not.toMatch(/PRIVATE|<script|<caption/);
  });
});
