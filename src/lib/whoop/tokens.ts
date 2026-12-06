import "server-only";

import { randomUUID } from "node:crypto";
import { encrypt, decrypt } from "./crypto";
import { kvCommand } from "./kv";
import { WHOOP_TOKEN_URL, TOKEN_REFRESH_BUFFER_SECONDS, getEnvVar } from "./config";

// Keep the original keys and encryption format so existing grants work at rollout.
const TOKEN_KEYS = [
  "whoop:access_token", "whoop:refresh_token", "whoop:token_expiry", "whoop:connected", "whoop:token_issued_at", "whoop:grant_generation",
];
const DASHBOARD_KEYS = ["whoop:dashboard_cache:v3", "whoop:dashboard_cache:v2", "whoop:dashboard_cache"];
const LEASE_KEY = "whoop:refresh_lease";
const LEASE_SECONDS = 45;

// EVAL reads the authoritative grant in one operation, including after a contested refresh.
const READ_GRANT = "return redis.call('MGET', unpack(KEYS))";

// Callbacks replace the grant and retire any in-flight refresh. Refreshes may
// modify it only while they still own the lease. Disconnect removes the lease too.
const WRITE_GRANT = `
  if ARGV[1] ~= '' and redis.call('GET', KEYS[7]) ~= ARGV[1] then return 0 end
  if ARGV[2] == 'true' then
    if ARGV[1] == '' then redis.call('SET', KEYS[6], ARGV[7]) end
    redis.call('MSET', KEYS[1], ARGV[3], KEYS[2], ARGV[4], KEYS[3], ARGV[5], KEYS[4], 'true', KEYS[5], ARGV[6])
  else
    redis.call('SET', KEYS[4], 'false')
  end
  redis.call('DEL', KEYS[7])
  if ARGV[1] == '' or ARGV[2] == 'false' then redis.call('DEL', KEYS[8], KEYS[9], KEYS[10]) end
  return 1
`;

const RELEASE_LEASE = `
  if redis.call('GET', KEYS[1]) == ARGV[1] then return redis.call('DEL', KEYS[1]) end
  return 0
`;

export interface TokenSet {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  issuedAt?: number;
  generation?: string;
}

/** Both WHOOP grants issue a new access/refresh pair. Incomplete responses cannot replace it. */
export async function readProviderTokens(response: Response): Promise<TokenSet> {
  const data = await response.json().catch(() => null);
  if (typeof data?.access_token !== "string" || !data.access_token.trim() ||
      typeof data.refresh_token !== "string" || !data.refresh_token.trim() ||
      !Number.isSafeInteger(data.expires_in) || data.expires_in <= 0) {
    throw new Error("WHOOP returned an incomplete token pair");
  }
  const issuedAt = Math.floor(Date.now() / 1000);
  return {
    accessToken: data.access_token,
    refreshToken: data.refresh_token,
    expiresAt: issuedAt + data.expires_in,
    issuedAt,
  };
}

async function writeGrant(tokens: TokenSet | null, lease: string): Promise<boolean> {
  const values = tokens ? [
    "true", encrypt(tokens.accessToken), encrypt(tokens.refreshToken),
    tokens.expiresAt, tokens.issuedAt ?? Math.floor(Date.now() / 1000),
  ] : ["false"];
  if (!lease) values.push(randomUUID());
  const keys = [...TOKEN_KEYS, LEASE_KEY, ...DASHBOARD_KEYS];
  const result = await kvCommand("EVAL", WRITE_GRANT, keys.length, ...keys, lease, ...values);
  if (result !== 0 && result !== 1) throw new Error("WHOOP grant write was not acknowledged");
  return result === 1;
}

export async function storeTokens(tokens: TokenSet): Promise<void> {
  if (!await writeGrant(tokens, "")) throw new Error("Could not store the WHOOP connection");
}

export async function getTokens(): Promise<TokenSet | null> {
  const grant = await kvCommand("EVAL", READ_GRANT, TOKEN_KEYS.length, ...TOKEN_KEYS);
  if (!Array.isArray(grant) || grant.length !== TOKEN_KEYS.length) throw new Error("Invalid WHOOP grant response");
  const [access, refresh, expiry, connected, issuedAt, generation] = grant;
  if (connected === null || connected === "false") return null;
  if (connected !== "true" || typeof access !== "string" || typeof refresh !== "string" ||
      typeof expiry !== "string" || !Number.isSafeInteger(Number(expiry)) || Number(expiry) <= 0) {
    throw new Error("Incomplete stored WHOOP grant");
  }
  return {
    accessToken: decrypt(access),
    refreshToken: decrypt(refresh),
    expiresAt: Number(expiry),
    issuedAt: Number(issuedAt) || undefined,
    generation: generation ?? "legacy",
  };
}

