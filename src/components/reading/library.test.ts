import { describe, expect, test } from "vitest";
import { publicTitles } from "@/components/home/publicTitles";
import { publicTitle, validLinks } from "./library";
import { isRecipe } from "@/components/recipes/ingredientNotes";
import { deferMedia } from "@/components/desktop/workspaceOptions";
import { tripDocument } from "@/app/travel/tripDocument";
import { readFileSync } from "node:fs";
import { recipeSchema } from "@/lib/recipe-schema";
import { recipes } from "@/content/recipes";

describe("public reading in McKenzie OS", () => {
  const links = publicTitles.map(([url]) => url);
  test("most recent five links win, with duplicates removed", () => {
    expect(validLinks([links[2],...links],5)).toEqual([links[2],links[0],links[1],links[3],links[4]]);
    expect(validLinks(null,5)).toEqual([]);
    expect(validLinks(links,links.length)).toEqual(links);
  });
  test("stored and dropped values can only resolve to existing public entries", () => {
    const invalid = ["/life","/card","/api/recipes","/guides","https://example.org",links[1]+"#part","__proto__"];
    expect(validLinks([...invalid,{},1,null],5)).toEqual([]);
    for (const href of invalid) {
      expect(publicTitle(href)).toBeUndefined();
      expect(isRecipe(href)).toBe(false);
    }
  });
  test("all public recipes have ingredients for a sticky", () => {
    for(const item of recipes) {
      expect(isRecipe(item.slug)).toBe(true);
      const body=readFileSync("src/content/"+item.filePath,"utf8");
      expect(recipeSchema(item,body).recipeIngredient?.length,item.slug).toBeGreaterThan(0);
    }
  });
  test("airplane folder escapes the packing list and contains no live resources", () => {
    const html=tripDocument([{title:"<Test>",body:"<p>Recipe</p>"}],["[ ] <script>bad()</script> & map"]);
    expect(html).toContain("&lt;Test&gt;");
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toMatch(/<script|<iframe|<img|href="https?:/i);
    expect(html.match(/<article /g)).toHaveLength(2);
  });
  test("low data leaves public reading and Stickies immediately available", () => {
    for(const app of ["SoundCloudPlayer","MediaShelfApp","MixCDApp","ZunePlayer"]) expect(deferMedia(app)).toBe(true);
    for(const app of ["RecipeViewer","StickiesApp","StartHereApp","BusinessCardApp"]) expect(deferMedia(app)).toBe(false);
  });
});
