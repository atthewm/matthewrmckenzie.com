// FILE SYSTEM DATA MODEL
import { recipes } from "@/content/recipes/index";

export type FSItemType = "folder" | "app" | "document" | "link";

export interface FSItem {
  id: string;
  name: string;
  type: FSItemType;
  icon: string;
  children?: FSItem[];
  contentPath?: string;
  appComponent?: string;
  href?: string;
  description?: string;
  staticRoute?: string;
  defaultSize?: { width: number; height: number };
  hidden?: boolean;
  /** Discoverable inside its folder, but not in desktop search. */
  excludeFromSpotlight?: boolean;
  /** Ids of items elsewhere in the tree to also pin on this folder's board */
  pins?: string[];
  /** Listed only for the signed-in owner (see src/hooks/useOwnerSession.ts). */
  ownerOnly?: boolean;
}

export const fileSystem: FSItem[] = [
  { id: "card", name: "Business Card", type: "app", icon: "Contact", appComponent: "BusinessCardApp", staticRoute: "/card", description: "Digital business card. Save contact, call, or email.", defaultSize: { width: 400, height: 640 } },
  { id: "about", name: "About", type: "app", icon: "User", appComponent: "AboutApp", contentPath: "about.md", staticRoute: "/about", description: "About Matthew McKenzie.", defaultSize: { width: 640, height: 520 } },
  { id: "work", name: "Work", type: "folder", icon: "Briefcase", staticRoute: "/work", description: "Resume, professional overview, and ways to work together.", pins: ["about", "card", "contact", "schedule", "linkedin"], children: [
    { id: "work-overview", name: "Work Overview", type: "app", icon: "Briefcase", appComponent: "ProjectsApp", contentPath: "work.md", description: "Capabilities and experience.", defaultSize: { width: 640, height: 560 } },
    { id: "resume", name: "Resume", type: "app", icon: "FileText", appComponent: "ResumeApp", contentPath: "resume.md", description: "Professional resume and experience.", defaultSize: { width: 560, height: 640 } },
  ]},
  { id: "writing", name: "Writing", type: "folder", icon: "PenTool", staticRoute: "/writing", hidden: true, description: "Essays, notes, and long-form writing.", children: [
    { id: "essays", name: "Essays", type: "document", icon: "BookOpen", contentPath: "essays.md", description: "Collected essays and reflections.", defaultSize: { width: 640, height: 560 } },
  ]},
  { id: "time-machine", name: "Time Machine", type: "app", icon: "History", appComponent: "TimeMachineApp", description: "Switch between Mac OS X Panther and Leopard.", defaultSize: { width: 650, height: 510 } },
  { id: "now", name: "Now", type: "document", icon: "Zap", contentPath: "now.md", description: "What I'm up to right now.", defaultSize: { width: 520, height: 440 } },
  { id: "trash", name: "Trash", type: "app", icon: "Trash2", appComponent: "TrashApp", description: "Open the filled wastebasket.", defaultSize: { width: 520, height: 550 } },
  { id: "photos", name: "Photos", type: "app", icon: "Image", appComponent: "InstagramApp", description: "Photos currently mirror Instagram.", defaultSize: { width: 480, height: 560 } },
  { id: "music", name: "Music", type: "app", icon: "Headphones", appComponent: "SoundCloudPlayer", description: "SoundCloud player.", defaultSize: { width: 420, height: 500 }, children: [
    { id: "mix-cd", name: "Mix CD", type: "app", icon: "Disc3", appComponent: "MixCDApp", description: "Play the mix or flip the sleeve for liner notes.", defaultSize: { width: 620, height: 640 } },
  ]},
  { id: "videos", name: "Zune", type: "app", icon: "Music", appComponent: "ZunePlayer", description: "Zune-style music player.", defaultSize: { width: 380, height: 560 } },
  { id: "apple-music", name: "Apple Music", type: "app", icon: "ListMusic", appComponent: "AppleMusicFolder", description: "Apple Music playlists.", defaultSize: { width: 480, height: 420 } },
  { id: "contact", name: "Contact", type: "app", icon: "Mail", appComponent: "ContactApp", staticRoute: "/contact", description: "Get in touch.", defaultSize: { width: 480, height: 500 } },
  { id: "guestbook", name: "Guestbook", type: "app", icon: "BookOpen", appComponent: "GuestbookApp", description: "Sign the guestbook.", defaultSize: { width: 560, height: 500 } },
  { id: "life", name: "Life", type: "app", icon: "Activity", appComponent: "LifeDashboardApp", ownerOnly: true, description: "Unified Health and Diet dashboard: what I eat, calories burned, and workouts.", defaultSize: { width: 560, height: 720 } },
  { id: "health", name: "Health", type: "folder", icon: "Heart", description: "WHOOP health metrics, workout splits, and fitness data.", children: [
    { id: "whoop-dashboard", name: "WHOOP Dashboard", type: "app", icon: "Activity", appComponent: "WhoopDashboardApp", description: "Health and fitness dashboard powered by WHOOP.", defaultSize: { width: 520, height: 640 } },
    { id: "nutrition", name: "Nutrition", type: "app", icon: "Activity", appComponent: "NutritionApp", ownerOnly: true, description: "Daily macros, targets, and streaks (private, synced from Notion).", defaultSize: { width: 560, height: 680 } },
    { id: "whoop-splits", name: "WHOOP Splits", type: "folder", icon: "FolderHeart", description: "Strength Trainer workout splits.", children: [
      { id: "whoop-split-arms-abs", name: "GunsAndGuts.whoop", type: "app", icon: "Dumbbell", appComponent: "WhoopSplitApp", description: "Arms & Abs split.", defaultSize: { width: 380, height: 480 } },
      { id: "whoop-split-back", name: "BatCaveBack.whoop", type: "app", icon: "Dumbbell", appComponent: "WhoopSplitApp", description: "Back split.", defaultSize: { width: 380, height: 480 } },
      { id: "whoop-split-chest", name: "ChestDayLikeIts2009.whoop", type: "app", icon: "Dumbbell", appComponent: "WhoopSplitApp", description: "Chest split.", defaultSize: { width: 380, height: 480 } },
      { id: "whoop-split-legs", name: "LegsOfRegret.whoop", type: "app", icon: "Dumbbell", appComponent: "WhoopSplitApp", description: "Legs split.", defaultSize: { width: 380, height: 480 } },
      { id: "whoop-split-shoulders", name: "BoulderProtocol.whoop", type: "app", icon: "Dumbbell", appComponent: "WhoopSplitApp", description: "Shoulders split.", defaultSize: { width: 380, height: 480 } },
    ]},
    { id: "get-whoop", name: "Get WHOOP", type: "app", icon: "ExternalLink", appComponent: "GetWhoopApp", description: "Try WHOOP with a referral link.", defaultSize: { width: 340, height: 440 } },
  ]},
  { id: "hobbies", name: "Hobbies", type: "app", icon: "Trophy", appComponent: "HobbiesApp", description: "Tennis, baking, and photography.", defaultSize: { width: 560, height: 640 } },
  { id: "top-foods", name: "Top Foods", type: "app", icon: "Trophy", appComponent: "TopFoodsApp", description: "The foods I log most, with average macros per serving.", defaultSize: { width: 620, height: 620 } },
  { id: "recipes", name: "Recipes", type: "folder", icon: "UtensilsCrossed", staticRoute: "/recipes", description: "Sourdough, family recipe cards, and high-protein baking.", children: [
    { id: "bake-by-sunday", name: "Bake by Sunday", type: "app", icon: "CalendarDays", appComponent: "BakePlannerApp", description: "Plan the City Loaf backward from your bake time.", defaultSize: { width: 640, height: 670 } },
    { id: "compare-brownies", name: "Compare Brownies", type: "app", icon: "BookOpen", appComponent: "BrownieComparisonApp", description: "Compare the ingredients and techniques in batches 03 and 04.", defaultSize: { width: 680, height: 650 } },
    { id: "kitchen-timer", name: "Kitchen Timers", type: "app", icon: "Timer", appComponent: "KitchenTimersApp", description: "Time both stages of a City Loaf bake.", defaultSize: { width: 420, height: 400 } },
    ...recipes.map((r) => ({
      id: r.slug,
      name: r.title,
      type: "app" as const,
      icon: "FileText",
      appComponent: "RecipeViewer",
      contentPath: r.filePath,
      staticRoute: `/recipes/${r.slug}`,
      description: r.subtitle,
      defaultSize: { width: 620, height: 680 },
    })),
  ]},
  { id: "media", name: "Media", type: "folder", icon: "Image", description: "Films, TV, and audiobooks synced from my Notion Media Library.", children: [
    { id: "media-movies", name: "Movies", type: "app", icon: "Disc3", appComponent: "MediaShelfApp", description: "Films I've watched, rated, and queued.", defaultSize: { width: 660, height: 600 } },
    { id: "media-tv", name: "TV Shows", type: "app", icon: "Image", appComponent: "MediaShelfApp", description: "TV I'm watching and recommend.", defaultSize: { width: 660, height: 600 } },
    { id: "media-audiobooks", name: "Audiobooks", type: "app", icon: "Headphones", appComponent: "MediaShelfApp", description: "Recent Audible listens and ratings.", defaultSize: { width: 660, height: 600 } },
  ]},
  { id: "ichat", name: "iChat", type: "app", icon: "MessageSquare", appComponent: "IChatApp", description: "Chat with an AI assistant.", defaultSize: { width: 400, height: 500 } },
  { id: "photo-booth", name: "Photo Booth", type: "app", icon: "Camera", appComponent: "PhotoBoothApp", description: "Take retro photos with effects.", defaultSize: { width: 520, height: 480 } },
  { id: "chess", name: "Chess", type: "app", icon: "Crown", appComponent: "ChessApp", description: "Classic chess against the computer.", defaultSize: { width: 480, height: 540 } },
  { id: "minesweeper", name: "Minesweeper", type: "app", icon: "Grid3X3", appComponent: "MinesweeperApp", description: "Classic minesweeper puzzle game.", defaultSize: { width: 420, height: 480 }, children: [
    { id: "daily-minesweeper", name: "Daily Minesweeper", type: "app", icon: "Grid3X3", appComponent: "DailyMinesweeperApp", description: "Play today’s shared minefield and keep your best time.", defaultSize: { width: 460, height: 615 } },
  ]},
  { id: "terminal", name: "Terminal", type: "app", icon: "Terminal", appComponent: "TerminalApp", description: "Command-line interface.", defaultSize: { width: 640, height: 420 } },
  { id: "stickies", name: "Stickies", type: "app", icon: "StickyNote", appComponent: "StickiesApp", description: "Sticky notes for quick thoughts.", defaultSize: { width: 520, height: 400 } },
  { id: "saved-desks", name: "Saved Desks", type: "app", icon: "PanelsTopLeft", appComponent: "SavedDesksApp", description: "Reopen a window layout or start a meeting or kitchen desk.", defaultSize: { width: 475, height: 510 } },
  { id: "settings", name: "Settings", type: "app", icon: "Settings", appComponent: "SettingsApp", description: "Appearance, sound, and typography settings.", defaultSize: { width: 420, height: 540 } },
  { id: "browser", name: "Browser", type: "app", icon: "Globe", appComponent: "BrowserApp", description: "In-OS web browser.", defaultSize: { width: 800, height: 600 } },
  { id: "start-here", name: "Start Here", type: "app", icon: "Sparkles", appComponent: "StartHereApp", description: "Welcome! Start here to explore.", defaultSize: { width: 420, height: 400 }, children: [
    { id: "readme", name: "README", type: "document", icon: "FileText", contentPath: "readme.md", description: "Welcome to matthewrmckenzie.com.", defaultSize: { width: 560, height: 480 } },
    { id: "linkedin", name: "LinkedIn", type: "link", icon: "Linkedin", href: "https://www.linkedin.com/in/mrmckenzie/", description: "Connect on LinkedIn." },
    { id: "github", name: "GitHub", type: "link", icon: "Github", href: "https://github.com/atthewm", description: "View code on GitHub." },
  ]},
  { id: "github-projects", name: "GitHub", type: "app", icon: "Github", appComponent: "GitHubApp", description: "Public repositories and open source code.", defaultSize: { width: 520, height: 580 } },
  { id: "whats-new", name: "What's New", type: "app", icon: "Sparkles", appComponent: "WhatsNewApp", description: "Changelog and release history for McKenzie OS.", defaultSize: { width: 460, height: 560 }, children: [
    { id: "startup-archive", name: "Startup Disk Archive", type: "app", icon: "HardDrive", appComponent: "StartupArchiveApp", description: "Mount a disk to explore an earlier version of the site.", defaultSize: { width: 680, height: 630 } },
  ]},
  { id: "linktree", name: "Links", type: "app", icon: "Link", appComponent: "LinktreeApp", description: "All links in one place.", defaultSize: { width: 420, height: 620 } },
  { id: "url-shortener", name: "URL Shortener", type: "app", icon: "Link2", appComponent: "UrlShortenerApp", description: "Create and manage short links at mckm.at.", defaultSize: { width: 440, height: 520 } },
  { id: "schedule", name: "Schedule", type: "app", icon: "Calendar", appComponent: "ScheduleApp", description: "Book a meeting.", defaultSize: { width: 800, height: 600 } },
  // Hidden items - revealed by easter eggs
  { id: "secrets", name: "Secrets", type: "folder", icon: "Lock", hidden: true, description: "You found the hidden folder.", children: [
    { id: "secrets-readme", name: "README", excludeFromSpotlight: true, type: "document", icon: "FileText", contentPath: "secrets-readme.md", description: "Secrets of McKenzie OS.", defaultSize: { width: 480, height: 400 } },
  ]},
];

