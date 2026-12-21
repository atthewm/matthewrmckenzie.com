import Link from "next/link";
import { Calendar, Contact, Mail } from "lucide-react";
import { profile } from "@/config/profile";
import type { FSItem } from "@/data/fs";
import { PantherIcon } from "@/components/desktop/PantherIcons";
import { Shelf } from "@/components/reading/Reading";
import PhoneSearch from "./PhoneSearch";

// ============================================================================
// PHONE HOME: one markup for the first paint and the phone launcher
// ============================================================================
// HomeIntro keeps this tree in place as the launcher becomes interactive.
// Without onOpen (the server paint) a tile is a
// plain link where the item has a page, and a still tile where it does not.
// On wide screens the same HTML is laid out as the reading intro
// (src/styles/phone-home.css): name, role, bio and section links. That is
// also what a crawler or a reader without JavaScript gets.
// ============================================================================

const sections = [
  ["/about", "About"],
  ["/work", "Work"],
  ["/writing", "Writing"],
  ["/recipes", "Recipes"],
  ["/real-estate", "Real estate"],
  ["/travel", "Austin and travel"],
  ["/now", "Now"],
  ["/contact", "Contact"],
  ["/card", "Business card"],
] as const;

const ICON_SIZE = 50;

interface PhoneHomeProps {
  items: FSItem[];
  /** Opens an app in the phone view. Absent in the server's first paint. */
  onOpen?: (item: FSItem) => void;
  /** The server paint. Its icons load lazily, so a wide screen that hides the grid skips them. */
  firstPaint?: boolean;
}

function pageFor(item: FSItem): string | undefined {
  return item.staticRoute || (item.type === "link" ? item.href : undefined) || (item.id === "now" ? "/now" : undefined);
}

export default function PhoneHome({ items, onOpen, firstPaint = false }: PhoneHomeProps) {
  return (
    <div className="phone-home-inner">
      <div className="phone-identity">
        <span className="os-portrait" aria-hidden="true" />
        <p className="phone-home-eyebrow">
          {profile.company} &middot; {profile.primaryCity}
        </p>
        <h1 className="phone-home-name">{profile.fullName}</h1>
        <p className="phone-home-role">
          {profile.title} at {profile.company}. Private wealth, family offices, and RIAs.
        </p>

        <div className="phone-home-actions">
          <Link href="/card" prefetch={false}><Contact size={16} aria-hidden="true" />Save contact</Link>
          <Link href="/contact" prefetch={false}><Mail size={16} aria-hidden="true" />Email</Link>
          <a href={profile.scheduleUrl} target="_blank" rel="noopener noreferrer"><Calendar size={16} aria-hidden="true" />Schedule</a>
        </div>
      </div>
      <div className="phone-home-oshead">
        <p>McKenzie OS</p>
        <Link href="/about" prefetch={false}>Reading view</Link>
        {onOpen && <PhoneSearch />}
      </div>
      <div className="phone-home-apps">
        {items.map((item) => {
          const tile = (
            <>
              <span aria-hidden="true" className="phone-home-icon">
                {/* The shared picture: lossless WebP first, PNG as the fallback. */}
                <PantherIcon itemId={item.id} size={ICON_SIZE} alt="" loading={firstPaint ? "lazy" : undefined} />
              </span>
              <span className="phone-home-label">{item.name}</span>
            </>
          );
          if (onOpen) {
            return (
              <button key={item.id} data-phone-item={item.id} type="button" onClick={() => onOpen(item)} className="phone-home-app" aria-label={`Open ${item.name}`}>
                {tile}
              </button>
            );
          }
          const href = pageFor(item);
          return href ? (
            <a key={item.id} href={href} className="phone-home-app">{tile}</a>
          ) : (
            <span key={item.id} className="phone-home-app">{tile}</span>
          );
        })}
      </div>

      <p className="phone-home-bio">{profile.bio}</p>
      {onOpen && <Shelf phone />}
      <nav aria-label="Site sections" className="phone-home-sections">
        {sections.map(([href, label]) => (
          <Link key={href} href={href} prefetch={false}>{label}</Link>
        ))}
      </nav>
    </div>
  );
}
