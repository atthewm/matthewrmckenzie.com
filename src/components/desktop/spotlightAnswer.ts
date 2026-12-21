export type SearchAnswer = {
  kind: "Conversion" | "Elapsed time";
  value: string;
  detail?: string;
};

// The grammar only accepts complete unit pairs and clock ranges. Never run
// a search as code or send it to a calculation service.
type Unit = {
  label: string;
  group: "mass" | "length" | "area" | "volume" | "time" | "temperature";
  scale: number;
  offset?: number;
};

const units = new Map<string, Unit>();

function unit(group: Unit["group"], scale: number, label: string, names: string, offset?: number) {
  const entry = { group, scale, label, offset };
  for (const key of [label.toLowerCase(), ...names.split("|")]) units.set(key, entry);
}

unit("mass", 1, "g", "gram|grams");
unit("mass", 1000, "kg", "kilogram|kilograms");
unit("mass", 28.349523125, "oz", "ounce|ounces");
unit("mass", 453.59237, "lb", "lbs|pound|pounds");
unit("length", 1, "m", "meter|meters|metre|metres");
unit("length", .01, "cm", "centimeter|centimeters|centimetre|centimetres");
unit("length", 1000, "km", "kilometer|kilometers|kilometre|kilometres");
unit("length", 1609.344, "mi", "mile|miles");
unit("length", .3048, "ft", "foot|feet");
unit("length", .0254, "in", "inch|inches");
unit("area", 1, "ft²", "sq ft|sqft|ft2|square feet|square foot");
unit("area", 43560, "ac", "acre|acres");
unit("area", 1 / .3048 ** 2, "m²", "sq m|sqm|m2|square meter|square meters|square metres");
unit("volume", 1, "mL", "milliliter|milliliters|millilitre|millilitres");
unit("volume", 1000, "L", "liter|liters|litre|litres");
unit("volume", 236.5882365, "US cups", "cup|cups|us cup");
unit("volume", 29.5735295625, "US fl oz", "fl oz|fluid ounces|fluid ounce");
unit("volume", 14.78676478125, "US tbsp", "tbsp|tablespoon|tablespoons");
unit("volume", 4.92892159375, "US tsp", "tsp|teaspoon|teaspoons");
unit("time", 1, "s", "sec|second|seconds");
unit("time", 60, "min", "mins|minute|minutes");
unit("time", 3600, "h", "hr|hrs|hour|hours");
unit("temperature", 1, "°C", "c|celsius");
unit("temperature", 5 / 9, "°F", "f|fahrenheit", 32);

const number = new Intl.NumberFormat("en-US", { maximumSignificantDigits: 7 });

function convert(text: string): SearchAnswer | null {
  const pair = /^([+-]?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?|\.\d+))\s*([a-z°²2 ]+?) (?:in|to) ([a-z°²2 ]+)$/.exec(text);
  if (!pair) return null;
  const from = units.get(pair[2]), to = units.get(pair[3]);
  if (!from || !to || from === to || from.group !== to.group) return null;
  const amount = Number(pair[1].replaceAll(",", ""));
  const base = (amount - (from.offset ?? 0)) * from.scale;
  const result = base / to.scale + (to.offset ?? 0);
  const shown = number.format(result === 0 ? 0 : result);
  const label = to.label === "US cups" && shown === "1" ? "US cup" : to.label;
  return { kind: "Conversion", value: `${shown} ${label}` };
}

function clock(text: string) {
  const parts = /^(\d{1,2})(?::([0-5]\d))? ?(am|pm)?$/.exec(text);
  if (!parts || !(parts[2] || parts[3])) return null;
  let hours = Number(parts[1]);
  if (parts[3]) {
    if (hours < 1 || hours > 12) return null;
    hours = hours % 12 + (parts[3] === "pm" ? 12 : 0);
  }
  if (hours > 23) return null;
  return hours * 60 + Number(parts[2] || 0);
}

function elapsed(text: string): SearchAnswer | null {
  const [left, right, extra] = text.replace(/^(?:how long |time )?(?:from |between )?/, "")
    .split(/ to | until | and | *- */);
  if (!right || extra !== undefined) return null;
  const start = clock(left), end = clock(right);
  if (start === null || end === null) return null;
  const minutes = (end - start + 1440) % 1440;
  const h = Math.floor(minutes / 60), m = minutes % 60;
  const value = [h ? `${h} hr` : "", m || !h ? `${m} min` : ""].filter(Boolean).join(" ");
  const detail = end < start ? "Ends the next day" : undefined;
  return { kind: "Elapsed time", value, detail };
}

export function spotlightAnswer(input: string): SearchAnswer | null {
  if (!input || input.length > 96) return null;
  const query = input.trim().toLowerCase().replace(/\s+/g, " ").replace(/\?$/, "").trimEnd();
  return convert(query) ?? elapsed(query);
}
