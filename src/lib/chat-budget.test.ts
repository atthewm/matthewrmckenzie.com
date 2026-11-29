import { beforeEach, describe, expect, test, vi } from "vitest";

const kvIncr = vi.fn();
vi.mock("@/lib/whoop/kv", () => ({ kvIncr: (...args: unknown[]) => kvIncr(...args) }));

const DAY = 24 * 60 * 60 * 1000;
const NOON = Date.UTC(2026, 10, 29, 12);

async function load() {
  vi.resetModules();
  return import("./chat-budget");
}

beforeEach(() => {
  kvIncr.mockReset();
});

describe("takeChatBudget", () => {
  test("without KV it counts in memory up to the daily limit and starts over the next day", async () => {
    const { takeChatBudget, DAILY_CHAT_LIMIT } = await load();
    for (let i = 0; i < DAILY_CHAT_LIMIT; i++) expect(await takeChatBudget(NOON)).toBe(true);
    expect(await takeChatBudget(NOON)).toBe(false);
    expect(await takeChatBudget(NOON + DAY)).toBe(true);
    expect(kvIncr).not.toHaveBeenCalled();
  });

  test("with KV it counts there, one key per UTC day, kept for two days", async () => {
    vi.stubEnv("KV_REST_API_URL", "https://kv.example");
    vi.stubEnv("KV_REST_API_TOKEN", "token");
    const { takeChatBudget, DAILY_CHAT_LIMIT } = await load();
    kvIncr.mockResolvedValueOnce(1).mockResolvedValueOnce(DAILY_CHAT_LIMIT).mockResolvedValueOnce(DAILY_CHAT_LIMIT + 1);
    expect(await takeChatBudget(NOON)).toBe(true);
    expect(await takeChatBudget(NOON)).toBe(true);
    expect(await takeChatBudget(NOON)).toBe(false);
    expect(kvIncr).toHaveBeenCalledWith("chat:day:2026-11-29", 2 * 24 * 60 * 60);
  });

  test("when KV fails the chat keeps working on the memory count", async () => {
    vi.stubEnv("KV_REST_API_URL", "https://kv.example");
    vi.stubEnv("KV_REST_API_TOKEN", "token");
    const { takeChatBudget } = await load();
    kvIncr.mockRejectedValue(new Error("KV request failed (500)"));
    expect(await takeChatBudget(NOON)).toBe(true);
  });
});
