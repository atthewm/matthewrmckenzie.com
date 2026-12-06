import { beforeEach, expect, test, vi } from "vitest";
import { GET } from "./route";
import { getTokens, getValidAccessToken } from "@/lib/whoop/tokens";

vi.mock("@/lib/whoop/tokens", () => ({ getTokens: vi.fn(), getValidAccessToken: vi.fn() }));

const secret = "scheduled-renewal-test-fixture";
const grant = { accessToken: "access-fixture", refreshToken: "refresh-fixture", expiresAt: 123456 };
const invoke = (bearer?: string) => GET(new Request("https://example.test/api/whoop/refresh", {
  headers: bearer ? { Authorization: `Bearer ${bearer}` } : {},
}));

beforeEach(() => {
  vi.resetAllMocks();
  vi.stubEnv("CRON_SECRET", secret);
});

test("refuses anonymous requests before accessing the account", async () => {
  expect((await invoke()).status).toBe(401);
  expect((await invoke("wrong")).status).toBe(401);
  expect(getTokens).not.toHaveBeenCalled();
});

test("renews the grant for the next hour and only exposes its status", async () => {
  vi.mocked(getTokens).mockResolvedValue(grant);
  vi.mocked(getValidAccessToken).mockResolvedValue("replacement-fixture");
  const response = await invoke(secret);
  expect(getValidAccessToken).toHaveBeenCalledWith(grant, { minValiditySeconds: 3600 });
  expect(response.status).toBe(200);
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(await response.json()).toEqual({ connected: true });
});

test("distinguishes a missing or revoked grant from a retryable failure", async () => {
  vi.mocked(getTokens).mockResolvedValueOnce(null).mockResolvedValue(grant);
  expect((await invoke(secret)).status).toBe(409);
  expect(getValidAccessToken).not.toHaveBeenCalled();
  vi.mocked(getValidAccessToken).mockResolvedValueOnce(null).mockRejectedValueOnce(new Error("upstream"));
  expect((await invoke(secret)).status).toBe(409);
  expect((await invoke(secret)).status).toBe(503);
});
