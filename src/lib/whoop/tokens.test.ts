import { beforeEach, afterEach, expect, test, vi } from "vitest";
import { encrypt, decrypt } from "./crypto";
import { getTokens, getValidAccessToken, storeTokens, clearTokens } from "./tokens";

const command = vi.hoisted(() => vi.fn<(...args: (string | number)[]) => Promise<unknown>>());
vi.mock("./kv", () => ({ kvCommand: command }));
const records = new Map<string, string>();
const renew = vi.fn<typeof fetch>();
const accessKey = "whoop:access_token";
const refreshKey = "whoop:refresh_token";
const leaseKey = "whoop:refresh_lease";
const now = () => Math.floor(Date.now() / 1000);
const nextPair = () => Response.json({ access_token: "second-access", refresh_token: "second-refresh", expires_in: 3600 });

beforeEach(() => {
  vi.stubEnv("WHOOP_CLIENT_ID", "test-client");
  vi.stubEnv("WHOOP_CLIENT_SECRET", "test-secret");
  vi.stubEnv("WHOOP_ENCRYPTION_KEY", "aa".repeat(32));
  vi.stubGlobal("fetch", renew.mockReset());
  records.clear();
  // Start with exactly the four keys and encrypted values produced before this change.
  records.set(accessKey, encrypt("first-access"));
  records.set(refreshKey, encrypt("first-refresh"));
  records.set("whoop:token_expiry", String(now() - 1));
  records.set("whoop:connected", "true");
  command.mockReset().mockImplementation(async (...commandArgs) => {
    const [op, ...args] = commandArgs.map(String);
    if (op === "DEL") return args.filter(key => records.delete(key)).length;
    if (op === "SET") {
      const [key, value, nx, ex, ttl] = args;
      expect([nx, ex, Number(ttl) > 8]).toEqual(["NX", "EX", true]);
      if (records.has(key)) return null;
      records.set(key, value);
      return "OK";
    }
    expect(op).toBe("EVAL");
    const [script, keyCount, ...rest] = args;
    const keys = rest.slice(0, Number(keyCount));
    const [owner, connected, access, refresh, expiry, issued, generation] = rest.slice(Number(keyCount));
    if (script.includes("'MGET'")) return keys.map(key => records.get(key) ?? null);
    if (!script.includes("'MSET'")) {
      if (records.get(keys[0]) !== owner) return 0;
      return Number(records.delete(keys[0]));
    }
    if (owner && records.get(keys[6]) !== owner) return 0;
    if (connected === "true") {
      records.set(keys[0], access);
      records.set(keys[1], refresh);
      records.set(keys[2], expiry);
      records.set(keys[4], issued);
      if (!owner) records.set(keys[5], generation);
    }
    records.set(keys[3], connected);
    records.delete(keys[6]);
    if (!owner || connected === "false") keys.slice(7).forEach(key => records.delete(key));
    return 1;
  });
});
afterEach(() => vi.unstubAllGlobals());

test("concurrent cron and dashboard callers rotate a legacy grant once and persist both tokens", async () => {
  const observed = (await getTokens())!;
  renew.mockResolvedValue(nextPair());
  const options = { minValiditySeconds: 3600 };
  expect(await Promise.all([
    getValidAccessToken(observed, options), getValidAccessToken(observed),
  ])).toEqual(["second-access", "second-access"]);
  const updated = (await getTokens())!;
  expect(updated.refreshToken).toBe("second-refresh");
  expect(updated.generation).toBe("legacy");
  expect(await getValidAccessToken(updated, options)).toBe("second-access");
  expect(renew).toHaveBeenCalledTimes(1);
  expect((renew.mock.calls[0][1]?.body as URLSearchParams).get("scope")).toBe("offline");
  expect(decrypt(records.get(accessKey)!)).toBe("second-access");
  expect(records.get(refreshKey)).not.toBe("second-refresh");
});

