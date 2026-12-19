import { MENU_BAR_HEIGHT, DESKTOP_DOCK_CLEARANCE, type WindowState } from "@/hooks/useDesktopStore";

type Frame = Pick<WindowState, "x" | "y" | "width" | "height">;
type Screen = Pick<Window, "innerWidth" | "innerHeight">;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Fit a saved or moved window without permanently shrinking a saved desktop. */
export function fitWindow(frame: Frame, screen: Screen): Frame {
  const bottom = Math.max(MENU_BAR_HEIGHT + 1, screen.innerHeight - DESKTOP_DOCK_CLEARANCE);
  const width = Math.min(frame.width, screen.innerWidth);
  const height = Math.min(frame.height, bottom - MENU_BAR_HEIGHT);
  return {
    width, height,
    x: clamp(frame.x, 0, screen.innerWidth - width),
    y: clamp(frame.y, MENU_BAR_HEIGHT, bottom - height),
  };
}

/** Move only the edges being dragged. The opposite corner stays anchored. */
export function resizeWindow(start: Frame, dir: string, dx: number, dy: number, screen: Screen): Frame {
  const { x, y, width, height } = fitWindow(start, screen);
  const right = x + width;
  const bottom = y + height;
  const left = dir.includes("w") ? clamp(x + dx, 0, right - Math.min(320, width)) : x;
  const top = dir.includes("n") ? clamp(y + dy, MENU_BAR_HEIGHT, bottom - Math.min(200, height)) : y;
  const endX = dir.includes("e") ? clamp(right + dx, x + 320, screen.innerWidth) : right;
  const endY = dir.includes("s") ? clamp(bottom + dy, y + 200, screen.innerHeight - DESKTOP_DOCK_CLEARANCE) : bottom;
  return { x: left, y: top, width: endX - left, height: endY - top };
}
