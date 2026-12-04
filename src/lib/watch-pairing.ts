import "server-only";
import { createHash, timingSafeEqual } from "node:crypto";

export function watchReply(status: number, data: Record<string, unknown>, extra: Record<string, string> = {}) {
  return Response.json(data, { status, headers: { "Cache-Control": "private, no-store", Vary: "Authorization", ...extra } });
}

export function watchPairingFailure(request: Request): Response | null {
  const configured = process.env.POD_WATCH_PAIRING_SHA256;
  if (!configured || !/^[a-f0-9]{64}$/.test(configured)) return watchReply(503, { error: "Sign-in unavailable" });
  const bearer = /^Bearer ([a-f0-9]{64})$/.exec(request.headers.get("authorization") || "");
  if (!bearer || !timingSafeEqual(createHash("sha256").update(bearer[1], "utf8").digest(), Buffer.from(configured, "hex"))) {
    return watchReply(403, { error: "Watch pairing required" });
  }
  return null;
}
