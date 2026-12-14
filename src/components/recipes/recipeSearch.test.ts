import { describe, expect, it } from "vitest";
import { recipes } from "@/content/recipes";
import { findFSItem } from "@/data/fs";
import { buildGroups } from "@/lib/boardLayout";
import { searchRecipes } from "./recipeSearch";

const groups = buildGroups(findFSItem("recipes")!);
const pizza = findFSItem("high-protein-pizza-dough")!;

describe("Recipes list", () => {
  it("keeps every visible board item in order, with the original reader and tool links", () => {
    const results = searchRecipes(groups, "", "   ");
    expect(results.map(r => r.item)).toEqual(groups.flatMap(g => g.items));
    expect(results.filter(r => r.recipe).map(r => r.recipe)).toEqual(recipes);
    expect(results.filter(r => !r.recipe).map(r => r.item.id)).toEqual([
      "bake-by-sunday", "compare-brownies", "kitchen-timer",
    ]);
  });

  it("finds a recipe by title, tags and subtitle despite case, spaces or punctuation", () => {
    expect(searchRecipes(groups, "", "  High PROTEIN   PIZZA dough  ")[0].item).toBe(pizza);
    expect(searchRecipes(groups, "", "dutch oven sourdough")[0].item.id).toBe("city-loaf-master-recipe");
  });

  it("only searches the selected category and never adds missing items from the index", () => {
    expect(searchRecipes(groups, "cat-Bread", "pizza dough")).toEqual([]);
    expect(searchRecipes(groups, "cat-Dinner", "pizza dough")[0].item).toBe(pizza);
    expect(searchRecipes(groups.filter(g => g.id !== "cat-Dinner"), "", "pizza dough")).toEqual([]);
    expect(searchRecipes(groups, "kitchen-tools", "timers")[0].item.id).toBe("kitchen-timer");
  });
});
