import { afterEach, expect, test, vi } from "vitest";
import { whenReady } from "./usePlaylist";

afterEach(() => vi.unstubAllGlobals());

test("only open players initialize after the API arrives and reopening reuses it", () => {
  const original = vi.fn();
  const appendChild = vi.fn();
  vi.stubGlobal("window", { onYouTubeIframeAPIReady: original });
  vi.stubGlobal("document", { createElement: () => ({}), head: { appendChild } });
  const closed = vi.fn();
  const first = vi.fn();
  const second = vi.fn();
  const cancel = whenReady(closed);
  cancel();
  whenReady(first);
  whenReady(second);
  expect(appendChild).toHaveBeenCalledTimes(1);
  expect(first).not.toHaveBeenCalled();
  Object.assign(window, { YT: { Player: class {} } });
  window.onYouTubeIframeAPIReady?.();
  expect(closed).not.toHaveBeenCalled();
  expect(first).toHaveBeenCalledTimes(1);
  expect(second).toHaveBeenCalledTimes(1);
  expect(original).toHaveBeenCalledTimes(1);
  expect(window.onYouTubeIframeAPIReady).toBe(original);
  whenReady(first);
  expect(first).toHaveBeenCalledTimes(2);
  expect(appendChild).toHaveBeenCalledTimes(1);
});
