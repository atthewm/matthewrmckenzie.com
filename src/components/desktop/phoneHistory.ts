import { findFSItem, type FSItem } from "@/data/fs";

// Only paths from the public launcher can be replayed. Never serialize window
// contents, account apps, saved desks or the address from a Browser window.
const publicApps = new Set(["about", "card", "contact", "recipes", "github-projects", "start-here", "linktree"]);

export function phoneTrail(value: unknown): FSItem[] {
  if (!Array.isArray(value) || !value.length || !publicApps.has(value[0])) return [];
  const result: FSItem[] = [];
  for (const id of value) {
    const item = typeof id === "string" ? findFSItem(id) : undefined;
    if (!item || item.hidden || item.ownerOnly || result.includes(item)) return [];
    if (!publicApps.has(id) && item.appComponent !== "RecipeViewer") return [];
    result.push(item);
  }
  return result;
}
