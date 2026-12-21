import { publicTitles } from "@/components/home/publicTitles";

export const historyKey = "mrm.public.recent";
export const stackKey = "mrm.public.stack";
export const pausedKey = "mrm.public.paused";
const allowed = new Map<string,string>(publicTitles);
export const publicTitle = (href: string) => allowed.get(href);

export function validLinks(input: unknown, limit: number) {
  if (!Array.isArray(input)) return [];
  return Array.from(new Set(input.filter((href): href is string => typeof href === "string" && allowed.has(href)))).slice(0,limit);
}

export function readLinks(key: typeof historyKey | typeof stackKey) {
  try {
    const store = key === stackKey ? sessionStorage : localStorage;
    return validLinks(JSON.parse(store.getItem(key) || "[]"),key === stackKey ? publicTitles.length : 5);
  } catch { return []; }
}
export function paused() {
  try { return localStorage.getItem(pausedKey) === "yes"; } catch { return true; }
}

export function changeLinks(key: typeof historyKey | typeof stackKey, links: string[]) {
  try {
    const store = key === stackKey ? sessionStorage : localStorage;
    const safe = validLinks(links,key === stackKey ? publicTitles.length : 5);
    if (safe.length) store.setItem(key,JSON.stringify(safe));
    else store.removeItem(key);
    window.dispatchEvent(new Event("mrm-library"));
    return true;
  } catch { return false; }
}
