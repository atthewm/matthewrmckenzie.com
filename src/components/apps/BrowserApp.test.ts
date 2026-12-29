import { expect, test, vi } from "vitest";
import { isBlankLocalFrame } from "./BrowserApp";

const origin = "https://site.example";

test.each(["https://cal.com/example", "https://site.example.other.test", "http://site.example"])(
  "does not read an external document at %s",
  src => {
    const read = vi.fn(() => null);
    const frame = { src, get contentDocument() { return read(); } };
    expect(isBlankLocalFrame(frame, origin)).toBe(false);
    expect(read).not.toHaveBeenCalled();
  },
);

test("keeps the blank page fallback for the site's own documents", () => {
  const src = origin + "/contact";
  const empty = { body: { innerHTML: "" } } as Document;
  const loaded = { body: { innerHTML: "<main>Contact</main>" } } as Document;
  expect(isBlankLocalFrame({ src, contentDocument: empty }, origin)).toBe(true);
  expect(isBlankLocalFrame({ src, contentDocument: loaded }, origin)).toBe(false);
  expect(isBlankLocalFrame({ src, contentDocument: null }, origin)).toBe(false);
});

test("a redirect that denies access is not evidence of an empty page", () => {
  const frame = {
    src: origin + "/redirect",
    get contentDocument(): never { throw new DOMException("Denied", "SecurityError"); },
  };
  expect(isBlankLocalFrame(frame, origin)).toBe(false);
});
