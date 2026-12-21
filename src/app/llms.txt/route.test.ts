import { expect, test } from "vitest";
import { recipes } from "@/content/recipes";
import { GET } from "./route";

test("the public guide links to each listed page and recipe once in Markdown", async () => {
  const response = await GET();
  const text = await response.text();
  const paths = [...text.matchAll(/^- \[.+?\]\(https:\/\/matthewrmckenzie\.com(\/[^)]+)\)$/gm)].map(m => m[1]);
  expect(paths).toEqual(["/about", "/work", "/writing", "/recipes", "/real-estate", "/travel", "/contact",
    ...recipes.map(recipe => "/recipes/" + recipe.slug)]);
  expect(response.headers.get("Cache-Control")).toBe("public, max-age=86400, s-maxage=86400");
});
