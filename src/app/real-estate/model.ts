export const dollars = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", maximumFractionDigits: 0, minimumFractionDigits: 0,
}).format;
export const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format;
export const comma = new Intl.NumberFormat("en-US", { maximumFractionDigits: 10 }).format;
const precise = new Intl.NumberFormat("en-US", {
  style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 8,
}).format;
export const rateLabel = (amount: number) => precise(amount);
export const operand = (amount: number) => "$" + comma(Number(amount.toFixed(8)));
export const change = (value: number) =>
  Math.round(Math.abs(value)) === 0 ? "$0" : (value < 0 ? "−" : "+") + dollars(Math.abs(value));

const amountInRange = (n: number, max = 1_000_000_000) => n >= 0.01 && n <= max;
const cap = (rate: number) => rate >= 0.01 && rate <= 100;
export const valueAt = (income: number, rate: number) => income * 100 / rate;

export function bridge(start: number, end: number, entry: number, exit: number) {
  if (!amountInRange(start) || !amountInRange(end) || !cap(entry) || !cap(exit)) return null;
  const initial = valueAt(start, entry);
  const interim = valueAt(end, entry);
  const final = valueAt(end, exit);
  return { initial, interim, final, income: interim - initial, rate: final - interim, net: final - initial };
}

// Each case changes just one input from the same illustrated starting point.
export const baseline = { rent: 1_000_000, costs: 400_000, rate: 5 };
export const baseValue = valueAt(baseline.rent - baseline.costs, baseline.rate);

export function rankScenarios(rent: number, costs: number, rate: number) {
  if (!amountInRange(rent) || rent < baseline.costs + 0.01 ||
    !(costs >= 0 && costs <= baseline.rent - 0.01) || !cap(rate)) return null;
  return [
    { label: "Collected rent", income: rent - baseline.costs, rate: baseline.rate },
    { label: "Operating costs", income: baseline.rent - costs, rate: baseline.rate },
    { label: "Cap rate", income: baseline.rent - baseline.costs, rate },
  ].map(row => {
    const value = valueAt(row.income, row.rate);
    return { ...row, value, delta: value - baseValue };
  }).sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));
}

export function quote(amount: number, period: "month" | "year", area: number) {
  if (!amountInRange(amount, 100_000) || !amountInRange(area, 10_000_000)) return null;
  const year = period === "month" ? amount * 12 : amount;
  return { year, month: year / 12, annualTotal: year * area, monthlyTotal: year * area / 12 };
}

// Dates are calendar labels, independent of the visitor's time zone.
export const dateLabel = new Intl.DateTimeFormat("en-US", {
  month: "short", day: "numeric", year: "numeric", timeZone: "UTC",
}).format;
export const monthLabel = new Intl.DateTimeFormat("en-US", { month: "short", timeZone: "UTC" }).format;

export const suites = [
  { id: 401, area: 6000, annual: 30, expiry: "2027-06-30" },
  { id: 402, area: 4000, annual: 30, expiry: "2028-08-31" },
  { id: 301, area: 7000, annual: 28, expiry: "2027-04-30" },
  { id: 302, area: 3000, annual: 0, expiry: null },
  { id: 201, area: 4000, annual: 28, expiry: "2028-02-29" },
  { id: 202, area: 6000, annual: 28, expiry: "2027-09-30" },
  { id: 101, area: 8000, annual: 28, expiry: "2027-12-31" },
  { id: 102, area: 2000, annual: 0, expiry: null },
];
export type Suite = (typeof suites)[number];
export const sumArea = (units: Suite[]) => units.reduce((sum, unit) => sum + unit.area, 0);
export const sumRent = (units: Suite[]) => units.reduce((sum, unit) => sum + unit.area * unit.annual, 0);
export const onFloor = (floor: number) => suites.filter(unit => Math.floor(unit.id / 100) === floor);

export function byQuarter(year: number) {
  return [1, 2, 3, 4].map(quarter => {
    const units = suites.filter(({ expiry }) => expiry && expiry.startsWith(String(year)) &&
      Math.ceil(Number(expiry.slice(5, 7)) / 3) === quarter);
    return { quarter, units, area: sumArea(units) };
  });
}

// The illustrated prior lease ends on December 31, 2026.
const day = 86_400_000;
export function vacancy(days: number) {
  const start = Date.UTC(2027, 0, 1);
  const resume = start + days * day;
  const months = Array.from({ length: 12 }, (_, index) => {
    const first = Date.UTC(2027, index, 1);
    const length = (Date.UTC(2027, index + 1, 1) - first) / day;
    return { name: monthLabel(first), length, empty: Math.max(0, Math.min(length, (resume - first) / day)) };
  });
  return { months, resume: dateLabel(resume) };
}

const milestones = [
  { name: "Site work", amount: 200_000, month: 0 },
  { name: "Foundation", amount: 350_000, month: 1 },
  { name: "Steel delivery", amount: 600_000, month: 3 },
  { name: "Enclosure", amount: 450_000, month: 5 },
  { name: "Finishes", amount: 400_000, month: 8 },
];
export function schedule(delayFrom: number, weeks: number) {
  return milestones.map(({ name, amount, month }, index) => {
    const planned = Date.UTC(2027, month, 15);
    const revised = planned + (index >= delayFrom ? weeks * 7 * day : 0);
    return { name, amount, planned, revised };
  });
}
