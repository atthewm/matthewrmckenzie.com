// ============================================================================
// WHOOP API CLIENT
// ============================================================================
// Typed client for the official WHOOP Developer API. All calls are
// server-side only. Includes retry logic with exponential backoff.
// ============================================================================

import { WHOOP_API_BASE, WHOOP_ENDPOINTS, CACHE_TTL } from "./config";
import { getTokens, getValidAccessToken } from "./tokens";
import { kvCommand } from "./kv";

// ---------------------------------------------------------------------------
// Response types (official WHOOP Developer API)
// ---------------------------------------------------------------------------

export interface WhoopProfile {
  user_id: number;
  email: string;
  first_name: string;
  last_name: string;
}

export interface WhoopBodyMeasurement {
  height_meter: number;
  weight_kilogram: number;
  max_heart_rate: number;
}

export interface WhoopCycleScore {
  strain: number;
  kilojoule: number;
  average_heart_rate: number;
  max_heart_rate: number;
}

export interface WhoopCycle {
  id: number;
  user_id: number;
  start: string;
  end?: string | null;
  created_at: string;
  updated_at: string;
  timezone_offset: string;
  step_count?: number | null;
  score_state: "SCORED" | "PENDING_SCORE" | "UNSCORABLE";
  score?: WhoopCycleScore;
}

export interface WhoopRecoveryScore {
  user_calibrating: boolean;
  recovery_score: number;
  resting_heart_rate: number;
  hrv_rmssd_milli: number;
  spo2_percentage?: number;
  skin_temp_celsius?: number;
}

export interface WhoopRecovery {
  cycle_id: number;
  sleep_id: string;
  user_id: number;
  created_at: string;
  updated_at: string;
  score_state: "SCORED" | "PENDING_SCORE" | "UNSCORABLE";
  score?: WhoopRecoveryScore;
}

export interface WhoopSleepScore {
  stage_summary: {
    total_in_bed_time_milli: number;
    total_awake_time_milli: number;
    total_no_data_time_milli: number;
    total_light_sleep_time_milli: number;
    total_slow_wave_sleep_time_milli: number;
    total_rem_sleep_time_milli: number;
    sleep_cycle_count: number;
    disturbance_count: number;
  };
  sleep_needed: {
    baseline_milli: number;
    need_from_sleep_debt_milli: number;
    need_from_recent_strain_milli: number;
    need_from_recent_nap_milli: number;
  };
  respiratory_rate?: number;
  sleep_performance_percentage?: number;
  sleep_consistency_percentage?: number;
  sleep_efficiency_percentage?: number;
}

export interface WhoopSleep {
  id: string;
  cycle_id: number;
  user_id: number;
  created_at: string;
  updated_at: string;
  timezone_offset: string;
  start: string;
  end: string;
  score_state: "SCORED" | "PENDING_SCORE" | "UNSCORABLE";
  score?: WhoopSleepScore;
  nap: boolean;
}

export interface WhoopWorkoutScore {
  strain: number;
  average_heart_rate: number;
  max_heart_rate: number;
  kilojoule: number;
  percent_recorded: number;
  distance_meter?: number;
  altitude_gain_meter?: number;
  altitude_change_meter?: number;
  zone_durations: {
    zone_zero_milli: number;
    zone_one_milli: number;
    zone_two_milli: number;
    zone_three_milli: number;
    zone_four_milli: number;
    zone_five_milli: number;
  };
}

export interface WhoopWorkout {
  id: string;
  user_id: number;
  created_at: string;
  updated_at: string;
  timezone_offset: string;
  start: string;
  end: string;
  sport_name: string;
  score_state: "SCORED" | "PENDING_SCORE" | "UNSCORABLE";
  score?: WhoopWorkoutScore;
}

export interface PaginatedResponse<T> {
  records: T[];
  next_token?: string;
}

// ---------------------------------------------------------------------------
// Aggregated dashboard data (what the UI consumes)
// ---------------------------------------------------------------------------

export interface WhoopDashboardData {
  connected: true;
  lastSynced: string; // ISO timestamp
  profile: WhoopProfile | null;
  bodyMeasurement: WhoopBodyMeasurement | null;
  latestRecovery: WhoopRecovery | null;
  latestCycle: WhoopCycle | null;
  latestSleep: WhoopSleep | null;
  recentWorkouts: WhoopWorkout[];
}

export interface WhoopDisconnected {
  connected: false;
}

export type WhoopDataResponse = WhoopDashboardData | WhoopDisconnected;

// ---------------------------------------------------------------------------
// API fetch helper with retry
// ---------------------------------------------------------------------------

const MAX_RETRY_DELAY_MS = 2000;

class WhoopHttpError extends Error {
  constructor(readonly status: number) {
    super(`WHOOP API returned HTTP ${status}`);
  }
}

