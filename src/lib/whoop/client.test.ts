import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { fetchDashboardData } from "./client";
import { toPublicWhoop } from "./public";
import { records } from "@/test/session-kv";

const { account, validToken } = vi.hoisted(() => ({ account: vi.fn(), validToken: vi.fn() }));
vi.mock("./tokens", () => ({ getTokens: account, getValidAccessToken: validToken }));
const { cacheCommand } = vi.hoisted(() => ({ cacheCommand: vi.fn() }));
vi.mock("./kv", () => ({ kvCommand: cacheCommand }));

const grant = { accessToken: "test-only", refreshToken: "test-only", expiresAt: 0, generation: "first" };
const cacheKey = "whoop:dashboard_cache:v3";
let generation: string | null;

const mainSleep = { id: "main-sleep", nap: false, score_state: "SCORED", score: { sleep_performance_percentage: 80 } };
const recovery = { cycle_id: 17, sleep_id: "main-sleep", score_state: "SCORED", score: { recovery_score: 0 } };
const workout = { id: "sample-uuid", start: "2026-12-04T12:00:00Z", score: { strain: 6, kilojoule: 1000 } };
const profile = { user_id: 123, first_name: "Example" };

function upstream(sleep: unknown, recoveryForCycle: unknown, overrides: [string, unknown][] = []) {
  const responses = new Map<string, unknown>([
    ["/v2/user/profile/basic", profile],
    ["/v2/user/measurement/body", { height_meter: 1.7 }],
    ["/v2/activity/workout?limit=5", { records: [workout] }],
    ["/v2/cycle?limit=1", { records: [{ id: 17, score: { strain: 10, kilojoule: 4000 } }] }],
    ["/v2/cycle/17/sleep", sleep],
    ["/v2/cycle/17/recovery", recoveryForCycle],
    // The most recent sleep in the collection is a nap from later the same day.
    ["/v2/activity/sleep?limit=1", { records: [{ ...mainSleep, id: "later-nap", nap: true }] }],
    ...overrides,
  ]);
  const fetchMock = vi.fn(async (input: string) => {
    const url = new URL(input);
    const path = url.pathname.replace(/^\/developer/, "") + url.search;
    const result = responses.get(path);
    if (result instanceof Response) return result.clone();
    return result === undefined ? new Response(null, { status: 404 }) : Response.json(result);
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

beforeEach(() => {
  records.clear();
  generation = grant.generation;
  account.mockReset().mockResolvedValue(grant);
  cacheCommand.mockReset().mockImplementation(async (
    command, script, count, connected, storedGeneration, key, observed, value, ttl,
  ) => {
    expect([command, count, connected, storedGeneration, key]).toEqual([
      "EVAL", 3, "whoop:connected", "whoop:grant_generation", cacheKey,
    ]);
    expect(script).toContain("redis.call('GET', KEYS[2])");
    if (generation !== observed) return -1;
    if (value === undefined) return records.get(key) ?? null;
    expect(ttl).toBe(3600);
    records.set(key, value);
    return "OK";
  });
  validToken.mockReset().mockResolvedValue("test-only");
});
afterEach(() => vi.unstubAllGlobals());

test("uses current-cycle scores even after a nap, with a fresh cache namespace", async () => {
  const oldKey = "whoop:dashboard_cache";
  records.set(oldKey, JSON.stringify({ connected: true, lastSynced: new Date().toISOString() }));
  records.set(oldKey + ":v2", JSON.stringify({ connected: true, lastSynced: new Date().toISOString() }));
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
  expect(JSON.parse(records.get(cacheKey)!)).toMatchObject({ generation, data: result });
});

test.each([
  ["nap", { ...mainSleep, nap: true }],
  ["pending sleep", { ...mainSleep, score_state: "PENDING_SCORE" }],
])("omits %s and pending recovery without substituting another cycle", async (_name, sleep) => {
  upstream(sleep, { ...recovery, score_state: "PENDING_SCORE" });
  expect(await fetchDashboardData()).toMatchObject({ latestSleep: null, latestRecovery: null });
});

test("treats missing individual resources and empty collections as successful reads", async () => {
  const missing = new Response(null, { status: 404 });
  upstream(missing, missing, [
    ["/v2/user/measurement/body", missing],
    ["/v2/activity/workout?limit=5", { records: [] }],
  ]);
  expect(await fetchDashboardData()).toMatchObject({
    connected: true, latestCycle: { id: 17 }, latestSleep: null, latestRecovery: null,
    bodyMeasurement: null, recentWorkouts: [],
  });
});

test.each([
  ["rejected scope", "/v2/user/profile/basic", new Response(null, { status: 403 })],
  ["rate limit", "/v2/cycle?limit=1", new Response(null, { status: 429, headers: { "Retry-After": "60" } })],
  ["server error", "/v2/cycle/17/sleep", new Response(null, { status: 503, headers: { "Retry-After": "0" } })],
  ["missing collection", "/v2/cycle?limit=1", new Response(null, { status: 404 })],
  ["malformed collection", "/v2/activity/workout?limit=5", {}],
] as const)("does not cache or report a fresh dashboard after %s", async (_reason, path, failure) => {
  upstream(mainSleep, recovery, [[path, failure]]);
  await expect(fetchDashboardData()).rejects.toThrow();
  expect(records.size).toBe(0);
});

test("does not retry a rate-limited request before WHOOP's reset window", async () => {
  const path = "/v2/cycle?limit=1";
  const rateLimit = new Response(null, { status: 429, headers: { "X-RateLimit-Reset": "60" } });
  const fetchMock = upstream(mainSleep, recovery, [[path, rateLimit]]);
  await expect(fetchDashboardData()).rejects.toThrow("429");
  expect(fetchMock.mock.calls.filter(([url]) => url.endsWith(path))).toHaveLength(1);
});

test("refreshes once after the data API rejects an access token", async () => {
  const get = upstream(mainSleep, recovery);
  const headers = (options: RequestInit) => new Headers(options.headers).get("authorization");
  const mock = vi.fn(async (url: string, options: RequestInit) => {
    if (headers(options) === "Bearer rejected") return new Response(null, { status: 401 });
    return get(url);
  });
  vi.stubGlobal("fetch", mock);
  validToken.mockResolvedValueOnce("rejected").mockResolvedValueOnce("renewed");
  expect(await fetchDashboardData()).toMatchObject({ connected: true, latestRecovery: recovery });
  expect(validToken).toHaveBeenCalledTimes(2);
  expect(validToken).toHaveBeenLastCalledWith(expect.objectContaining({ accessToken: "rejected" }), { forceRefresh: true });
});

test("a repeated 401 is unavailable until the grant is known to be invalid", async () => {
  vi.stubGlobal("fetch", vi.fn(async () => new Response(null, { status: 401 })));
  await expect(fetchDashboardData()).rejects.toThrow("401");
  expect(validToken).toHaveBeenCalledTimes(2);
  expect(records.size).toBe(0);
  validToken.mockResolvedValueOnce("rejected").mockResolvedValueOnce(null);
  expect(await fetchDashboardData()).toEqual({ connected: false });
  expect(records.size).toBe(0);
});

test("cannot return or publish an old reading after reconnection mid-request", async () => {
  const get = upstream(mainSleep, recovery);
  const oldRequest = vi.fn(async (input: string) => {
    if (input.endsWith("/sleep")) {
      generation = "second";
      account.mockResolvedValue({ ...grant, generation });
    }
    return get(input);
  });
  vi.stubGlobal("fetch", oldRequest);
  await expect(fetchDashboardData()).rejects.toThrow("connection changed");
  expect(records.has(cacheKey)).toBe(false);

  const newProfile = { ...profile, user_id: 456 };
  upstream(mainSleep, recovery, [["/v2/user/profile/basic", newProfile]]);
  expect(await fetchDashboardData()).toMatchObject({ profile: newProfile });
  expect(JSON.parse(records.get(cacheKey)!)).toMatchObject({ generation: "second", data: { profile: newProfile } });
});

test("never reads a snapshot tagged with another grant even if cleanup was delayed", async () => {
  upstream(mainSleep, recovery);
  await fetchDashboardData();
  generation = "second";
  account.mockResolvedValue({ ...grant, generation });
  const newProfile = { ...profile, user_id: 456 };
  const fetchMock = upstream(mainSleep, recovery, [["/v2/user/profile/basic", newProfile]]);
  expect(await fetchDashboardData()).toMatchObject({ profile: newProfile });
  expect(fetchMock).toHaveBeenCalled();
});
