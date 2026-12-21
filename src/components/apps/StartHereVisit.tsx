import type { WindowState } from "@/hooks/useDesktopStore";
import Link from "next/link";
import { useState } from "react";
import { ChevronRight } from "lucide-react";

const options = [2, 5, 10] as const;
type Minutes = typeof options[number];

export const visits = {
  2: {
    read: ["/about", "A little about me"],
    kitchen: ["kitchen-timer", "Set a City Loaf timer"],
    tour: [["github-projects", "Open Get Info on a personal app"]],
  },
  5: {
    read: ["/writing/building-investor-partnerships-that-outlast-any-single-deal", "How investor partnerships last"],
    kitchen: ["compare-brownies", "Compare two brownie recipes"],
    tour: [
      ["time-machine", "Compare two releases in Tool archive"],
      ["github-projects", "Find the source for this website"],
    ],
  },
  10: {
    read: ["/writing", "Read both essays"],
    kitchen: ["bake-by-sunday", "Plan a Sunday bake"],
    tour: [
      ["time-machine", "Preview Panther and Leopard"],
      ["startup-archive", "Mount a disk to see an earlier homepage"],
      ["github-projects", "Browse the public tools"],
    ],
  },
} as const;

const row = "flex min-h-[44px] w-full items-center gap-2 px-3 py-2 text-left text-[13px] hover:bg-black/5 dark:hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2";

function Choice({ topic, label }: { topic: string; label: string }) {
  return (
    <>
      <strong className="w-[3.5rem] shrink-0 text-[12px]">{topic}</strong>
      <span className="min-w-0 flex-1">{label}</span>
      <ChevronRight className="shrink-0 text-desktop-text-secondary" size={15} aria-hidden="true" />
    </>
  );
}

// The phone unmounts Start Here while a stop is open. Keep the tour
// with that particular window until the visitor returns to the launcher.
const savedVisit = new WeakMap<WindowState, { minutes: Minutes; expanded: boolean }>();

export default function StartHereVisit({ open, parent }: { open: (id: string) => void; parent?: WindowState }) {
  const [initial] = useState(() => parent && savedVisit.get(parent));
  const [minutes, setMinutes] = useState<Minutes>(initial?.minutes ?? 5);
  const [expanded, setExpanded] = useState(initial?.expanded ?? false);

  function visit(id: string) {
    if (parent) savedVisit.set(parent, { minutes, expanded });
    open(id);
  }

  const { read, kitchen, tour } = visits[minutes];
  return (
    <section className="os-directory mb-4 text-desktop-text" aria-label="Plan a short visit">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[14px] font-semibold">How long do you have?</h2>
        <div className="directory-filters" role="group" aria-label="Time available">
          {options.map(n => (
            <button type="button" key={n} aria-pressed={minutes === n}
              className="min-w-[48px]" onClick={() => setMinutes(n)}>
              {n} min
            </button>
          ))}
        </div>
      </div>
      <div className="divide-y divide-desktop-border overflow-hidden rounded-md border border-desktop-border">
        <Link href={read[0]} prefetch={false} className={row}>
          <Choice topic="Read" label={read[1]} />
        </Link>
        <button type="button" className={row + " bg-[var(--directory-stripe)]"} onClick={() => visit(kitchen[0])}>
          <Choice topic="Kitchen" label={kitchen[1]} />
        </button>
        <details open={expanded} onToggle={event => setExpanded(event.currentTarget.open)}>
          <summary className="min-h-[44px] cursor-pointer list-inside px-3 py-3 text-[13px] font-semibold
                              focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2">
            Tour the tools <span className="font-normal text-desktop-text-secondary"> · {tour.length} {tour.length === 1 ? "stop" : "stops"}</span>
          </summary>
          <ol aria-label="Tool tour">
            {tour.map(([id, label], index) => (
              <li key={id} className="border-t border-desktop-border">
                <button type="button" className={row} onClick={() => visit(id)}>
                  <Choice topic={`Step ${index + 1}`} label={label} />
                </button>
              </li>
            ))}
          </ol>
        </details>
      </div>
    </section>
  );
}
