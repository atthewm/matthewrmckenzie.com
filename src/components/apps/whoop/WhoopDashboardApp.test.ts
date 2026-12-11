import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { whoopAuthError } from "@/lib/whoop/auth-feedback";
import WhoopDashboardApp from "./WhoopDashboardApp";

const mock = vi.hoisted(() => ({ owner: false, feed: { status: "disconnected" } as { status: string; data?: object } }));
vi.mock("@/hooks/useOwnerSession", () => ({ useOwnerSession: () => ({ owner: mock.owner, ready: true }) }));
vi.mock("@/hooks/useWhoopFeed", () => ({ useWhoopFeed: () => ({ feed: mock.feed, refresh: vi.fn() }) }));
const render = () => renderToStaticMarkup(createElement(WhoopDashboardApp));

test("unconnected visitors do not get static stats or an owner OAuth action", () => {
  mock.owner = false;
  mock.feed = { status: "disconnected" };
  const html = render();
  expect(html).toContain("No live readings are available");
  expect(html).not.toMatch(/Snapshot from WHOOP|Click to enlarge|WHOOP Age/);
  expect(html).not.toContain("Connect WHOOP");
});

test("the owner gets a real connect action rather than the static fallback", () => {
  mock.owner = true;
  mock.feed = { status: "disconnected" };
  expect(render()).toContain("Connect WHOOP");
  expect(render()).not.toContain("Snapshot from WHOOP");
});

test("transient failure keeps retry and never tells the owner to reauthorize", () => {
  mock.owner = true;
  mock.feed = { status: "unavailable" };
  const html = render();
  expect(html).toContain("Retry");
  expect(html).not.toContain("Connect WHOOP");
  expect(html).not.toContain("Snapshot from WHOOP");
});

test("the connected feed displays its Strain reading without archived content", () => {
  mock.owner = true;
  mock.feed = { status: "connected", data: {
    connected: true, profile: null, bodyMeasurement: null, lastSynced: "2026-12-10T20:00:00Z",
    latestRecovery: null, latestSleep: null, latestCycle: { score: { strain: 12.3, kilojoule: 1200 } },
    recentWorkouts: [],
  } };
  const html = render();
  expect(html).toContain("12.3");
  expect(html).not.toContain("Snapshot from WHOOP");
});

test("arbitrary URL text is never presented as a server result", () => {
  expect(whoopAuthError("invented message")).not.toContain("invented message");
  expect(whoopAuthError("The connection request expired. Please connect again.")).toContain("same browser");
});
