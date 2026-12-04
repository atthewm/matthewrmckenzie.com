import { createHash, timingSafeEqual } from "node:crypto";
import { EightSleep, EightSleepError } from "eightsleep-client";
import { createWindowLimiter } from "@/lib/request-guard";
import { kvIncr } from "@/lib/whoop/kv";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

const MAX_BODY_BYTES = 4096;
const ATTEMPTS_PER_MINUTE = 8;
const limit = createWindowLimiter({ limit: ATTEMPTS_PER_MINUTE, windowMs: 60_000, maxTracked: 1 });

function reply(status: number, data: Record<string, unknown>, extra: Record<string, string> = {}) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store", Vary: "Authorization", ...extra } });
}

// Older watchOS builds may send a body without Content-Length. Count the actual bytes as well.
async function readLogin(request: Request): Promise<{ email: string; password: string } | Response> {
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
    return { email, password: body.password };
  } catch { return invalid(); }
  finally { reader.releaseLock(); }
}

export async function POST(request: Request): Promise<Response> {
  const configured = process.env.POD_WATCH_PAIRING_SHA256;
  if (!configured || !/^[a-f0-9]{64}$/.test(configured)) return reply(503, { error: "Sign-in unavailable" });
  const bearer = /^Bearer ([a-f0-9]{64})$/.exec(request.headers.get("authorization") || "");
  if (!bearer || !timingSafeEqual(createHash("sha256").update(bearer[1], "utf8").digest(), Buffer.from(configured, "hex"))) {
    return reply(403, { error: "Watch pairing required" });
  }

  // The single paired watch shares a budget across accounts, IPs and serverless instances.
  const retry = () => reply(429, { error: "Try again later" }, { "Retry-After": "60" });
  if (!limit.take("watch").allowed) return retry();
  if (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) {
    try {
      const minute = Math.floor(Date.now() / 60_000);
      if ((await kvIncr(`pod-watch:sign-in:${minute}`, 120)) > ATTEMPTS_PER_MINUTE) return retry();
    } catch { return reply(503, { error: "Sign-in unavailable" }); }
  }
  const account = await readLogin(request);
  if (account instanceof Response) return account;
  try {
    const session = await new EightSleep(account).refresh();
    if (!session.token || !session.userId) return reply(502, { error: "Sign-in unavailable" });
    return reply(200, { access_token: session.token, userId: session.userId, expires_in: 1800 });
  } catch (error) {
    // SDK failures may contain the provider's response body. Keep it out of logs and responses.
    if (error instanceof EightSleepError) {
      if (error.status === 429) return retry();
      if (error.status === 400 || error.status === 401 || error.status === 403) return reply(401, { error: "Sign-in failed" });
    }
    return reply(502, { error: "Sign-in unavailable" });
  }
}
