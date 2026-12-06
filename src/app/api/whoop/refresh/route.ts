import { isCronRequest } from "@/lib/cron";
import { NO_STORE } from "@/lib/owner";
import { getTokens, getValidAccessToken } from "@/lib/whoop/tokens";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  if (!isCronRequest(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401, headers: NO_STORE });
  }

  try {
    const tokens = await getTokens();
    if (tokens && await getValidAccessToken(tokens, { minValiditySeconds: 3600 })) {
      return Response.json({ connected: true }, { headers: NO_STORE });
    }
    return Response.json({ connected: false }, { status: 409, headers: NO_STORE });
  } catch {
    return Response.json({ error: "WHOOP renewal unavailable" }, { status: 503, headers: NO_STORE });
  }
}
