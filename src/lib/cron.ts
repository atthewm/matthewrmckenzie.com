import { safeEqual } from "./cookies";

export function isCronRequest(request: Request): boolean {
  const secret = process.env.CRON_SECRET ?? "";
  return secret.length >= 16 && safeEqual(request.headers.get("authorization") ?? "", `Bearer ${secret}`);
}
