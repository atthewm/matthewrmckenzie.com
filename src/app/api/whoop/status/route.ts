// ============================================================================
// GET /api/whoop/status
// ============================================================================
// Lightweight check: is WHOOP currently connected? Returns { connected: bool }.
// Does NOT trigger a data fetch or token refresh.
// ============================================================================

import { NextResponse } from "next/server";
import { NO_STORE } from "@/lib/owner";
import { isConnected } from "@/lib/whoop/tokens";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const connected = await isConnected();
    return NextResponse.json({ connected }, { headers: NO_STORE });
  } catch {
    return NextResponse.json({ error: "WHOOP status is unavailable" }, { status: 503, headers: NO_STORE });
  }
}
