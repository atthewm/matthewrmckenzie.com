// ============================================================================
// BOARD LAYOUT
// ============================================================================
// Pure helpers that turn a folder into pinboard groups and give every card a
// deterministic starting spot. Positions are in "world" units; the camera in
// BoardView scales and translates the world onto the screen.
// ============================================================================

import { findFSItem, isListed, type FSItem } from "@/data/fs";
import { recipes as recipeIndex, RECIPE_CATEGORIES } from "@/content/recipes/index";

export type CardKind = "recipe" | "split" | "paper" | "folder" | "link" | "polaroid";

export interface BoardGroup {
  id: string;
  label: string;
  items: FSItem[];
}

export interface CardPlacement {
  x: number;
  y: number;
}

export interface GroupPlacement {
  id: string;
  label: string;
  count: number;
  x: number;
  y: number;
  width: number;
}

export interface BoardLayout {
  cards: Record<string, CardPlacement>;
  groups: GroupPlacement[];
  width: number;
  height: number;
}

const NOTE = { w: 196, h: 148 };
export const CARD_SIZES: Record<CardKind, { w: number; h: number }> = {
  recipe: { w: NOTE.w, h: 252 },
  split: NOTE,
  paper: NOTE,
  folder: NOTE,
  link: NOTE,
  polaroid: NOTE,
};

const GAP = 18;
const GROUP_GAP = 32;
const ROW_GAP = 24;
const LABEL_SPACE = 46;
const BOARD_MARGIN = 18;

/** A narrow phone opens with two whole notes across. Reflow a resized window too. */
export function boardColumns(viewWidth: number): number {
  return Math.min(6, Math.max(2, Math.floor(viewWidth / 180)));
}

export function cardKind(item: FSItem): CardKind {
  if (item.appComponent === "RecipeViewer") return "recipe";
  if (item.appComponent === "WhoopSplitApp") return "split";
  if (item.type === "folder") return "folder";
  if (item.type === "link") return "link";
  if (item.type === "document" || item.contentPath || item.appComponent === "ResumeApp") return "paper";
  return "polaroid";
}

function pinnedRefs(folder: FSItem, isOwner: boolean): FSItem[] {
  return (folder.pins ?? [])
    .map((id) => findFSItem(id))
    .filter((i): i is FSItem => i !== undefined && isListed(i, isOwner));
}

/** What a board shows of a folder: not hidden, and not owner only unless the viewer is the owner. */
function shown(items: FSItem[] | undefined, isOwner: boolean): FSItem[] {
  return (items ?? []).filter((c) => !c.hidden && isListed(c, isOwner));
}

/**
 * Split a folder into labeled groups. Recipes group by category; nested
 * folders become their own group. Owner-only items are left out unless
 * `isOwner` is true.
 */
export function buildGroups(folder: FSItem, isOwner = false): BoardGroup[] {
  const children = shown(folder.children, isOwner);

  if (folder.id === "recipes") {
    const byId = new Map(children.map((c) => [c.id, c]));
    const groups: BoardGroup[] = RECIPE_CATEGORIES.map((category) => ({
      id: `cat-${category}`,
      label: category,
      items: recipeIndex
        .filter((r) => r.category === category && byId.has(r.slug))
        .map((r) => byId.get(r.slug)!),
    })).filter((g) => g.items.length > 0);
    const tools = children.filter((child) => child.appComponent !== "RecipeViewer");
    if (tools.length) groups.push({ id: "kitchen-tools", label: "Kitchen tools", items: tools });
    return groups;
  }

  const loose = [...children.filter((c) => c.type !== "folder"), ...pinnedRefs(folder, isOwner)];
  const nested = children
    .filter((c) => c.type === "folder")
    .map((sub) => ({
      id: `sub-${sub.id}`,
      label: sub.name,
      items: shown(sub.children, isOwner),
    }))
    .filter((g) => g.items.length > 0);

  const groups: BoardGroup[] = [];
  if (loose.length > 0) groups.push({ id: "main", label: folder.name, items: loose });
  return [...groups, ...nested];
}

/**
 * Pack groups in reading order, leaving enough space between papers for
 * panning by touch. Balance rows so seven notes form four plus three on a Mac.
 * Dragged positions still use the same unscaled board coordinates.
 */
export function computeLayout(groups: BoardGroup[], columns = 6): BoardLayout {
  const cards: Record<string, CardPlacement> = {};
  const placedGroups: GroupPlacement[] = [];
  let x = BOARD_MARGIN;
  let y = BOARD_MARGIN;
  let right = BOARD_MARGIN;
  let bottom = BOARD_MARGIN;
  let used = 0;

  for (const group of groups) {
    const count = group.items.length;
    if (!count) continue;
    // Keep the dashboard notes alongside the workout splits on wider boards.
    const limit = group.id === "sub-whoop-splits" ? Math.min(3, columns) : columns;
    const rows = Math.ceil(count / limit);
    const cols = Math.ceil(count / rows);
    if (used + cols > columns) {
      x = BOARD_MARGIN;
      y = bottom + ROW_GAP;
      used = 0;
    }
    const height = Math.max(...group.items.map((item) => CARD_SIZES[cardKind(item)].h));
    const width = cols * NOTE.w + (cols - 1) * GAP;
    placedGroups.push({ id: group.id, label: group.label, count, x, y, width });
    group.items.forEach((item, i) => {
      cards[item.id] = {
        x: x + (i % cols) * (NOTE.w + GAP),
        y: y + LABEL_SPACE + Math.floor(i / cols) * (height + GAP),
      };
    });

    right = Math.max(right, x + width);
    bottom = Math.max(bottom, y + LABEL_SPACE + rows * height + (rows - 1) * GAP);
    x += width + GROUP_GAP;
    used += cols;
  }

  return { cards, groups: placedGroups, width: right + BOARD_MARGIN, height: bottom + BOARD_MARGIN };
}
