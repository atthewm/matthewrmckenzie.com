import "server-only";
import { kvIncr } from "@/lib/whoop/kv";

// ============================================================================
// CHAT DAILY BUDGET (server only)
// ============================================================================
// The iChat assistant calls a paid model. The per-address limit in the route
// stops one visitor from flooding it; this cap bounds what every visitor
// together can spend in a day. The count lives in KV when the project has
// one, so every instance shares it. Without KV, or when KV fails, each
// instance counts in memory: weaker, but the chat keeps working.
// ============================================================================

/** Chat calls allowed per UTC day, all visitors together. */
export const DAILY_CHAT_LIMIT = 200;

const TWO_DAYS_SECONDS = 2 * 24 * 60 * 60;

let memoryDay = "";
let memoryCount = 0;

function takeFromMemory(day: string): boolean {
  if (memoryDay !== day) {
    memoryDay = day;
    memoryCount = 0;
  }
  memoryCount += 1;
  return memoryCount <= DAILY_CHAT_LIMIT;
}

/** Count one chat call. False when today's budget is already spent. */
export async function takeChatBudget(now: number = Date.now()): Promise<boolean> {
  const day = new Date(now).toISOString().slice(0, 10);
  if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
    try {
      return (await kvIncr("chat:day:" + day, TWO_DAYS_SECONDS)) <= DAILY_CHAT_LIMIT;
    } catch (error) {
      console.error("Chat budget: KV count failed, counting in memory.", error instanceof Error ? error.message : "Unknown error");
    }
  }
  return takeFromMemory(day);
}
