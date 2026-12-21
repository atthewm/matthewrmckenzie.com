import React from "react";
import { publicLink, STATUS_LABELS, type PinnedCard, type PinnedStatus } from "./pinned";

// ============================================================================
// PINNED CARDS
// ============================================================================
// A numbered list, because the order is Matthew's. A card is plain text unless
// publicLink() returns a checked public address for it (see ./pinned).
// ============================================================================

// Full class names, so Tailwind can see them.
const CHIP: Record<PinnedStatus, string> = {
  private_repo: "border-desktop-border text-desktop-text-secondary",
  private: "border-desktop-border text-desktop-text-secondary",
  in_progress: "border-desktop-accent text-desktop-accent",
};

const LINK =
  "rounded-sm text-desktop-accent underline-offset-2 hover:underline focus-visible:outline " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-desktop-accent";

function CardName({ card }: { card: PinnedCard }) {
  const link = publicLink(card);
  if (!link) return <>{card.name}</>;
  return (
    <>
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={LINK}>{card.name}</a>
      <span className="ml-1.5 text-[10px] font-normal text-desktop-text-secondary">{link.label}</span>
    </>
  );
}

export default function PinnedCards({ cards }: { cards: PinnedCard[] }) {
  if (cards.length === 0) return null;
  return (
    <section aria-labelledby="pinned-heading" className="mb-4">
      <div className="mb-1.5 flex items-center gap-2">
        <h2 id="pinned-heading" className="text-[12px] font-semibold uppercase tracking-wider text-desktop-text-secondary">
          Personal apps
        </h2>
        <div className="h-px flex-1 bg-desktop-border" />
        {!cards.some(publicLink) && (
          <span className="text-[12px] text-desktop-text-secondary">No public links</span>
        )}
      </div>
      <ol role="list" className="divide-y divide-desktop-border rounded-lg border border-desktop-border">
        {cards.map((card, index) => (
          <li key={card.id} className="flex gap-3 px-3 py-2.5">
            <span aria-hidden="true" className="w-3 shrink-0 pt-px font-mono text-[11px] tabular-nums text-desktop-text-secondary">
              {index + 1}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <h3 className="text-[14px] font-semibold text-desktop-text"><CardName card={card} /></h3>
                <span className={`ml-auto shrink-0 rounded-full border px-2 py-px text-[11px] font-medium ${CHIP[card.status]}`}>
                  {STATUS_LABELS[card.status]}
                </span>
              </div>
              <p className="mt-0.5 max-w-[60ch] text-[13px] leading-snug text-desktop-text-secondary">{card.summary}</p>
              {card.question && (
                <details className="mt-0.5 text-[13px]">
                  <summary
                    aria-label={`Get Info for ${card.name}`}
                    className="w-fit cursor-pointer list-inside rounded-sm px-1 font-semibold leading-[44px]
                               text-[color:var(--directory-focus)] focus-visible:outline focus-visible:outline-2
                               [@media(pointer:fine)]:leading-7"
                  >
                    Get Info
                  </summary>
                  <p className="max-w-[52ch] rounded-md bg-[var(--directory-stripe)] px-3 py-2 leading-relaxed text-desktop-text">
                    {card.question}
                  </p>
                </details>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
