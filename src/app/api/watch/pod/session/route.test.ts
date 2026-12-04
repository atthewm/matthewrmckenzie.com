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