async function whoopFetch<T>(
  endpoint: string,
  accessToken: string,
  params?: Record<string, string>,
): Promise<T | null> {
  const url = new URL(`${WHOOP_API_BASE}${endpoint}`);
  url.search = new URLSearchParams(params).toString();
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/json" },
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    // Individual resources can be absent. Collections instead return empty records.
    if (res.status === 404 && !params) return null;
    if (res.ok) {
      const item = await res.json();
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        throw new Error("WHOOP returned an invalid response");
      }
      return item as T;
    }
    // Retry a brief rate limit or server error once. Leave longer waits to the next request.
    const retryAfter = res.headers.get("Retry-After");
    const rateReset = res.status === 429 ? res.headers.get("X-RateLimit-Reset") : null;
    const delay = Math.max(Number(retryAfter ?? rateReset ?? 1), Number(rateReset ?? 0)) * 1000;
    if (attempt > 0 || (res.status !== 429 && res.status < 500) ||
        !Number.isFinite(delay) || delay < 0 || delay > MAX_RETRY_DELAY_MS) {
      throw new WhoopHttpError(res.status);
    }
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
}

// Read or replace the snapshot only while this connection still owns it. A callback,
// disconnect or rejected grant clears the same key atomically in the token store.
const CACHE_FOR_GRANT = `
  if redis.call('GET', KEYS[1]) ~= 'true' or
     (redis.call('GET', KEYS[2]) or 'legacy') ~= ARGV[1] then return -1 end
  if #ARGV == 1 then return redis.call('GET', KEYS[3]) end
  return redis.call('SET', KEYS[3], ARGV[2], 'EX', ARGV[3])
`;

async function dashboardCache(generation: string, data?: WhoopDashboardData): Promise<WhoopDashboardData | null> {
  const args = data ? [JSON.stringify({ generation, data }), CACHE_TTL] : [];
  const result = await kvCommand("EVAL", CACHE_FOR_GRANT, 3,
    "whoop:connected", "whoop:grant_generation", "whoop:dashboard_cache:v3", generation, ...args);
  if (result === -1) throw new Error("WHOOP connection changed during the request");
  if (data) {
    if (result !== "OK") throw new Error("WHOOP snapshot write was not acknowledged");
    return null;
  }
  if (typeof result !== "string") return null;
  try {
    const cached = JSON.parse(result);
    const age = (Date.now() - Date.parse(cached.data?.lastSynced)) / 1000;
    if (cached.generation === generation && cached.data?.connected === true && age >= 0 && age < CACHE_TTL) {
      return cached.data as WhoopDashboardData;
    }
  } catch {
    // Replace an unreadable snapshot on the next successful upstream read.
  }
  return null;
}

export async function fetchDashboardData(): Promise<WhoopDataResponse> {
  const tokens = await getTokens();
  if (!tokens) return { connected: false };
  const generation = tokens.generation ?? "legacy";
  const cached = await dashboardCache(generation);
  if (cached) return cached;

  // Cached readings need a connected account but no upstream token refresh.
  const accessToken = await getValidAccessToken(tokens);
  if (!accessToken) return { connected: false };

  let dashboardData: WhoopDashboardData;
  try {
    dashboardData = await readDashboard(accessToken);
  } catch (error) {
    if (!(error instanceof WhoopHttpError) || error.status !== 401) throw error;
    const renewed = await getValidAccessToken({ ...tokens, accessToken }, { forceRefresh: true });
    if (!renewed) return { connected: false };
    dashboardData = await readDashboard(renewed);
  }

  // The token can rotate during a read, but the connection must be the same.
  await dashboardCache(generation, dashboardData);
  return dashboardData;
}

async function readDashboard(accessToken: string): Promise<WhoopDashboardData> {
  // Fetch all data in parallel
  const [profile, bodyMeasurement, cyclesResponse, workoutsResponse] =
    await Promise.all([
      whoopFetch<WhoopProfile>(WHOOP_ENDPOINTS.profile, accessToken),
      whoopFetch<WhoopBodyMeasurement>(WHOOP_ENDPOINTS.bodyMeasurement, accessToken),
      whoopFetch<PaginatedResponse<WhoopCycle>>(
        WHOOP_ENDPOINTS.cycles,
        accessToken,
        { limit: "1" },
      ),
      whoopFetch<PaginatedResponse<WhoopWorkout>>(
        WHOOP_ENDPOINTS.workout,
        accessToken,
        { limit: "5" },
      ),
    ]);

  // Fetch the main sleep for this cycle. A nap can be the newest item in
  // the sleep collection, and the previous cycle can already have a score.
  if (!Array.isArray(cyclesResponse?.records) || !Array.isArray(workoutsResponse?.records)) {
    throw new Error("WHOOP returned an invalid collection");
  }
  const latestCycle = cyclesResponse.records[0] ?? null;
  if (latestCycle && !Number.isSafeInteger(latestCycle.id)) {
    throw new Error("WHOOP returned an invalid cycle");
  }
  const [sleep, recovery] = latestCycle
    ? await Promise.all([
        whoopFetch<WhoopSleep>(WHOOP_ENDPOINTS.cycleSleep(latestCycle.id), accessToken),
        whoopFetch<WhoopRecovery>(WHOOP_ENDPOINTS.cycleRecovery(latestCycle.id), accessToken),
      ])
    : [null, null];

  return {
    connected: true,
    lastSynced: new Date().toISOString(),
    profile,
    bodyMeasurement,
    latestRecovery: recovery?.score_state === "SCORED" ? recovery : null,
    latestCycle,
    latestSleep: sleep?.score_state === "SCORED" && !sleep.nap ? sleep : null,
    recentWorkouts: workoutsResponse.records,
  };
}
