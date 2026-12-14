import { getRecipeBySlug } from "@/content/recipes";
import type { BoardGroup } from "@/lib/boardLayout";

function words(value: string) {
  return value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

// Start with the board's visible items, including its kitchen tools. Keep the
// actual file objects so opening and downloading follow the existing routes.
export function searchRecipes(groups: BoardGroup[], category: string, query: string) {
  const terms = words(query).split(" ");
  return groups.flatMap(({ id, label, items }) => {
    if (category && category !== id) return [];
    return items.flatMap((item) => {
      const recipe = getRecipeBySlug(item.id);
      const text = words([item.name, item.description, label, ...(recipe?.tags ?? [])].join(" "));
      return terms.every((term) => text.includes(term)) ? [{ item, label, recipe }] : [];
    });
  });
}
