import { createHash, randomBytes } from "node:crypto";
import { beforeEach, expect, test, vi } from "vitest";
import { fetchDashboardData, type WhoopDashboardData } from "@/lib/whoop/client";
import { GET } from "./route";

vi.mock("@/lib/whoop/client", () => ({ fetchDashboardData: vi.fn() }));
const bearer = randomBytes(32).toString("hex");
const synced = "2026-12-03T14:00:00.000Z";
const base = {
  connected: true, lastSynced: synced,
  profile: { email: "private@example.test" }, recentWorkouts: [{ id: 1 }],
  latestSleep: { nap: false, score_state: "SCORED", score: {
    sleep_efficiency_percentage: 83.7, sleep_performance_percentage: 70, respiratory_rate: 12,
  } },
} as unknown as WhoopDashboardData;

function get(authorization: string | null = `Bearer ${bearer}`) {
  const headers = new Headers();
  if (authorization !== null) headers.set("Authorization", authorization);
  return GET(new Request("https://example.test/api/watch/whoop/sleep-efficiency", { headers }));
}

beforeEach(() => {
  vi.stubEnv("POD_WATCH_PAIRING_SHA256", createHash("sha256").update(bearer).digest("hex"));
  vi.mocked(fetchDashboardData).mockReset().mockResolvedValue(base);
});

test("requires pairing before accessing the WHOOP account or cache", async () => {
  for (const auth of [null, "Basic example", `Bearer ${randomBytes(32).toString("hex")}`]) {
    const response = await get(auth);
    expect(response.status).toBe(403);
    expect(response.headers.get("cache-control")).toBe("private, no-store");
    expect(response.headers.get("vary")).toBe("Authorization");
    expect(await response.json()).toEqual({ error: "Watch pairing required" });
  }
  vi.stubEnv("POD_WATCH_PAIRING_SHA256", "");
  expect((await get()).status).toBe(503);
  expect(fetchDashboardData).not.toHaveBeenCalled();
});

test("returns only sleep efficiency and the original sync time", async () => {
  const response = await get();
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toBe("private, no-store");
  expect(response.headers.get("vary")).toBe("Authorization");
  expect(await response.json()).toEqual({ sleepEfficiency: 83.7, lastSynced: synced });
  expect(fetchDashboardData).toHaveBeenCalledTimes(1);
});

test.each([
  { value: 0, expected: 0 }, { value: 100, expected: 100 },
  { value: -1, expected: null }, { value: 101, expected: null }, { value: undefined, expected: null },
])("validates percentage $value", async ({ value, expected }) => {
  const sleep = base.latestSleep!;
  vi.mocked(fetchDashboardData).mockResolvedValue({
    ...base, latestSleep: { ...sleep, score: { ...sleep.score!, sleep_efficiency_percentage: value } },
  });
  expect(await (await get()).json()).toEqual({ sleepEfficiency: expected, lastSynced: synced });
});

test("handles unscored sleep, naps, disconnected accounts and unavailable data", async () => {
  const sleep = base.latestSleep!;
  for (const latestSleep of [null, { ...sleep, nap: true }, { ...sleep, score_state: "PENDING_SCORE" as const }]) {
    vi.mocked(fetchDashboardData).mockResolvedValue({ ...base, latestSleep });
    expect(await (await get()).json()).toEqual({ sleepEfficiency: null, lastSynced: synced });
  }
  vi.mocked(fetchDashboardData).mockResolvedValue({ connected: false });
  const disconnected = await get();
  expect(disconnected.status).toBe(200);
  expect(await disconnected.json()).toEqual({ sleepEfficiency: null, lastSynced: null });
  vi.mocked(fetchDashboardData).mockRejectedValue(new Error("private upstream detail"));
  const failed = await get();
  expect(failed.status).toBe(503);
  expect(await failed.json()).toEqual({ sleepEfficiency: null, lastSynced: null });
});
