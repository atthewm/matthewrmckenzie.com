import { expect, test } from "vitest";
import { fitWindow, resizeWindow } from "./windowBounds";

const screen = { innerWidth: 951, innerHeight: 620 };
const frame = { x: 80, y: 80, width: 640, height: 410 };

test("restore fits a large board between the menu bar and Dock without altering saved bounds", () => {
  const board = { x: 14, y: 33, width: 1412, height: 783 };
  expect(fitWindow(board, screen)).toEqual({ x: 0, y: 26, width: 951, height: 520 });
  expect(fitWindow(board, { innerWidth: 1440, innerHeight: 900 })).toEqual(board);
});

test("dragging past either corner keeps the whole window available", () => {
  expect(fitWindow({ ...frame, x: -574, y: 0 }, screen)).toEqual({ ...frame, x: 0, y: 26 });
  expect(fitWindow({ ...frame, x: 1200, y: 879 }, screen)).toEqual({ ...frame, x: 311, y: 136 });
});

test("resize limits preserve the opposite edge and minimum dimensions", () => {
  expect(resizeWindow(frame, "nw", -900, -900, screen)).toEqual({ x: 0, y: 26, width: 720, height: 464 });
  expect(resizeWindow(frame, "se", 900, 900, screen)).toEqual({ ...frame, width: 871, height: 466 });
  expect(resizeWindow(frame, "sw", 900, -900, screen)).toEqual({ x: 400, y: 80, width: 320, height: 200 });
  expect(resizeWindow(frame, "ne", -900, 900, screen)).toEqual({ x: 80, y: 290, width: 320, height: 200 });
});
