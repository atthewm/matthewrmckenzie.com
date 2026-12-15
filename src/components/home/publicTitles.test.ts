import { parseFragment, type DefaultTreeAdapterTypes } from "parse5";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test } from "vitest";
import RecipesPage from "@/app/recipes/page";
import WritingPage from "@/app/writing/page";
import { publicTitles, searchTitles } from "./publicTitles";

// Inspect the public listings themselves. The recipe link's first span is
// its title. The remaining spans, tool fragments and downloads are out of scope.
function titleLinks(node: DefaultTreeAdapterTypes.Node): string[][] {
  if (!("childNodes" in node)) return [];
  if ("tagName" in node && node.tagName === "a") {
    const href = node.attrs.find(attr => attr.name === "href")?.value;
    if (!href || !/^\/(writing|recipes)\/[a-z0-9-]+$/.test(href)) return [];
    const first = node.childNodes[0];
    const title = "childNodes" in first ? first.childNodes[0] : first;
    return [[href, "value" in title ? title.value : ""]];
  }
  return node.childNodes.flatMap(titleLinks);
}

test("the allowlist exactly matches the public Writing and Recipes title links", async () => {
  const writing = titleLinks(parseFragment(renderToStaticMarkup(await WritingPage())));
  const recipes = titleLinks(parseFragment(renderToStaticMarkup(RecipesPage())));
  expect(writing).toHaveLength(2);
  expect(recipes).toHaveLength(29);
  expect(publicTitles).toEqual([...writing, ...recipes]);
  expect(new Set(publicTitles.map(([href]) => href)).size).toBe(publicTitles.length);
  for (const [href, title] of publicTitles) {
    expect(searchTitles(title)[0]).toMatchObject({
      href, title, kind: href.startsWith("/writing/") ? "Writing" : "Recipe",
    });
  }
});

describe("phone title matching", () => {
  test("requires every word in any order and normalizes case, punctuation and accents", () => {
    expect(searchTitles("  fórmation   CAPITA\u0301L ").map(r => r.href))
      .toEqual(["/writing/how-capital-formation-actually-works"]);
    expect(searchTitles("protÉin-pizza")[0].title).toBe("High-Protein Pizza Dough");
    expect(searchTitles("mama’s   meatballs")[0].title).toBe("Mama's Healthy Meatballs");
    expect(searchTitles("brownies banana")).toEqual([]);
  });

  test("ranks a title prefix above an internal match and breaks ties in listing order", () => {
    expect(searchTitles("brownies").map(r => r.href)).toEqual([
      "/recipes/brownies-9x13",
      "/recipes/brownies-v3-cocoa-honey-browned-butter",
      "/recipes/brownies-v4",
      "/recipes/protein-brownies-v2",
    ]);
  });

  test.each(["", "  ", "?!", "recipe card", "sourdough", "writing", "dashboard", "contact"])(
    "ignores empty queries and terms outside the titles (%s)", query => {
      expect(searchTitles(query)).toEqual([]);
    },
  );
});
