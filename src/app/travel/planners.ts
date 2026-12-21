export function minutes(value: string) {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) return NaN;
  const [hour, minute] = value.split(":").map(Number);
  return hour * 60 + minute;
}

export function showTime(total: number) {
  const h = Math.floor(total / 60);
  return (h % 12 || 12) + ":" + String(total % 60).padStart(2, "0") + (h < 12 ? " am" : " pm");
}

export function freeTime(start: string, end: string, returning: string) {
  const gap = minutes(end) - minutes(start);
  const reserve = Number(returning);
  if (!returning.trim() || !Number.isInteger(reserve) || reserve < 0 || reserve > 1440 || !(gap > 0)) return null;
  return { gap, reserve, available: Math.max(0, gap - reserve), leave: minutes(end) - reserve };
}

export const dinners = [
  { slug: "cowboy-caviar-lupini", title: "Cowboy Caviar", prep: 5, effort: 0, needs: ["Prepared cowboy caviar"] },
  { slug: "high-protein-pizza-dough", title: "High-Protein Pizza Dough", prep: 40, effort: 1, needs: ["Cottage cheese", "Egg whites", "Oat flour", "Whey isolate", "Pizza toppings"] },
  { slug: "parmesan-crusted-baked-chicken-tenders", title: "Parmesan Crusted Baked Chicken Tenders", prep: 55, effort: 1, needs: ["Chicken tenders", "Parmesan", "Bread crumbs", "Butter"] },
  { slug: "savory-meat-loaf", title: "Savory Meat Loaf", prep: 60, effort: 1, needs: ["Ground beef", "Eggs", "Bread crumbs", "Tomato sauce", "Onion", "Green pepper"] },
  { slug: "oven-braised-lamb-sweet-potato-pomegranate", title: "Oven-Braised Lamb", prep: 135, effort: 2, needs: ["Lamb", "Sweet potato", "Artichokes", "Pomegranate molasses", "Broth"] },
];

export function supperOptions(windowMinutes: number, energy: number, pantry: string[]) {
  return dinners.filter(item => item.prep <= windowMinutes && item.effort <= energy)
    .map(item => ({ ...item, missing: item.needs.filter(ingredient => !pantry.includes(ingredient)) }))
    .sort((a, b) => (a.missing.length - b.missing.length) || (b.prep - a.prep));
}

export const places = {
  Austin: "America/Chicago",
  "Los Angeles": "America/Los_Angeles",
  Denver: "America/Denver",
  "New York": "America/New_York",
  "Mexico City": "America/Mexico_City",
  "São Paulo": "America/Sao_Paulo",
  London: "Europe/London",
  Lisbon: "Europe/Lisbon",
  Berlin: "Europe/Berlin",
  Vienna: "Europe/Vienna",
  Istanbul: "Europe/Istanbul",
  Dubai: "Asia/Dubai",
  Mumbai: "Asia/Kolkata",
  Singapore: "Asia/Singapore",
  Tokyo: "Asia/Tokyo",
  Sydney: "Australia/Sydney",
} as const;

export const austin = places.Austin;

function formatter(zone: string) {
  const format = new Intl.DateTimeFormat("en-US", {
    timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", weekday: "short", hourCycle: "h23",
  });
  return (instant: number) => {
    const parts = Object.fromEntries(format.formatToParts(instant).map(p => [p.type, p.value]));
    const date = [parts.year, parts.month, parts.day].join("-");
    const time = parts.hour + ":" + parts.minute;
    const weekday = parts.weekday;
    const working = !["Sat", "Sun"].includes(weekday) && +parts.hour >= 9 && +parts.hour < 17;
    return { date, time, weekday, working };
  };
}
export const inAustin = formatter(austin);

// Resolve a local wall time against both offsets around a daylight saving change.
function matchAustin(date: string, time: string) {
  const wall = Date.parse(date + "T" + time + ":00Z");
  if (!Number.isFinite(wall) || !Number.isFinite(minutes(time))) return [];
  const instants = [-1, 1].map(diff => {
    const sample = wall + diff * 86400000;
    const local = inAustin(sample);
    const offset = Date.parse(local.date + "T" + local.time + ":00Z") - sample;
    return wall - offset;
  });
  return Array.from(new Set(instants)).filter(ms => {
    const local = inAustin(ms);
    return local.date === date && local.time === time;
  });
}

export function callPlan(date: string, time: string, zone: string) {
  const there = formatter(zone);
  const instants = matchAustin(date, time);
  const proposal = instants.map(ms => ({ here: inAustin(ms), there: there(ms) }));
  const start = matchAustin(date, "09:00")[0];
  const blocks = Array.from({ length: 32 }, (_, index) =>
    Number.isFinite(start) && there(start + index * 900000).working);
  const first = blocks.indexOf(true);
  const last = blocks.lastIndexOf(true);
  const overlap = first < 0 || !inAustin(start).working ? null : {
    from: 540 + 15 * first, to: 540 + 15 * (last + 1),
    fromThere: there(start + first * 900000), toThere: there(start + (last + 1) * 900000),
  };
  return { proposal, overlap };
}
