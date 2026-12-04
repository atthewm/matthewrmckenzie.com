import { createHash, randomBytes } from "node:crypto";
import { beforeEach, describe, expect, test, vi } from "vitest";

const { take, increment } = vi.hoisted(() => ({ take: vi.fn(), increment: vi.fn() }));
vi.mock("@/lib/request-guard", () => ({ createWindowLimiter: () => ({ take }) }));
vi.mock("@/lib/whoop/kv", () => ({ kvIncr: increment }));
import { POST } from "./route";

const bearer = randomBytes(32).toString("hex");
const fixture = { email: "owner@example.test", password: randomBytes(24).toString("hex") };
const url = "https://example.test/api/watch/pod/session";
function post(body: string = JSON.stringify(fixture), authorization: string = `Bearer ${bearer}`, extra: Record<string, string> = {}) {
  return new Request(url, { method: "POST", headers: { "content-type": "application/json", authorization, ...extra }, body });
}

beforeEach(() => {
  vi.stubEnv("POD_WATCH_PAIRING_SHA256", createHash("sha256").update(bearer).digest("hex"));
  vi.stubEnv("KV_REST_API_URL", "https://example.test");
  vi.stubEnv("KV_REST_API_TOKEN", "fixture");
  take.mockReset().mockReturnValue({ allowed: true });
  increment.mockReset().mockResolvedValue(1);
});

describe("Eight Sleep watch sign-in", () => {
  test("requires pairing before reading credentials, counting attempts or reaching the provider", async () => {
    const vendor = vi.spyOn(globalThis, "fetch");
    for (const auth of ["", "Basic test", `Bearer ${randomBytes(32).toString("hex")}`]) {
      const req = post("invalid", auth);
      const response = await POST(req);
      expect(response.status).toBe(403);
      expect(response.headers.get("cache-control")).toContain("no-store");
      expect(req.bodyUsed).toBe(false);
    }
    vi.stubEnv("POD_WATCH_PAIRING_SHA256", "");
    expect((await POST(post())).status).toBe(503);
    expect(increment).not.toHaveBeenCalled();
    expect(vendor).not.toHaveBeenCalled();
  });

  test("bounds JSON and streamed bodies without relying on Content-Length", async () => {
    const vendor = vi.spyOn(globalThis, "fetch");
    expect((await POST(post("", undefined, { "content-length": "4097" }))).status).toBe(413);
    expect((await POST(post("x".repeat(5000)))).status).toBe(413);
    expect((await POST(post("{"))).status).toBe(400);
    expect((await POST(post("{}"))).status).toBe(400);
    expect((await POST(post("{}", undefined, { "content-type": "text/plain" }))).status).toBe(415);
    expect(vendor).not.toHaveBeenCalled();
  });

  test("stops excess valid-pair attempts across instances and on storage failure", async () => {
    const vendor = vi.spyOn(globalThis, "fetch");
    increment.mockResolvedValue(9);
    expect((await POST(post())).status).toBe(429);
    increment.mockRejectedValue(new Error());
    expect((await POST(post())).status).toBe(503);
    take.mockReturnValue({ allowed: false });
    expect((await POST(post())).headers.get("retry-after")).toBe("60");
    expect(vendor).not.toHaveBeenCalled();
  });

  test("uses the installed SDK to authenticate and returns only the short-lived session", async () => {
    const vendorToken = randomBytes(32).toString("hex");
    const vendor = vi.spyOn(globalThis, "fetch").mockResolvedValue(Response.json({ access_token: vendorToken, userId: "mine", expires_in: 3600 }));
    const response = await POST(post());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ access_token: vendorToken, userId: "mine", expires_in: 1800 });
    expect(response.headers.get("cache-control")).toContain("no-store");
    const [target, init] = vendor.mock.calls[0];
    expect(target).toBe("https://auth-api.8slp.net/v1/tokens");
    const form = init?.body as URLSearchParams;
    expect(form.get("username") === fixture.email && form.get("password") === fixture.password).toBe(true);
  });

  test.each([[401, 401], [429, 429], [500, 502]])("maps upstream %s to %s without personal details", async (upstream, returned) => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("private upstream details", { status: upstream }));
    const response = await POST(post());
    expect(response.status).toBe(returned);
    expect(await response.text()).not.toContain("private upstream details");
  });
});

