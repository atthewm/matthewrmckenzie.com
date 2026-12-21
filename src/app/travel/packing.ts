export const bagKey = "mrm.travel.bag.1";

export const emptyBag = {
  laundry: false,
  activities: ["Walking"],
  extras: [] as string[],
  packed: [] as string[],
  used: [] as string[],
};
export type Bag = typeof emptyBag;
export const activityItems: Record<string, string[]> = {
  Walking: ["Walking shoes", "Light layer"],
  Running: ["Running shoes", "Running kit"],
  Swimming: ["Swimsuit", "Goggles"],
  Meetings: ["Collared shirt", "Smart shoes"],
};

export function isBag(value: unknown): value is Bag {
  if (!value || typeof value !== "object") return false;
  const bag = value as Bag;
  return typeof bag.laundry === "boolean" &&
    [bag.activities, bag.extras, bag.packed, bag.used].every(arr =>
      Array.isArray(arr) && arr.every(x => typeof x === "string")) &&
    bag.activities.every(item => Object.hasOwn(activityItems, item));
}

export function bagItems(bag: Bag) {
  const basics = Array.from({ length: bag.laundry ? 2 : 3 }, (_, i) =>
    ["T-shirt", "Socks", "Underwear"].map(item => item + " " + (i + 1))).flat();
  return Array.from(new Set([
    ...basics, "Trousers", "Sleepwear", "Toiletries", "Charger",
    ...bag.activities.flatMap(item => activityItems[item]),
    ...bag.extras,
  ]));
}

export function toggle(items: string[], item: string) {
  return items.includes(item) ? items.filter(x => x !== item) : [...items, item];
}

export function checkedBag(bag: Bag) {
  return bagItems(bag).map(item => (bag.packed.includes(item) ? "[x] " : "[ ] ") + item);
}

export function readPackingList(): string[] {
  try {
    const bag: unknown = JSON.parse(localStorage.getItem(bagKey) || "null");
    return isBag(bag) ? checkedBag(bag) : [];
  } catch {
    return [];
  }
}
