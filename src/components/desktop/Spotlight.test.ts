import { expect, test, vi } from "vitest";
import { handleSpotlightTab } from "./Spotlight";

function fixture() {
  const input = { focus: vi.fn() } as unknown as HTMLInputElement;
  const clear = { focus: vi.fn() } as unknown as HTMLButtonElement;
  function key(target: HTMLElement, options: Partial<KeyboardEvent> = {}) {
    return { key: "Tab", target, preventDefault: vi.fn(), ...options } as unknown as KeyboardEvent;
  }
  return { input, clear, key };
}

test.each([false, true])("Tab stays in an empty Spotlight (shift=%s)", shiftKey => {
  const { input, key } = fixture();
  const event = key(input, { shiftKey });
  handleSpotlightTab(event, input, null);
  expect(event.preventDefault).toHaveBeenCalledOnce();
  expect(input.focus).toHaveBeenCalledOnce();
});

test.each([false, true])("Tab cycles between search and Clear (shift=%s)", shiftKey => {
  const { input, clear, key } = fixture();
  const fromInput = key(input, { shiftKey });
  handleSpotlightTab(fromInput, input, clear);
  expect(fromInput.preventDefault).toHaveBeenCalledOnce();
  expect(clear.focus).toHaveBeenCalledOnce();
  expect(input.focus).not.toHaveBeenCalled();

  const fromClear = key(clear, { shiftKey });
  handleSpotlightTab(fromClear, input, clear);
  expect(fromClear.preventDefault).toHaveBeenCalledOnce();
  expect(input.focus).toHaveBeenCalledOnce();
});

test("composition, browser shortcuts and other keys keep their own handlers", () => {
  const { input, clear, key } = fixture();
  for (const options of [{ isComposing: true }, { ctrlKey: true }, { altKey: true },
    { metaKey: true }, { key: "Escape" }, { key: "ArrowDown" }, { key: "Enter" }]) {
    const event = key(input, options);
    handleSpotlightTab(event, input, clear);
    expect(event.preventDefault).not.toHaveBeenCalled();
  }
  expect(input.focus).not.toHaveBeenCalled();
  expect(clear.focus).not.toHaveBeenCalled();
});
