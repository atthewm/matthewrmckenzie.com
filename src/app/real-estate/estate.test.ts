import { describe, expect, it } from "vitest";
import {
  baseline, baseValue, bridge, byQuarter, dateLabel, onFloor, quote, rankScenarios,
  operand, rateLabel, schedule, sumArea, sumRent, suites, vacancy,
} from "./model";
import { differences, parseSheet, sheetLimit } from "./sheets";

describe("fictional building", () => {
  it("shows fractional income and sub-cent rates in the worksheet", () => {
    expect(operand(0.25)).toBe("$0.25");
    expect(rateLabel(0.01 / 12)).toBe("$0.00083333");
  });

  it("ties income and rate changes back to the total value change", () => {
    const result = bridge(600_000, 675_000, 5, 5.4)!;
    expect(result.initial).toBe(12_000_000);
    expect(result.final).toBe(12_500_000);
    expect(result.income).toBe(1_500_000);
    expect(result.rate).toBe(-1_000_000);
    expect(result.income + result.rate).toBe(result.net);
    expect(bridge(600_000, 600_000, 5, 5)?.net).toBe(0);
  });

  it("keeps the lease totals consistent with the four floors and valuation", () => {
    expect([1, 2, 3, 4].map(floor => sumArea(onFloor(floor)))).toEqual([10_000, 10_000, 10_000, 10_000]);
    expect(sumRent(suites)).toBe(baseline.rent);
    expect(sumArea(suites.filter(suite => !suite.expiry))).toBe(5_000);
    expect(sumRent(onFloor(3))).toBe(196_000);
  });

  it("allocates each leased suite to its quarter exactly once", () => {
    const first = byQuarter(2027);
    expect(first.map(q => q.area)).toEqual([0, 13_000, 6_000, 8_000]);
    const second = byQuarter(2028);
    expect(second.map(q => q.area)).toEqual([4_000, 0, 4_000, 0]);
    const leased = [...first, ...second].flatMap(q => q.units);
    expect(leased).toHaveLength(6);
    expect(new Set(leased).size).toBe(6);
    expect(sumArea(leased)).toBe(35_000);
  });

  it("counts only days before the new rent begins, even at month and year boundaries", () => {
    expect(vacancy(0).resume).toBe("Jan 1, 2027");
    expect(vacancy(31).resume).toBe("Feb 1, 2027");
    expect(vacancy(45).months.slice(0, 3).map(m => m.empty)).toEqual([31, 14, 0]);
    expect(vacancy(365).resume).toBe("Jan 1, 2028");
    for (let days = 0; days <= 365; days++) {
      expect(vacancy(days).months.reduce((sum, month) => sum + month.empty, 0)).toBe(days);
    }
  });

  it("shifts only downstream draws without changing the budget", () => {
    const stages = schedule(2, 6);
    expect(stages.map(s => (s.revised - s.planned) / 86_400_000)).toEqual([0, 0, 42, 42, 42]);
    expect(stages.reduce((sum, s) => sum + s.amount, 0)).toBe(2_000_000);
    expect(dateLabel(stages[4].revised)).toBe("Oct 27, 2027");
    expect(dateLabel(schedule(4, 20)[4].revised)).toBe("Feb 2, 2028");
    expect(schedule(0, 0).every(s => s.revised === s.planned)).toBe(true);
  });

  it("converts in both directions and rounds only for display", () => {
    expect(quote(36, "year", 2500)).toEqual(quote(3, "month", 2500));
    expect(quote(36, "year", 2500)?.monthlyTotal).toBe(7500);
    expect(quote(40, "year", 1200)?.monthlyTotal).toBe(4000);
  });

  it("orders independent changes by absolute effect", () => {
    const ranked = rankScenarios(1_050_000, 415_000, 5.25)!;
    expect(ranked.map(row => row.label)).toEqual(["Collected rent", "Cap rate", "Operating costs"]);
    expect(ranked[0].delta).toBe(1_000_000);
    expect(ranked[1].income).toBe(baseline.rent - baseline.costs);
    expect(ranked[2].delta).toBe(-300_000);
    expect(rankScenarios(baseline.rent, baseline.costs, baseline.rate)?.every(r => r.value === baseValue)).toBe(true);
  });

  it("hides output when edited inputs are incomplete or out of range", () => {
    for (const bad of [0, -1, NaN, Infinity, 0.001, 1e12]) {
      expect(bridge(100, 200, bad, 5)).toBeNull();
      expect(bridge(100, bad, 5, 5)).toBeNull();
      expect(quote(bad, "year", 20)).toBeNull();
      expect(quote(36, "month", bad)).toBeNull();
    }
    expect(rankScenarios(1_000_000, NaN, 5)).toBeNull();
    expect(rankScenarios(400_000, 100_000, 5)).toBeNull();
    expect(rankScenarios(1_000_000, 1_000_000, 5)).toBeNull();
  });
});

function data(text: string) {
  const sheet = parseSheet(text);
  if ("error" in sheet) throw new Error(sheet.error);
  return sheet.rows;
}

describe("local assumption sheets", () => {
  it("accepts CSV, tabular paste, grouped values and quoted input names", () => {
    const a = data('\uFEFFInput,Value,Unit\r\n"Rent, suite 402","1,200.25",USD\r\nArea,50,sq ft');
    const b = data("AREA\t50.0\tsq ft\nRent, suite 402\t1200.25\tUSD");
    expect(differences(a, b)).toEqual([]);
  });

  it("distinguishes adjacent cents beyond binary precision without counting trailing zeros", () => {
    const a = data("Rent,100000000000000.01,USD\nArea,-0.0,sq ft");
    const b = data("Rent,100000000000000.02,USD\nArea,.000,sq ft");
    expect(differences(a, b).map(row => row.name)).toEqual(["Rent"]);
  });

  it("flags a unit change even when the numeric values match", () => {
    const a = data("Rent,32,USD/year\nCap rate,5,%\nTerm,12,months\nArea,70,sq ft");
    const b = data("Rent,32,USD/month\nCap rate,5.5,%\nArea,70,sq ft\nDelay,4,weeks");
    expect(differences(a, b).map(r => [r.name, r.reason])).toEqual([
      ["Rent", "Check units"], ["Cap rate", "Value changed"], ["Term", "Removed"], ["Delay", "Added"],
    ]);
  });

  it("rejects ambiguous rows, formulas, duplicate labels and oversized input", () => {
    for (const text of [
      "", "Input,Value,Unit", "Rent,,USD", "Rent,ten,USD", "Rent,1,200,USD",
      'Rent,"12,00",USD', "Rent,=1+1,USD", "Rent,90,USD\nrent,9,USD",
      '"Field,4,units', "x".repeat(sheetLimit + 1),
      Array.from({ length: 201 }, (_, i) => `a${i},1,USD`).join("\n"),
    ]) expect(parseSheet(text)).toHaveProperty("error");
  });
});
