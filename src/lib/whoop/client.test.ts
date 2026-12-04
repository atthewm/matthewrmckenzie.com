import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { fetchDashboardData, clearDashboardCache } from "./client";
import { toPublicWhoop } from "./public";
import { records } from "@/test/session-kv";

const { account, validToken } = vi.hoisted(() => ({ account: vi.fn(), validToken: vi.fn() }));
vi.mock("./tokens", () => ({ getTokens: account, getValidAccessToken: validToken }));
vi.mock("./kv", async () => {
  const store = await import("@/test/session-kv");
  return { ...store, kvGet: async (key: string) => store.records.get(key) ?? null };
});

const mainSleep = { id: "main-sleep", nap: false, score_state: "SCORED", score: { sleep_performance_percentage: 80 } };
const recovery = { cycle_id: 17, sleep_id: "main-sleep", score_state: "SCORED", score: { recovery_score: 0 } };
const workout = { id: 5, start: "2026-12-04T12:00:00Z", score: { strain: 6, kilojoule: 1000 } };
const profile = { user_id: 123, first_name: "Example" };

function upstream(sleep: unknown, recoveryForCycle: unknown) {
  const responses = new Map<string, unknown>([
    ["/v1/user/profile/basic", profile],
    ["/v1/user/body_measurement", { height_meter: 1.7 }],
    ["/v1/activity/workout?limit=5", { records: [workout] }],
    ["/v2/cycle?limit=1", { records: [{ id: 17, score: { strain: 10, kilojoule: 4000 } }] }],
    ["/v2/cycle/17/sleep", sleep],
    ["/v2/cycle/17/recovery", recoveryForCycle],
    // The most recent sleep in the collection is a nap from later the same day.
    ["/v2/activity/sleep?limit=1", { records: [{ ...mainSleep, id: "later-nap", nap: true }] }],
  ]);
  const fetchMock = vi.fn(async (input: string) => {
    const url = new URL(input);
    const path = url.pathname.replace(/^\/developer/, "") + url.search;
    return responses.has(path) ? Response.json(responses.get(path)) : new Response(null, { status: 404 });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

beforeEach(() => {
  records.clear();
  account.mockReset().mockResolvedValue({ accessToken: "test-only", refreshToken: "test-only", expiresAt: 0 });
  validToken.mockReset().mockResolvedValue("test-only");
});
afterEach(() => vi.unstubAllGlobals());

test("uses current-cycle scores even after a nap, with a fresh cache namespace", async () => {
  const oldKey = "whoop:dashboard_cache";
  records.set(oldKey, JSON.stringify({ connected: true, lastSynced: new Date().toISOString() }));
  const fetchMock = upstream(mainSleep, recovery);
  const result = await fetchDashboardData();
  expect(result).toMatchObject({ latestSleep: mainSleep, latestRecovery: recovery, profile, recentWorkouts: [workout] });
  expect(toPublicWhoop(result)).toMatchObject({
    latestSleep: { score: { sleep_performance_percentage: 80 } },
    latestRecovery: { score: { recovery_score: 0 } },
    recentWorkouts: [{ id: 0, day: "2026-12-04" }],
    profile: null, bodyMeasurement: null,
  });
  const calls = fetchMock.mock.calls.length;
  expect(await fetchDashboardData()).toEqual(result);
  expect(fetchMock).toHaveBeenCalledTimes(calls);
  expect(validToken).toHaveBeenCalledTimes(1);
  account.mockResolvedValueOnce(null);
  expect(await fetchDashboardData()).toEqual({ connected: false });
  expect(validToken).toHaveBeenCalledTimes(1);
  await clearDashboardCache();
  expect(records.size).toBe(0);
});

test.each([
  ["nap", { ...mainSleep, nap: true }],
  ["pending sleep", { ...mainSleep, score_state: "PENDING_SCORE" }],
])("omits %s and pending recovery without substituting another cycle", async (_name, sleep) => {
  upstream(sleep, { ...recovery, score_state: "PENDING_SCORE" });
  expect(await fetchDashboardData()).toMatchObject({ latestSleep: null, latestRecovery: null });
});
