import { expect, test } from "vitest";
import { windowTabTarget } from "./Window";

// A null target leaves the keystroke to the browser's native Tab order.
function windowWithControls(count = 3) {
  const controls = Array.from({ length: count }, () => ({} as HTMLElement));
  const ownerDocument = { activeElement: null as Element | null };
  const dialog = { ownerDocument, querySelectorAll: () => controls } as unknown as HTMLElement;
  function tabFrom(element: HTMLElement, backwards = false) {
    ownerDocument.activeElement = element;
    return windowTabTarget(dialog, backwards);
  }
  return { dialog, controls, tabFrom };
}

test("the first Shift+Tab on a restored dialog wraps to its own last control", () => {
  const { dialog, controls, tabFrom } = windowWithControls();
  expect(tabFrom(dialog, true)).toBe(controls[2]);
});

test("the first forward Tab from the dialog still uses native focus order", () => {
  const { dialog, tabFrom } = windowWithControls();
  expect(tabFrom(dialog)).toBeNull();
});

test("both edges wrap and interior controls keep their normal Tab order", () => {
  const { controls: [first, middle, last], tabFrom } = windowWithControls();
  expect(tabFrom(first, true)).toBe(last);
  expect(tabFrom(last)).toBe(first);
  expect(tabFrom(first)).toBeNull();
  expect(tabFrom(middle)).toBeNull();
  expect(tabFrom(middle, true)).toBeNull();
  expect(tabFrom(last, true)).toBeNull();
});

test("a single control retains focus in both directions", () => {
  const { dialog, controls: [only], tabFrom } = windowWithControls(1);
  expect(tabFrom(dialog, true)).toBe(only);
  expect(tabFrom(only)).toBe(only);
  expect(tabFrom(only, true)).toBe(only);
});

test("a dialog without controls has no wrap target", () => {
  const { dialog, tabFrom } = windowWithControls(0);
  expect(tabFrom(dialog, true)).toBeNull();
  expect(tabFrom(dialog)).toBeNull();
});
