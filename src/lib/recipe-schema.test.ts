import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { getRecipeBySlug } from "@/content/recipes";
import { recipeSchema } from "./recipe-schema";

function schemaFor(slug: string) {
  const recipe = getRecipeBySlug(slug);
  if (!recipe) throw new Error("Missing recipe " + slug);
  return recipeSchema(recipe, readFileSync("src/content/" + recipe.filePath, "utf8"));
}

test("City Loaf lists the starter, dough, dusting flour and both days of instructions", () => {
  const { recipeIngredient, recipeInstructions } = schemaFor("city-loaf-master-recipe");
  expect(recipeIngredient).toHaveLength(9);
  expect(recipeIngredient?.[0]).toContain("104 g hot water");
  expect(recipeIngredient?.[8]).toContain("rice flour");
  const steps = recipeInstructions?.map(step => step.text);
  expect(steps).toHaveLength(36);
  expect(steps?.[0]).toContain("In a medium bowl");
  expect(steps?.[25]).toContain("If you do not have a cool spot");
  expect(steps?.[26]).toContain("Preheat the oven");
  expect(steps?.[35]).toContain("Repeat with the second loaf");
});

test("Rye Starter includes the six days of the build, without maintenance or equipment", () => {
  const { recipeInstructions } = schemaFor("rye-starter");
  expect(recipeInstructions).toHaveLength(6);
  expect(recipeInstructions?.[0]).toMatchObject({ name: "Day 1", text: expect.stringContaining("Mix 50 g") });
  expect(recipeInstructions?.[5]).toMatchObject({ name: "Day 6", text: expect.stringContaining("Cover and rest") });
});

test("the single-section lamb recipe stops at the last instruction before notes", () => {
  const { recipeIngredient, recipeInstructions } = schemaFor("oven-braised-lamb-sweet-potato-pomegranate");
  expect(recipeIngredient).toHaveLength(18);
  expect(recipeInstructions).toHaveLength(10);
  expect(recipeInstructions?.[9].text).toMatch(/^Finish off heat\./);
});
