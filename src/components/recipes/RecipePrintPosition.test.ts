import { afterEach, expect, it, vi } from "vitest";
import { retainRecipePosition } from "./RecipePrintPosition";

afterEach(() => { vi.unstubAllGlobals(); });

function screen() {
  const page = { scrollTop: 0 };
  const media = Object.assign(new EventTarget(), { matches: false });
  const doc = Object.assign(new EventTarget(), { scrollingElement: page });
  const browser = Object.assign(new EventTarget(), { matchMedia: () => media });
  vi.stubGlobal("document", doc);
  vi.stubGlobal("window", browser);
  const scroll = (top: number) => {
    page.scrollTop = top;
    doc.dispatchEvent(new Event("scroll"));
  };
  const change = (active: boolean) => {
    media.matches = active;
    media.dispatchEvent(new Event("change"));
  };
  return { page, media, browser, scroll, change };
}

it("restores the last screen position when the print layout clamps it before change", () => {
  const { page, media, scroll, change } = screen();
  const cleanup = retainRecipePosition();
  scroll(1600);
  media.matches = true;
  scroll(607);
  change(true);
  scroll(300);
  change(false);
  expect(page.scrollTop).toBe(1600);
  scroll(425);
  change(false);
  expect(page.scrollTop).toBe(425);
  cleanup?.();
});

it("captures a final movement before printing and does not force a later scroll upward", () => {
  const { page, browser, scroll, change } = screen();
  const cleanup = retainRecipePosition();
  page.scrollTop = 700;
  browser.dispatchEvent(new Event("beforeprint"));
  change(true);
  scroll(607);
  change(false);
  expect(page.scrollTop).toBe(700);
  change(true);
  page.scrollTop = 810;
  change(false);
  expect(page.scrollTop).toBe(810);
  cleanup?.();
});

it("drops the old recipe's position when the reader changes during print", () => {
  const { page, change, scroll } = screen();
  const cleanup = retainRecipePosition();
  scroll(1600);
  change(true);
  cleanup?.();
  scroll(0);
  const closeNext = retainRecipePosition();
  change(false);
  expect(page.scrollTop).toBe(0);
  closeNext?.();
});
