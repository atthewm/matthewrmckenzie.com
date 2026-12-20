import { useLayoutEffect, useRef, useState } from "react";
import { useDesktop, type WindowState } from "@/hooks/useDesktopStore";
import { phoneTrail, sharedDepth } from "./phoneHistory";

function visible(windows: WindowState[]) {
  return windows.filter(w => !w.isMinimized).sort((a, b) => a.zIndex - b.zIndex);
}

export function usePhoneNavigation(ready: boolean, top?: WindowState) {
  const { state, dispatch, closeWindow } = useDesktop();
  const back = useRef<HTMLButtonElement>(null);
  const previous = useRef<string | undefined>(undefined);
  const tracking = useRef(false);
  // The router can replace history.state during hydration. Capture the public
  // trail before that happens on a full Back navigation from a reading route.
  const [initial] = useState(() => typeof window === "undefined" ? null : {
    path: phoneTrail(history.state?.phoneApps),
    direct: history.state?.phoneDirect === true,
  });
  const pending = useRef(initial);

  useLayoutEffect(() => {
    if (!ready) return;
    const id = top?.fsItemId;
    const last = previous.current;
    if (last === id) return;
    previous.current = id;
    if (!id) {
      tracking.current = false;
      if (last) document.querySelector<HTMLElement>(`[data-phone-item="${CSS.escape(last)}"]`)?.focus();
      return;
    }
    back.current?.focus({ preventScroll: true });

    // The first window on a direct visit already owns its entry.
    const path = phoneTrail(history.state?.phoneApps);
    if (path.at(-1)?.id === id) {
      tracking.current = true;
      return;
    }
    if (!tracking.current || state.deskWindowIds?.length) return;
    const ids = visible(state.windows).map(w => w.fsItemId);
    if (phoneTrail(ids).length) {
      history.pushState({ phoneApps: ids }, "");
    }
  }, [ready, top, state.windows, state.deskWindowIds]);

  useLayoutEffect(() => {
    if (!ready) return;
    function restore() {
      if (location.pathname !== "/") return;
      const path = phoneTrail(history.state?.phoneApps);
      if (!path.length && !tracking.current) return;
      tracking.current = path.length > 0;
      const current = visible(state.windows);
      const shared = sharedDepth(current, path);
      for (const item of current.slice(shared).reverse()) closeWindow(item.id);
      for (const fsItem of path.slice(shared)) dispatch({ type: "OPEN_WINDOW", payload: { fsItem } });
    }
    // The phone shell remounts after a visit to a standalone reading page.
    if (pending.current?.path.length) {
      if (!top) {
        const phoneApps = pending.current.path.map(item => item.id);
        history.replaceState({ ...history.state, phoneApps, phoneDirect: pending.current.direct }, "");
        restore();
      }
      pending.current = null;
    }
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, [ready, dispatch, top, state.windows, closeWindow]);

  function goBack() {
    if (!top) return;
    if (tracking.current && phoneTrail(history.state?.phoneApps).at(-1)?.id === top.fsItemId) {
      if (!history.state.phoneDirect) {
        history.back();
        return;
      }
      // In-app Back on a direct root closes it. Browser Back still goes to
      // the referrer. Do not replay the closed root on a later page return.
      history.replaceState({}, "");
    }
    closeWindow(top.id);
  }

  function startTrail(id: string) {
    tracking.current = phoneTrail([id]).length > 0;
  }

  return { back, goBack, startTrail };
}
