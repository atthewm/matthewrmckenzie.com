import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import AnswerLine from "./AnswerLine";
import { spotlightAnswer } from "./spotlightAnswer";

test.each([
  ["5 km to mi", "3.106856 mi"],
  ["  1.5 lb IN ounces  ", "24 oz"],
  [".5kg to grams", "500 g"],
  ["1,200 grams in kg", "1.2 kg"],
  ["2 in to cm", "5.08 cm"],
  ["1 acre to square feet", "43,560 ft²"],
  ["43,560 sq ft in acres", "1 ac"],
  ["1 m² in sqft", "10.76391 ft²"],
  ["1 cup to ml", "236.5882 mL"],
  ["8 FL OZ in cups", "1 US cup"],
  ["2 tbsp to tsp", "6 US tsp"],
  ["212 °F to °C", "100 °C"],
  ["-40c to f", "-40 °F"],
  ["90 min to hours", "1.5 h"],
])("shows a typed conversion for %s", (input, value) => {
  expect(spotlightAnswer(input)).toEqual({ kind: "Conversion", value });
});

test.each([
  ["08:30 to 10:15", "1 hr 45 min"],
  ["How long from 12 am to 1:15 pm?", "13 hr 15 min"],
  ["time between 11:50 AM and 12:05 PM", "15 min"],
  ["12pm until 12pm", "0 min"],
  ["15:30-19:30", "4 hr"],
])("returns elapsed time for %s", (input, value) => {
  expect(spotlightAnswer(input)).toMatchObject({ kind: "Elapsed time", value });
});

test("reports overnight spans and does not introduce a tab stop", () => {
  const answer = spotlightAnswer("11:30 pm to 1 am");
  expect(answer).toEqual({ kind: "Elapsed time", value: "1 hr 30 min", detail: "Ends the next day" });
  const html = renderToStaticMarkup(createElement(AnswerLine, { answer: answer! }));
  expect(html).toContain("Elapsed time");
  expect(html).toContain("Ends the next day");
  expect(html).not.toMatch(/tabindex|href|<button|input/i);
});

test.each([
  "", "   ", "time machine", "brownies", "README", "12", "9 to 5", "8:67 to 12:00",
  "12:10 to 24:00", "13pm to 2pm", "0am to 3am", "8:15 to 9:00 to 10:00", "8:00 to 9:00 PST",
  "100 grams in cups", "5 oz to ml", "1 ft to sq ft", "1 km to kg", "1 mile to miles",
  "1 lb to oz + 2", "1e30 kg in lb", "1,20 g in kg", "1 toString in kg", "Infinity c to f",
  "1 + 1", "<img>", "0".repeat(97) + " lb to g",
])("keeps ordinary, incomplete or unsupported input in search only (%s)", input => {
  expect(spotlightAnswer(input)).toBeNull();
});
