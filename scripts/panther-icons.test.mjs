import { describe, expect, test } from "vitest";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

// The desktop icons ship as lossless WebP with the PNG as fallback. This test
// keeps the two in step: every PNG has a WebP copy with the same pixels,
// except the few the icon component lists as PNG only.
const dir = path.join(process.cwd(), "public/icons/panther");
const component = readFileSync(path.join(process.cwd(), "src/components/desktop/PantherIcons.tsx"), "utf8");
const pngOnly = new Set((component.match(/const PNG_ONLY = new Set\(\[([^\]]*)\]\)/)?.[1] ?? "").match(/[a-z0-9-]+\.png/g) ?? []);
const pngs = readdirSync(dir).filter((file) => file.endsWith(".png"));
const converted = pngs.filter((file) => !pngOnly.has(file));
const toWebp = (file) => file.replace(/\.png$/, ".webp");
const size = (file) => statSync(path.join(dir, file)).size;
const pixels = (file) => sharp(path.join(dir, file)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });

/** Same image: equal RGBA, except that color under a fully clear pixel is not seen. */
function samePixels(a, b) {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i += 4) {
    if (a[i + 3] !== b[i + 3]) return false;
    if (a[i + 3] === 0) continue;
    if (a[i] !== b[i] || a[i + 1] !== b[i + 1] || a[i + 2] !== b[i + 2]) return false;
  }
  return true;
}

describe("desktop icons", () => {
  test("the WebP copies are lighter than the PNG files", () => {
    expect(converted.length).toBeGreaterThan(40);
    const png = converted.reduce((sum, file) => sum + size(file), 0);
    const webp = converted.reduce((sum, file) => sum + size(toWebp(file)), 0);
    expect(webp).toBeLessThan(png * 0.75);
  });

  test.each(converted)("%s has a WebP copy with the same pixels", async (png) => {
    const [a, b] = await Promise.all([pixels(png), pixels(toWebp(png))]);
    expect([b.info.width, b.info.height]).toEqual([a.info.width, a.info.height]);
    expect(samePixels(a.data, b.data)).toBe(true);
  });

  test("the PNG only icons exist and have no WebP copy", () => {
    expect(pngOnly.size).toBeGreaterThan(0);
    for (const png of pngOnly) {
      expect(pngs).toContain(png);
      expect(existsSync(path.join(dir, toWebp(png)))).toBe(false);
    }
  });

  test("the icon component offers WebP first and keeps the PNG as fallback", () => {
    expect(component).toMatch(/<source[^>]*type="image\/webp"/);
    expect(component).toMatch(/<img\s/);
  });
});
