import { watchPairingFailure, watchReply as reply } from "@/lib/watch-pairing";
import { EightSleep, EightSleepError } from "eightsleep-client";
import { createWindowLimiter } from "@/lib/request-guard";
import { kvIncr } from "@/lib/whoop/kv";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

const MAX_BODY_BYTES = 4096;
const ATTEMPTS_PER_MINUTE = 8;
const limit = createWindowLimiter({ limit: ATTEMPTS_PER_MINUTE, windowMs: 60_000, maxTracked: 1 });

// Older watchOS builds may send a body without Content-Length. Count the actual bytes as well.
async function readLogin(request: Request): Promise<{ email: string; password: string; readPower: boolean } | Response> {
  if (request.headers.get("content-type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") {
    return reply(415, { error: "JSON required" });
  }
  const tooLarge = () => reply(413, { error: "Request too large" });
  if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) return tooLarge();
  const invalid = () => reply(400, { error: "Email and password required" });
  const reader = request.body?.getReader();
  if (!reader) return invalid();
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BODY_BYTES) { void reader.cancel().catch(() => {}); return tooLarge(); }
      chunks.push(value);
    }
    const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (typeof body?.email !== "string" || typeof body.password !== "string" || !body.password || body.password.length > 1024) return invalid();
    const email = body.email.trim();
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+$/.test(email)) return invalid();
    if (body.readPower !== undefined && typeof body.readPower !== "boolean") return reply(400, { error: "Invalid status request" });
    if (body.readPower === true && Object.keys(body).some(key => !["email", "password", "readPower"].includes(key))) {
      return reply(400, { error: "Invalid status request" });
    }
    return { email, password: body.password, readPower: body.readPower === true };
  } catch { return invalid(); }
  finally { reader.releaseLock(); }
}

function retryLater() {
  return reply(429, { error: "Try again later" }, { "Retry-After": "60" });
}

async function readPodPower(token: string, userId: string): Promise<Response> {
  const unavailable = () => reply(502, { error: "Power unavailable" });
  if (typeof userId !== "string" || !/^[A-Za-z0-9_-]{1,128}$/.test(userId)) return unavailable();
  const timeout = AbortSignal.timeout(8000);
  try {
    const response = await fetch(`https://app-api.8slp.net/v1/users/${userId}/temperature`, {
      method: "GET",
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      redirect: "error",
      cache: "no-store",
      signal: timeout,
    });
    if (response.status === 429) return retryLater();
    if (!response.ok) return unavailable();
    const state = (await response.json())?.currentState?.type;
    if (typeof state !== "string") return unavailable();
    switch (state.trim().toLowerCase()) {
      case "off": return reply(200, { power: false });
      case "smart": case "smart:bedtime": case "smart:initial": case "smart:final":
      case "on": case "manual": case "timebased": return reply(200, { power: true });
      default: return unavailable();
    }
  } catch {
    return timeout.aborted ? reply(504, { error: "Power check timed out" }) : unavailable();
  }
}

export async function POST(request: Request): Promise<Response> {
  const failure = watchPairingFailure(request);
  if (failure) return failure;

  // The single paired watch shares a budget across accounts, IPs and serverless instances.
  if (!limit.take("watch").allowed) return retryLater();
  if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
    try {
      const minute = Math.floor(Date.now() / 60_000);
      if ((await kvIncr(`pod-watch:sign-in:${minute}`, 120)) > ATTEMPTS_PER_MINUTE) return retryLater();
    } catch { return reply(503, { error: "Sign-in unavailable" }); }
  }
  const account = await readLogin(request);
  if (account instanceof Response) return account;
  try {
    const session = await new EightSleep({ email: account.email, password: account.password }).refresh();
    if (!session.token || !session.userId) return reply(502, { error: "Sign-in unavailable" });
    if (account.readPower) return readPodPower(session.token, session.userId);
    return reply(200, { access_token: session.token, userId: session.userId, expires_in: 1800 });
  } catch (error) {
    // SDK failures may contain the provider's response body. Keep it out of logs and responses.
    if (error instanceof EightSleepError) {
      if (error.status === 429) return retryLater();
      if (error.status === 400 || error.status === 401 || error.status === 403) return reply(401, { error: "Sign-in failed" });
    }
    return reply(502, { error: "Sign-in unavailable" });
  }
}
