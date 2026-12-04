import { watchPairingFailure, watchReply } from "@/lib/watch-pairing";
import { fetchDashboardData } from "@/lib/whoop/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export async function GET(request: Request): Promise<Response> {
  const failure = watchPairingFailure(request);
  if (failure) return failure;

  const empty = { sleepEfficiency: null, lastSynced: null };
  try {
    const data = await fetchDashboardData();
    if (!data.connected) return watchReply(200, empty);

    const sleep = data.latestSleep;
    const value = sleep?.score_state === "SCORED" && sleep.nap === false
      ? sleep.score?.sleep_efficiency_percentage : null;
    const syncTime = Date.parse(data.lastSynced);
    return watchReply(200, {
      sleepEfficiency: typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= 100 ? value : null,
      lastSynced: Number.isFinite(syncTime) ? new Date(syncTime).toISOString() : null,
    });
  } catch {
    return watchReply(503, empty);
  }
}
