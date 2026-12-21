"use client";

import React, { useState, useCallback, useEffect, useId, useLayoutEffect, useRef, useMemo } from "react";
import { flattenFS, type FSItem } from "@/data/fs";
import { useDesktop } from "@/hooks/useDesktopStore";
import { useOwnerSession } from "@/hooks/useOwnerSession";
import { PantherIcon } from "./PantherIcons";
import { clampSpotlightIndex, searchSpotlight } from "./spotlightSearch";
import { spotlightAnswer } from "./spotlightAnswer";
import AnswerLine from "./AnswerLine";
import { trackEvent, trackLink } from "@/lib/analytics";

// ============================================================================
// SPOTLIGHT SEARCH (Mac OS X 10.4 style, brought to Panther)
// ============================================================================
// Cmd+Space: opens a floating search bar. Type to filter apps and files.
// Arrow keys + Enter to navigate and open. Esc to close.
// ============================================================================

interface SpotlightProps {
  active: boolean;
  onClose: () => void;
}

// Results use aria-activedescendant. Only the field and Clear are Tab stops.
export function handleSpotlightTab(
  event: KeyboardEvent,
  input: HTMLInputElement,
  clear: HTMLButtonElement | null,
) {
  if (event.key !== "Tab" || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
  event.preventDefault();
  // With at most two stops, forward and backward Tab have the same target.
  const target = event.target === input && clear ? clear : input;
  target.focus({ preventScroll: true });
}

export default function Spotlight({ active, onClose }: SpotlightProps) {
  const { dispatch } = useDesktop();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const clearRef = useRef<HTMLButtonElement>(null);
  const { owner } = useOwnerSession();

  const listId = useId();
  const returnFocus = useRef<HTMLElement | null>(null);
  const items = useMemo(() => flattenFS(), []);
  const results = useMemo(() => searchSpotlight(items, query, owner), [items, query, owner]);
  const answer = spotlightAnswer(query);
  const index = clampSpotlightIndex(selectedIndex, results.length);
  const selected = results[index];
  const activeId = selected ? `${listId}-${selected.id}` : undefined;

  useLayoutEffect(() => {
    if (!active) return;
    const previous = document.activeElement;
    returnFocus.current = previous instanceof HTMLElement && previous !== document.body
      ? previous
      : document.getElementById("spotlight-trigger");
    setQuery("");
    setSelectedIndex(0);
    inputRef.current?.focus();
    return () => {
      if (returnFocus.current?.isConnected) returnFocus.current.focus({ preventScroll: true });
    };
  }, [active]);

  useLayoutEffect(() => {
    if (active && activeId) document.getElementById(activeId)?.scrollIntoView({ block: "nearest" });
  }, [active, activeId]);

  const openItem = useCallback((item: FSItem) => {
    // Preserve the launcher for when the last dialog closes. An already
    // active window needs explicit focus because opening it is a state no-op.
    returnFocus.current?.focus({ preventScroll: true });
    returnFocus.current = null;
    if (item.type === "link" && item.href) {
      trackLink(item.href);
      window.open(item.href, "_blank", "noopener,noreferrer");
    } else {
      trackEvent("app_opened", { app: item.id, source: "spotlight" });
      dispatch({ type: "OPEN_WINDOW", payload: { fsItem: item } });
      const current = document.querySelector<HTMLElement>('.os-window[aria-modal="true"]');
      if (current?.dataset.appId === item.id) current.focus({ preventScroll: true });
    }
    onClose();
  }, [dispatch, onClose]);

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const step = e.key === "ArrowDown" ? 1 : -1;
      setSelectedIndex(clampSpotlightIndex(index + step, results.length));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (selected) openItem(selected);
    }
  }

  // Keep Tab in search and handle Escape before the window underneath.
  useEffect(() => {
    if (!active) return;
    const handler = (e: KeyboardEvent) => {
      if (inputRef.current) handleSpotlightTab(e, inputRef.current, clearRef.current);
      if (e.key !== "Escape" || e.isComposing) return;
      e.preventDefault();
      e.stopPropagation();
      onClose();
    };
    window.addEventListener("keydown", handler, true);
    return () => window.removeEventListener("keydown", handler, true);
  }, [active, onClose]);

  if (!active) return null;

  return (
    <div
      className="fixed inset-0 z-spotlight"
      onClick={onClose}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0"
        style={{
          background: "rgba(0, 0, 0, 0.25)",
          backdropFilter: "blur(4px)",
          WebkitBackdropFilter: "blur(4px)",
        }}
      />

      {/* Search panel */}
      <div
        className="absolute left-1/2 -translate-x-1/2 top-[18%] w-[520px] max-w-[calc(100%-32px)]
                   rounded-xl overflow-hidden shadow-2xl animate-fade-in"
        style={{
          background: "var(--desktop-surface)",
          border: "1px solid var(--desktop-border)",
          boxShadow: "0 16px 48px rgba(0,0,0,0.25), 0 4px 12px rgba(0,0,0,0.15)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input */}
        <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: "1px solid var(--desktop-border)" }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="var(--desktop-text-secondary)" strokeWidth="2" strokeLinecap="round">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSelectedIndex(0); }}
            onKeyDown={handleKeyDown}
            role="combobox"
            aria-label="Spotlight Search"
            aria-autocomplete="list"
            aria-controls={listId}
            aria-expanded={results.length > 0}
            aria-activedescendant={activeId}
            placeholder="Spotlight Search"
            className="flex-1 bg-transparent outline-none text-[15px]"
            style={{ color: "var(--desktop-text)", caretColor: "var(--desktop-accent)" }}
            autoComplete="off"
            spellCheck={false}
          />
          {query && (
            <button
              onClick={() => { setQuery(""); setSelectedIndex(0); inputRef.current?.focus(); }}
              ref={clearRef}
              aria-label="Clear search"
              className="text-2xs px-1.5 rounded hover:bg-black/5"
              style={{ color: "var(--desktop-text-secondary)" }}
            >
              ✕
            </button>
          )}
        </div>

        <div role="status" aria-atomic="true">
          {answer && <div className="border-b border-desktop-border px-4 py-2"><AnswerLine answer={answer} /></div>}
          {!answer && !results.length && (
            <div className="px-4 py-6 text-center text-title" style={{ color: "var(--desktop-text-secondary)" }}>
              No results for &ldquo;{query}&rdquo;
            </div>
          )}
        </div>

        {/* Results */}
        <div
          id={listId}
          role="listbox"
          aria-label="Spotlight results"
          hidden={results.length === 0}
          className="max-h-[320px] overflow-y-auto py-1"
        >
          {results.map((item, i) => {
            const isSelected = i === index;
            return (
              <button
                key={item.id}
                id={`${listId}-${item.id}`}
                role="option"
                aria-selected={isSelected}
                tabIndex={-1}
                onMouseDown={(e) => e.preventDefault()}
                className="w-full flex items-center gap-3 px-4 py-2 text-left transition-colors duration-75"
                style={{
                  background: isSelected ? "#1859b2" : "transparent",
                  color: isSelected ? "white" : "var(--desktop-text)",
                }}
                onClick={() => openItem(item)}
                onMouseEnter={() => setSelectedIndex(i)}
              >
                <PantherIcon itemId={item.id} size={28} alt="" />
                <div className="flex-1 min-w-0">
                  <div className="text-title font-medium truncate">{item.name}</div>
                  {item.description && (
                    <div
                      className="text-2xs truncate"
                      style={{ color: isSelected ? "white" : "var(--desktop-text-secondary)" }}
                    >
                      {item.description}
                    </div>
                  )}
                </div>
                <span
                  className="text-3xs shrink-0 capitalize"
                  style={{ color: isSelected ? "white" : "var(--desktop-text-secondary)" }}
                >
                  {item.type}
                </span>
              </button>
            );
          })}
        </div>

        {/* Footer hint */}
        <div
          className="px-4 py-1.5 text-2xs text-center"
          style={{
            borderTop: "1px solid var(--desktop-border)",
            color: "var(--desktop-text)",
          }}
        >
          {results.length > 0 && "↑↓ Navigate • ↵ Open • "}esc Close
          {!query && " • Try 5 km to mi or 8:30 to 10:15"}
        </div>
      </div>
    </div>
  );
}
