import "server-only";

// ============================================================================
// REQUEST GUARDS (server only)
// ============================================================================
// Two small checks shared by the public write endpoints (sign-in, contact,
// chat): is this request from our own pages, and has this address already
// sent too many. No paid service is involved.
// ============================================================================

/**
 * True unless a browser says the request came from another site. A request
 * with no Origin header is allowed: some privacy tools strip it, and a script
 * can leave it out anyway, so the rate limit is the real guard for those.
 */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  // Next can normalize an internal listener to localhost. The HTTP Host is
  // the authority the browser addressed. Ignore forwarded-host overrides.
  const url = new URL(request.url);
  const host = request.headers.get("host") || url.host;
  return origin === url.protocol + "//" + host;
}

export interface WindowLimitOptions {
  /** Requests allowed per key in one window. */
  limit: number;
  /** Length of the window. */
  windowMs: number;
  /** Keys kept at most; the oldest goes first. Bounds memory. */
  maxTracked?: number;
}

export interface WindowCheck {
  allowed: boolean;
  /** Whole seconds until the window ends; 0 when allowed. */
  retryAfterSeconds: number;
}

export interface WindowLimiter {
  /** Count one request for this key and say whether it may go ahead. */
  take(key: string, now?: number): WindowCheck;
}

interface Window {
  readonly count: number;
  readonly endsAt: number;
}

const DEFAULT_MAX_TRACKED = 5000;

/**
 * A fixed-window counter held in memory, so it is PER INSTANCE: each
 * serverless instance keeps its own and a cold start forgets them. It slows
 * a flood down; it is not a guarantee.
 */
export function createWindowLimiter(options: WindowLimitOptions): WindowLimiter {
  const maxTracked = options.maxTracked ?? DEFAULT_MAX_TRACKED;
  const windows = new Map<string, Window>();

  function makeRoom(now: number) {
    if (windows.size < maxTracked) return;
    for (const [key, window] of windows) {
      if (window.endsAt <= now) windows.delete(key);
    }
    // Still full: drop the oldest. Map keeps insertion order.
    while (windows.size >= maxTracked) {
      const oldest = windows.keys().next().value;
      if (oldest === undefined) break;
      windows.delete(oldest);
    }
  }

  return {
    take(key, now = Date.now()) {
      const current = windows.get(key);
      if (!current || current.endsAt <= now) {
        windows.delete(key);
        makeRoom(now);
        windows.set(key, { count: 1, endsAt: now + options.windowMs });
        return { allowed: true, retryAfterSeconds: 0 };
      }
      if (current.count >= options.limit) {
        return { allowed: false, retryAfterSeconds: Math.ceil((current.endsAt - now) / 1000) };
      }
      windows.set(key, { count: current.count + 1, endsAt: current.endsAt });
      return { allowed: true, retryAfterSeconds: 0 };
    },
  };
}