export async function isConnected(): Promise<boolean> {
  return (await getTokens()) !== null;
}

export async function clearTokens(): Promise<void> {
  const count = await kvCommand("DEL", ...TOKEN_KEYS, LEASE_KEY, ...DASHBOARD_KEYS);
  if (typeof count !== "number" || count < 0) throw new Error("WHOOP disconnect was not acknowledged");
}

async function refreshAtWhoop(tokens: TokenSet): Promise<TokenSet | null> {
  const response = await fetch(WHOOP_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    cache: "no-store",
    signal: AbortSignal.timeout(8_000),
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: tokens.refreshToken,
      client_id: getEnvVar("WHOOP_CLIENT_ID"),
      client_secret: getEnvVar("WHOOP_CLIENT_SECRET"),
      scope: "offline",
    }),
  });
  if (response.ok) return readProviderTokens(response);
  if (response.status === 400 || response.status === 401) {
    const error = await response.json().catch(() => null);
    if (error?.error === "invalid_grant") return null;
  }
  throw new Error(`WHOOP token refresh failed (${response.status})`);
}

// WHOOP invalidates both old tokens on success. Retry the database write with
// the issued pair after a transient storage failure, never the provider exchange.
async function saveRefresh(tokens: TokenSet | null, lease: string): Promise<boolean> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await writeGrant(tokens, lease);
    } catch (error) {
      if (attempt === 3) throw error;
      await new Promise(resolve => setTimeout(resolve, 150 * attempt));
    }
  }
}

/** Return null only for an absent or rejected grant. Storage and provider outages throw. */
export async function getValidAccessToken(
  observed: TokenSet,
  { minValiditySeconds = TOKEN_REFRESH_BUFFER_SECONDS, forceRefresh = false }:
    { minValiditySeconds?: number; forceRefresh?: boolean } = {},
): Promise<string | null> {
  const needsRefresh = (current: TokenSet) => {
    const now = Math.floor(Date.now() / 1000);
    if (current.expiresAt <= now) return true;
    if (current.accessToken !== observed.accessToken) return false;
    if (forceRefresh) return true;
    // A retried cron may request a full hour on a freshly issued one-hour grant.
    if (current.issuedAt && current.issuedAt > now - 60) return false;
    return current.expiresAt <= now + minValiditySeconds;
  };
  if (!needsRefresh(observed)) return observed.accessToken;

  const lease = randomUUID();
  const deadline = Date.now() + 12_000;
  for (;;) {
    const acquired = await kvCommand("SET", LEASE_KEY, lease, "NX", "EX", LEASE_SECONDS);
    if (acquired === "OK") break;
    if (acquired !== null) throw new Error("Unexpected WHOOP refresh lease response");
    if (Date.now() >= deadline) throw new Error("WHOOP token renewal is busy");
    await new Promise(resolve => setTimeout(resolve, 250));
    const updated = await getTokens();
    if (!updated || !needsRefresh(updated)) return updated?.accessToken ?? null;
  }

  try {
    const current = await getTokens();
    if (!current || !needsRefresh(current)) return current?.accessToken ?? null;
    const renewed = await refreshAtWhoop(current);
    if (await saveRefresh(renewed, lease)) return renewed?.accessToken ?? null;
    // A concurrent callback, disconnect or later lease owner already changed the grant.
    const winner = await getTokens();
    if (winner && (winner.accessToken === current.accessToken || winner.expiresAt <= Math.floor(Date.now() / 1000))) {
      throw new Error("WHOOP token renewal was superseded");
    }
    return winner?.accessToken ?? null;
  } finally {
    // The owner check prevents deleting another request's lease. Its TTL also
    // releases it if this function terminates or the store is temporarily unavailable.
    await kvCommand("EVAL", RELEASE_LEASE, 1, LEASE_KEY, lease).catch(() => {});
  }
}
