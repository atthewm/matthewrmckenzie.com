// ============================================================================
// PINNED CARDS
// ============================================================================
// Three apps shown above the repository list, in the order Matthew gave.
//
// The rule for links: a card is a link only when it carries a public address
// that someone has opened while signed out, with the day they checked. With no
// such record the card is plain text. When in doubt, leave the link out.
//
// None of the three has a checked public address today, so none has a link:
//   DJ Sets Offline  the repository is private
//   Shelf Reader     still being built, nothing public is confirmed
//   Movie Shelf      private. Say nothing about how it is reached or used.
// ============================================================================

export type PinnedStatus = "private_repo" | "in_progress" | "private";

export interface VerifiedLink {
  href: string;
  /** Shown beside the name, for example the host. */
  label: string;
  /** The day someone opened the address signed out and saw the page. YYYY-MM-DD. */
  verifiedOn: string;
}

export interface PinnedCard {
  id: string;
  name: string;
  status: PinnedStatus;
  summary: string;
  question?: string;
  /** Leave out unless the address is public and checked. */
  link?: VerifiedLink;
}

export const STATUS_LABELS: Record<PinnedStatus, string> = {
  private_repo: "Private repo",
  in_progress: "In progress",
  private: "Private",
};

export const pinnedCards: PinnedCard[] = [
  {
    id: "dj-sets-offline",
    name: "DJ Sets Offline",
    status: "private_repo",
    summary: "I listen to DJ sets offline on my Apple Watch.",
    question: "How do I keep a set going when I lose reception?",
  },
  {
    id: "shelf-reader",
    name: "Shelf Reader",
    status: "in_progress",
    summary: "A reader I’m still working on.",
    question: "Can I get back to my page quickly enough to read for a few minutes?",
  },
  {
    id: "movie-shelf",
    name: "Movie Shelf",
    status: "private",
    summary: "My personal movie shelf.",
    question: "What was the name of that movie someone recommended last week?",
  },
];

const CHECK_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** The card's link, only when it is a checked, plain https address. Otherwise null. */
export function publicLink(card: PinnedCard): VerifiedLink | null {
  const link = card.link;
  if (!link || typeof link.verifiedOn !== "string" || !CHECK_DATE.test(link.verifiedOn)) return null;
  try {
    const url = new URL(link.href);
    return url.protocol === "https:" && !url.username && !url.password ? link : null;
  } catch {
    return null;
  }
}
