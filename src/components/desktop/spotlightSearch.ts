import { isListed, type FSItem } from "@/data/fs";

export function searchSpotlight(items: FSItem[], query: string, owner: boolean): FSItem[] {
  const term = query.trim().toLowerCase();
  return items.filter((item) =>
    !item.hidden && !item.excludeFromSpotlight && item.type !== "link" && isListed(item, owner) && (
      !term ||
      item.name.toLowerCase().includes(term) ||
      item.description?.toLowerCase().includes(term) ||
      item.id.toLowerCase().includes(term)
    )
  ).slice(0, 8);
}

// Zero is the starting position for the next search, even with no matches.
export function clampSpotlightIndex(index: number, count: number): number {
  return Math.max(0, Math.min(index, count - 1));
}
