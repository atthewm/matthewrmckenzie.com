import { describe, expect, test } from "vitest";
import { createWindowLimiter, sameOrigin } from "./request-guard";

const request = (origin?: string) =>
  new Request("https://matthewrmckenzie.com/api/contact", { method: "POST", headers: origin ? { origin } : {} });

describe("sameOrigin", () => {
  test("a request with no Origin header is allowed", () => {
    expect(sameOrigin(request())).toBe(true);
  });
  test("a request from the site itself is allowed", () => {
    expect(sameOrigin(request("https://matthewrmckenzie.com"))).toBe(true);
  });
  test("a request from another site is refused", () => {
    expect(sameOrigin(request("https://example.com"))).toBe(false);
  });
});

describe("createWindowLimiter", () => {
  test("allows the limit, refuses the next, and allows again in the next window", () => {
    const limiter = createWindowLimiter({ limit: 3, windowMs: 60_000 });
    const start = 1_000_000;
    for (let i = 0; i < 3; i++) expect(limiter.take("a", start + i).allowed).toBe(true);
    const refused = limiter.take("a", start + 10);
    expect(refused.allowed).toBe(false);
    expect(refused.retryAfterSeconds).toBe(60);
    expect(limiter.take("b", start + 10).allowed).toBe(true);
    expect(limiter.take("a", start + 60_000).allowed).toBe(true);
  });

  test("keeps a bounded number of keys", () => {
    const limiter = createWindowLimiter({ limit: 1, windowMs: 60_000, maxTracked: 2 });
    limiter.take("a", 0);
    limiter.take("b", 1);
    limiter.take("c", 2);
    // "a" was the oldest and made room, so it starts a fresh window.
    expect(limiter.take("a", 3).allowed).toBe(true);
    expect(limiter.take("c", 4).allowed).toBe(false);
  });
});
