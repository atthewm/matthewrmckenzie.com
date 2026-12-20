// ============================================================================
// RECIPE JSON-LD
// ============================================================================
// Builds a schema.org Recipe object from recipe metadata and its markdown
// body, so search engines can show rich results for /recipes/[slug].
// ============================================================================

import type { RecipeMeta } from "@/content/recipes/index";

// Collect all matching sections in source order. A second day of baking
// can follow the first, and the starter can have its own ingredient list.
function listItems(raw: string, heading: RegExp) {
  const items: { name?: string; text: string }[] = [];
  for (const section of raw.split(/^##[ \t]+/m).slice(1)) {
    const [title, ...lines] = section.split(/\r?\n/);
    if (!heading.test(title)) continue;

    let day: string | undefined;
    let current: { name?: string; text: string } | undefined;
    for (const line of lines) {
      if (line.startsWith("### ")) {
        // In a day-by-day build, keep each day's tasks together.
        day = line.match(/^### (Day \d+)$/i)?.[1];
        current = undefined;
        continue;
      }
      const bullet = line.match(/^\s*(?:[-*]|\d+\.)\s+(.+)$/);
      if (bullet && (!day || !current)) {
        current = { name: day, text: "" };
        items.push(current);
      } else if (!line.trim() && !day) {
        current = undefined;
      }
      if (current) {
        // A list item can wrap onto another line without a second bullet.
        current.text = (current.text + " " + (bullet?.[1] ?? line).replace(/\*\*/g, "")).trim();
      }
    }
  }
  return items;
}

export function recipeSchema(recipe: RecipeMeta, raw: string) {
  const ingredients = listItems(raw, /ingredient|^starter \(build this first\)/i).map(item => item.text);
  const steps = listItems(raw, /instruction|method|steps|^day-by-day build$/i);
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: recipe.title,
    description: recipe.subtitle,
    author: { "@type": "Person", name: "Matthew McKenzie", url: "https://matthewrmckenzie.com" },
    recipeYield: recipe.yield || undefined,
    recipeCategory: recipe.category,
    keywords: recipe.tags.join(", "),
    dateModified: recipe.updated || undefined,
    url: `https://matthewrmckenzie.com/recipes/${recipe.slug}`,
    recipeIngredient: ingredients.length ? ingredients : undefined,
    recipeInstructions: steps.length
      ? steps.map(step => ({ "@type": "HowToStep", ...step }))
      : undefined,
  };
}
