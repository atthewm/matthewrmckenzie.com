// ============================================================================
// BOARD THEMES
// ============================================================================
// Every folder on the desktop opens as a pinboard instead of a Finder list.

export type BoardSurface = "cork" | "chalk" | "linen" | "felt";

export interface BoardTheme {
  surface: BoardSurface;
  /** Short line shown in the board toolbar */
  tagline: string;
}

export const DEFAULT_BOARD: BoardTheme = {
  surface: "cork",
  tagline: "Drag things around. Scroll to zoom.",
};

export const BOARD_THEMES: Record<string, BoardTheme> = {
  recipes: {
    surface: "cork",
    tagline: "Kitchen board. Drop a card in the backpack to take it home.",
  },
  health: {
    surface: "chalk",
    tagline: "Gym wall. Splits, dashboards, and the plan.",
  },
  "whoop-splits": {
    surface: "chalk",
    tagline: "Strength Trainer splits.",
  },
  work: {
    surface: "linen",
    tagline: "Resume, overview, and how to reach me.",
  },
  media: {
    surface: "felt",
    tagline: "What I'm watching and listening to.",
  },
};

export function getBoardTheme(boardId: string): BoardTheme {
  return BOARD_THEMES[boardId] ?? DEFAULT_BOARD;
}
