"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type Scope = "owner" | "public" | null;
type Feed<T> =
  | { status: "loading" | "unavailable" | "disconnected" }
  | { status: "connected"; data: T };

export function useWhoopFeed<T>(scope: Scope) {
  const [result, setResult] = useState<{ scope: Scope; feed: Feed<T> }>({
    scope, feed: { status: "loading" },
  });
  const request = useRef<AbortController | null>(null);

  const refresh = useCallback(async () => {
    request.current?.abort();
    setResult({ scope, feed: { status: "loading" } });
    if (!scope) return;
    const controller = new AbortController();
    request.current = controller;
    try {
      const url = scope === "owner" ? "/api/whoop/data?scope=owner" : "/api/whoop/data";
      const response = await fetch(url, { signal: controller.signal, cache: "no-store" });
      if (!response.ok) throw new Error("WHOOP feed unavailable");
      const data = await response.json();
      let feed: Feed<T>;
      if (data?.connected === false) feed = { status: "disconnected" };
      else if (data?.connected === true && Array.isArray(data.recentWorkouts)) feed = { status: "connected", data };
      else throw new Error("Invalid WHOOP feed");
      if (!controller.signal.aborted) setResult({ scope, feed });
    } catch {
      if (!controller.signal.aborted) setResult({ scope, feed: { status: "unavailable" } });
    }
  }, [scope]);

  useEffect(() => {
    void refresh();
    return () => request.current?.abort();
  }, [refresh]);

  // An owner response can only render while that scope is still active.
  const feed: Feed<T> = result.scope === scope ? result.feed : { status: "loading" };
  return { feed, refresh };
}