test.each([
  [429, { error: "rate_limited" }], [500, { error: "invalid_grant" }],
  [401, { error: "invalid_client" }], [400, { error: "invalid_scope" }],
  [200, { access_token: "partial", expires_in: 3600 }],
])("a transient or malformed response (%s) preserves the account", async (status, body) => {
  const observed = (await getTokens())!;
  renew.mockResolvedValueOnce(Response.json(body, { status: Number(status) }));
  await expect(getValidAccessToken(observed)).rejects.toThrow();
  expect(await getTokens()).toEqual(observed);
  expect(records.has(leaseKey)).toBe(false);
});

test("an explicitly rejected grant stops retries and retains its encrypted values", async () => {
  const observed = (await getTokens())!;
  const archived = records.get(refreshKey);
  records.set("whoop:dashboard_cache:v3", "expired");
  renew.mockResolvedValueOnce(Response.json({ error: "invalid_grant" }, {status: 400}));
  expect(await getValidAccessToken(observed)).toBeNull();
  expect(await getTokens()).toBeNull();
  expect(records.get(refreshKey)).toBe(archived);
  expect(records.has("whoop:dashboard_cache:v3")).toBe(false);
});

test("disconnect prevents an in-flight rotation from recreating the account", async () => {
  const observed = (await getTokens())!;
  renew.mockImplementationOnce(async () => { await clearTokens(); return nextPair(); });
  expect(await getValidAccessToken(observed)).toBeNull();
  expect(await getTokens()).toBeNull();
});

test.each([true, false])("owner reconnection wins over a prior renewal (accepted=%s)", async accepted => {
  const observed = (await getTokens())!;
  records.set("whoop:dashboard_cache:v3", "old");
  renew.mockImplementationOnce(async () => {
    await storeTokens({ accessToken: "owner-reconnected", refreshToken: "owner-refresh", expiresAt: now() + 3600 });
    return accepted ? nextPair() : Response.json({ error: "invalid_grant" }, {status: 400});
  });
  expect(await getValidAccessToken(observed)).toBe("owner-reconnected");
  expect(records.has("whoop:dashboard_cache:v3")).toBe(false);
  const owner = (await getTokens())!;
  expect(owner.refreshToken).toBe("owner-refresh");
  expect(owner.generation).toMatch(/^[a-f0-9-]{36}$/);
  renew.mockResolvedValueOnce(nextPair());
  await getValidAccessToken(owner, { forceRefresh: true });
  expect((await getTokens())?.generation).toBe(owner.generation);
});

test("a lost lease without a published winner never returns the expired token", async () => {
  const observed = (await getTokens())!;
  renew.mockImplementationOnce(async () => {
    records.set(leaseKey, "different-lease");
    return nextPair();
  });
  await expect(getValidAccessToken(observed)).rejects.toThrow(/superseded/);
  expect(records.get(leaseKey)).toBe("different-lease");
});

test("a resource 401 can force renewal before expiry and a stale observer adopts the winner", async () => {
  records.set("whoop:token_expiry", String(now() + 3600));
  const observed = (await getTokens())!;
  expect(await getValidAccessToken(observed)).toBe("first-access");
  renew.mockResolvedValueOnce(nextPair());
  expect(await getValidAccessToken(observed, { forceRefresh: true })).toBe("second-access");
  expect(await getValidAccessToken(observed, { forceRefresh: true })).toBe("second-access");
  expect(renew).toHaveBeenCalledTimes(1);
});

test("an unacknowledged database write retries persistence without reusing the refresh token", async () => {
  const observed = (await getTokens())!;
  renew.mockImplementationOnce(async () => {
    command.mockRejectedValueOnce(new Error("storage temporarily unavailable"));
    return nextPair();
  });
  expect(await getValidAccessToken(observed)).toBe("second-access");
  expect((await getTokens())?.refreshToken).toBe("second-refresh");
  expect(renew).toHaveBeenCalledTimes(1);
});
