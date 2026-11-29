import { beforeEach, describe, expect, test, vi } from "vitest";

const inserts: unknown[] = [];
vi.mock("@/lib/supabase", () => ({
  supabase: {
    from: () => ({
      insert: (row: unknown) => {
        inserts.push(row);
        return Promise.resolve({ error: null });
      },
    }),
  },
}));

import { POST } from "./route";

const MESSAGE = { category: "General", name: " Ada ", email: "ada@example.com", message: " Hello " };
let address = 0;
/** Each test posts from its own address so one test's count never reaches another. */
const nextAddress = () => `203.0.113.${++address}`;

function post(body: unknown, from: string, headers: Record<string, string> = {}) {
  return POST(
    new Request("https://matthewrmckenzie.com/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": from, ...headers },
      body: JSON.stringify(body),
    }),
  );
}

beforeEach(() => {
  inserts.length = 0;
});

describe("POST /api/contact", () => {
  test("stores a valid message, trimmed", async () => {
    const response = await post(MESSAGE, nextAddress());
    expect(response.status).toBe(201);
    expect(inserts).toEqual([{ category: "General", name: "Ada", email: "ada@example.com", message: "Hello" }]);
  });

  test("a second message from the same address within the hour still goes through", async () => {
    const from = nextAddress();
    await post(MESSAGE, from);
    expect((await post(MESSAGE, from)).status).toBe(201);
    expect(inserts).toHaveLength(2);
  });

  test("the sixth message in an hour from one address is refused", async () => {
    const from = nextAddress();
    for (let i = 0; i < 5; i++) expect((await post(MESSAGE, from)).status).toBe(201);
    const refused = await post(MESSAGE, from);
    expect(refused.status).toBe(429);
    expect(Number(refused.headers.get("retry-after"))).toBeGreaterThan(0);
    expect(inserts).toHaveLength(5);
  });

  test("a filled honeypot field is accepted quietly and stores nothing", async () => {
    const response = await post({ ...MESSAGE, website: "https://spam.example" }, nextAddress());
    expect(response.status).toBe(201);
    expect(inserts).toHaveLength(0);
  });

  test("a post from another site is refused", async () => {
    const response = await post(MESSAGE, nextAddress(), { origin: "https://example.com" });
    expect(response.status).toBe(403);
    expect(inserts).toHaveLength(0);
  });

  test("a post from the site itself is accepted", async () => {
    const response = await post(MESSAGE, nextAddress(), { origin: "https://matthewrmckenzie.com" });
    expect(response.status).toBe(201);
  });

  test.each(["Investor or Advisor", "Sponsor or Operator", "Investor or Allocator", "AI and Operations"])(
    "accepts the category %s (current names and the ones older pages may still send)",
    async (category) => {
      const response = await post({ ...MESSAGE, category }, nextAddress());
      expect(response.status).toBe(201);
    },
  );

  test("an unknown category is a 400", async () => {
    const response = await post({ ...MESSAGE, category: "Something else" }, nextAddress());
    expect(response.status).toBe(400);
  });

  test("a missing field is still a 400", async () => {
    const response = await post({ ...MESSAGE, email: "" }, nextAddress());
    expect(response.status).toBe(400);
    expect(inserts).toHaveLength(0);
  });
});