const powerBody = JSON.stringify({ ...fixture, readPower: true });
function loginResponse(userId = "my-side") {
  return Response.json({ access_token: randomBytes(32).toString("hex"), userId, expires_in: 3600 });
}

describe("read-only Pod power", () => {
  test.each(["off", "smart", "smart:bedtime", "smart:initial", "smart:final", "on", "manual", "timeBased"])(
    "returns only the confirmed boolean for %s", async mode => {
      const vendor = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(loginResponse()).mockResolvedValueOnce(Response.json({
        currentState: { type: mode }, currentLevel: 35, privateVendorData: true,
      }));
      const response = await POST(post(powerBody));
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ power: mode !== "off" });
      expect(response.headers.get("cache-control")).toContain("no-store");
      expect(vendor.mock.calls.map(([url]) => url)).toEqual([
        "https://auth-api.8slp.net/v1/tokens", "https://app-api.8slp.net/v1/users/my-side/temperature",
      ]);
      const [, init] = vendor.mock.calls[1];
      expect(init).toMatchObject({ method: "GET", redirect: "error", cache: "no-store" });
      expect(new Headers(init?.headers).get("Authorization")?.startsWith("Bearer ")).toBe(true);
      expect(init?.body).toBeUndefined();
      expect(init?.signal).toBeInstanceOf(AbortSignal);
    });

  test("rejects bad pairing, bad account credentials and exhausted quota before any mattress read", async () => {
    const vendor = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(new Response(null, { status: 401 }));
    expect((await POST(post(powerBody, ""))).status).toBe(403);
    take.mockReturnValueOnce({ allowed: false });
    expect((await POST(post(powerBody))).status).toBe(429);
    expect(vendor).not.toHaveBeenCalled();
    expect((await POST(post(powerBody))).status).toBe(401);
    expect(vendor).toHaveBeenCalledTimes(1);
  });

  test("refuses write fields and caller-controlled URLs or user IDs", async () => {
    const vendor = vi.spyOn(globalThis, "fetch");
    for (const fields of [{ power: true }, { action: "off" }, { url: "https://example.test" }, { userId: "other" }]) {
      expect((await POST(post(JSON.stringify({ ...fixture, readPower: true, ...fields })))).status).toBe(400);
    }
    expect((await POST(post(JSON.stringify({ ...fixture, readPower: "true" })))).status).toBe(400);
    expect(vendor).not.toHaveBeenCalled();
    vendor.mockResolvedValueOnce(loginResponse("../other"));
    expect((await POST(post(powerBody))).status).toBe(502);
    expect(vendor).toHaveBeenCalledTimes(1);
  });

  test("explicit false preserves the original login response without reading power", async () => {
    const vendor = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(loginResponse());
    const result = await POST(post(JSON.stringify({ ...fixture, readPower: false })));
    expect(result.status).toBe(200);
    expect(Object.keys(await result.json()).sort()).toEqual(["access_token", "expires_in", "userId"]);
    expect(vendor).toHaveBeenCalledTimes(1);
  });

  test.each([[401, 502], [403, 502], [500, 502], [429, 429]])("isolates vendor status %s", async (upstream, expected) => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(loginResponse()).mockResolvedValueOnce(new Response("private details", { status: upstream }));
    const result = await POST(post(powerBody));
    expect(result.status).toBe(expected);
    expect(await result.text()).not.toContain("private details");
  });

  test.each(["not JSON", "{}", '{"currentState":{"type":"smart:unknown"}}'])("does not infer power from an unrecognized response", async payload => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(loginResponse()).mockResolvedValueOnce(new Response(payload));
    const result = await POST(post(powerBody));
    expect(result.status).toBe(502);
    expect(await result.json()).toEqual({ error: "Power unavailable" });
  });

  test("returns a bounded timeout and distinguishes it from transport failure", async () => {
    const aborted = AbortSignal.abort(new DOMException("timeout", "TimeoutError"));
    const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValueOnce(aborted);
    const vendor = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(loginResponse()).mockRejectedValueOnce(aborted.reason);
    const result = await POST(post(powerBody));
    expect(result.status).toBe(504);
    expect(timeout).toHaveBeenCalledWith(8000);
    vendor.mockResolvedValueOnce(loginResponse()).mockRejectedValueOnce(new Error("internal transport error"));
    expect((await POST(post(powerBody))).status).toBe(502);
  });
});
