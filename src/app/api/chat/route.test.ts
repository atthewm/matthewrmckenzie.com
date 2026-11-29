import { beforeEach, describe, expect, test, vi } from "vitest";

let budgetLeft = true;
vi.mock("@/lib/chat-budget", () => ({ takeChatBudget: vi.fn(async () => budgetLeft) }));

import { POST } from "./route";

const upstream = vi.fn(async () => new Response(JSON.stringify({ content: [{ text: "Hello from the desk." }] }), { status: 200 }));
let address = 0;
const nextAddress = () => `198.51.100.${++address}`;

function post(from: string, headers: Record<string, string> = {}) {
  return POST(
    new Request("https://matthewrmckenzie.com/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json", "x-forwarded-for": from, ...headers },
      body: JSON.stringify({ messages: [{ role: "user", content: "Hi" }] }),
    }),
  );
}

beforeEach(() => {
  budgetLeft = true;
  upstream.mockClear();
  vi.stubGlobal("fetch", upstream);
  vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
});

describe("POST /api/chat", () => {
  test("answers a visitor", async () => {
    const response = await post(nextAddress());
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ reply: "Hello from the desk." });
    expect(upstream).toHaveBeenCalledTimes(1);
  });

  test("a post from another site is refused before the model is called", async () => {
    const response = await post(nextAddress(), { origin: "https://example.com" });
    expect(response.status).toBe(403);
    expect(upstream).not.toHaveBeenCalled();
  });

  test("the eleventh message in a minute from one address is refused", async () => {
    const from = nextAddress();
    for (let i = 0; i < 10; i++) expect((await post(from)).status).toBe(200);
    expect((await post(from)).status).toBe(429);
    expect(upstream).toHaveBeenCalledTimes(10);
  });

  test("when the day's budget is spent the assistant says so and the model is not called", async () => {
    budgetLeft = false;
    const response = await post(nextAddress());
    expect(response.status).toBe(200);
    expect((await response.json()).reply).toMatch(/limit for today/);
    expect(upstream).not.toHaveBeenCalled();
  });

  test("without an API key the chat says it is offline", async () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "");
    const response = await post(nextAddress());
    expect((await response.json()).reply).toMatch(/offline/);
    expect(upstream).not.toHaveBeenCalled();
  });
});