export function flattenFS(items: FSItem[] = fileSystem): FSItem[] {
  const result: FSItem[] = [];
  for (const item of items) {
    result.push(item);
    if (item.children) result.push(...flattenFS(item.children));
  }
  return result;
}

export function findFSItem(id: string, items: FSItem[] = fileSystem): FSItem | undefined {
  for (const item of items) {
    if (item.id === id) return item;
    if (item.children) {
      const found = findFSItem(id, item.children);
      if (found) return found;
    }
  }
  return undefined;
}

export function getStaticRouteItems(): FSItem[] {
  return flattenFS().filter((item) => item.staticRoute);
}

/** Whether an item may be listed for this viewer. Owner-only items are private. */
export function isListed(item: FSItem, isOwner: boolean): boolean {
  return !item.ownerOnly || isOwner;
}

/** The tree without owner-only items, for surfaces that never list them. */
export function publicTree(items: FSItem[] = fileSystem): FSItem[] {
  return items
    .filter((item) => !item.ownerOnly)
    .map((item) => (item.children ? { ...item, children: publicTree(item.children) } : item));
}

export function getRootItems(showHidden = false, isOwner = false): FSItem[] {
  return fileSystem.filter((item) => (showHidden || !item.hidden) && isListed(item, isOwner));
}

// ---------------------------------------------------------------------------
// Dock items - defines what appears in the bottom dock and in what order.
// Each entry is an fsItem id. A "|" string represents a visual separator.
// Owner-only entries ("life") are dropped by the Dock for everyone else, and
// owner-only items inside a folder ("nutrition" in Health) are left off that
// folder's board (src/lib/boardLayout.ts).
// ---------------------------------------------------------------------------

export const dockItemIds: (string | "|")[] = [
  "card",
  "start-here",
  "about",
  "work",
  "|",
  "life",
  "health",
  "hobbies",
  "recipes",
  "top-foods",
  "media",
  "|",
  "photos",
  "music",
  "videos",
  "|",
  "contact",
  "guestbook",
  "ichat",
  "|",
  "linktree",
  "terminal",
  "stickies",
  "time-machine",
  "settings",
  "|",
  "trash",
];
