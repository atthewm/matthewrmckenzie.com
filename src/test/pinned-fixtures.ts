import type { PinnedCard, VerifiedLink } from "@/components/apps/github/pinned";

// Invented cards for tests. None of these is a real app or a real address.

/** A card whose public address someone has checked. It may render as a link. */
export const verifiedCard: PinnedCard = {
  id: "sample-public",
  name: "Sample Public App",
  status: "in_progress",
  summary: "An invented app with a checked public page.",
  link: { href: "https://example.com/sample-public", label: "example.com", verifiedOn: "2026-12-01" },
};

/** A careless edit: an address with no record that anyone checked it. */
export const unverifiedCard: PinnedCard = {
  id: "sample-unchecked",
  name: "Sample Unchecked App",
  status: "private_repo",
  summary: "An invented app with an address nobody checked.",
  link: { href: "https://example.com/sample-unchecked", label: "example.com" } as VerifiedLink,
};

/** Addresses that must never become a link, even with a check date. */
export const unsafeLinks: VerifiedLink[] = [
  { href: "http://example.com/plain", label: "plain", verifiedOn: "2026-12-01" },
  { href: "javascript:alert(1)", label: "script", verifiedOn: "2026-12-01" },
  { href: "/gate", label: "relative", verifiedOn: "2026-12-01" },
  { href: "https://example.com/ok", label: "bad date", verifiedOn: "yesterday" },
  { href: "https://user:pass@example.com/", label: "credentials", verifiedOn: "2026-12-01" },
];
