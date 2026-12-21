"use client";

import React, { useState, useEffect, useCallback } from "react";
import { IngredientList, useIngredientNotes, removeIngredients } from "@/components/recipes/ingredientNotes";
import { Plus, X } from "lucide-react";

// ============================================================================
// STICKIES APP (Mac OS X 10.3 Panther Style)
// ============================================================================
// Editable sticky notes in a grid. Colors: yellow, pink, blue, green.
// Persisted to localStorage.
// ============================================================================

type StickyColor = "yellow" | "pink" | "blue" | "green";

interface Sticky {
  id: string;
  text: string;
  color: StickyColor;
}

const COLOR_MAP: Record<StickyColor, { bg: string; border: string; dark: string }> = {
  yellow: { bg: "#FFF9C4", border: "#F9A825", dark: "#5D4E00" },
  pink:   { bg: "#FCE4EC", border: "#EC407A", dark: "#4A0E22" },
  blue:   { bg: "#E3F2FD", border: "#42A5F5", dark: "#0D2137" },
  green:  { bg: "#E8F5E9", border: "#66BB6A", dark: "#1B3A1D" },
};

const COLORS: StickyColor[] = ["yellow", "pink", "blue", "green"];
const STORAGE_KEY = "mmck-stickies";

function generateId() {
  return Math.random().toString(36).slice(2, 9);
}

function loadStickies(): Sticky[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return [
    { id: generateId(), text: "Welcome to Stickies!\n\nClick the + button to add a new note.", color: "yellow" },
  ];
}

export default function StickiesApp() {
  const [stickies, setStickies] = useState<Sticky[]>([]);
  const recipes = useIngredientNotes();
  const [loaded, setLoaded] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    setStickies(loadStickies());
    setLoaded(true);
  }, []);

  // Save to localStorage on every change
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stickies)); } catch { /* session only */ }
  }, [stickies, loaded]);

  const addSticky = useCallback((color: StickyColor = "yellow") => {
    setStickies((prev) => [
      ...prev,
      { id: generateId(), text: "", color },
    ]);
  }, []);

  const deleteSticky = useCallback((id: string) => {
    setStickies((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const updateText = useCallback((id: string, text: string) => {
    setStickies((prev) => prev.map((s) => (s.id === id ? { ...s, text } : s)));
  }, []);

  const updateColor = useCallback((id: string, color: StickyColor) => {
    setStickies((prev) => prev.map((s) => (s.id === id ? { ...s, color } : s)));
  }, []);

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div
        className="shrink-0 min-h-12 flex items-center justify-between px-3 border-b text-[10px]"
        style={{
          borderColor: "var(--desktop-border)",
          background: "var(--desktop-surface-raised)",
        }}
      >
        <span className="text-desktop-text-secondary font-medium uppercase tracking-wider">
          Stickies
        </span>
        <div className="flex items-center gap-1">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => addSticky(c)}
              className="w-11 h-11 rounded-full border-[12px] border-transparent bg-clip-padding hover:scale-110 transition-transform"
              style={{ backgroundColor: COLOR_MAP[c].border }}
              title={`New ${c} note`}
            />
          ))}
          <button
            onClick={() => addSticky("yellow")}
            className="grid h-11 w-11 place-items-center rounded hover:bg-desktop-border/50 transition-colors text-desktop-text-secondary"
            title="New note"
          >
            <Plus size={18} />
          </button>
        </div>
      </div>

      {/* Notes grid */}
      <div className="flex-1 overflow-auto p-3">
        {recipes.map(note=><div key={note.slug} className="mb-4 rounded border border-amber-300 bg-yellow-100">
          <button type="button" className="block ml-auto text-sm underline min-h-11 px-3 text-yellow-950" onClick={()=>removeIngredients(note.slug)}>Remove checklist</button>
          <IngredientList note={note} />
        </div>)}
        {stickies.length === 0 && recipes.length === 0 ? (
          <div className="flex items-center justify-center h-full text-[11px] text-desktop-text-secondary">
            No notes yet. Click + to create one.
          </div>
        ) : (
          <div
            className="grid gap-3"
            style={{ gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))" }}
          >
            {stickies.map((sticky) => {
              const colors = COLOR_MAP[sticky.color];
              return (
                <div
                  key={sticky.id}
                  className="relative flex flex-col rounded-lg shadow-sm"
                  style={{
                    background: colors.bg,
                    border: `1px solid ${colors.border}`,
                    minHeight: "120px",
                  }}
                >
                  {/* Note header */}
                  <div className="flex items-center justify-between px-2 pt-1.5">
                    {/* Color picker */}
                    <div className="flex gap-1">
                      {COLORS.map((c) => (
                        <button
                          key={c}
                          onClick={() => updateColor(sticky.id, c)}
                          aria-label={`Make note ${c}`}
                          aria-pressed={sticky.color === c}
                          className={`w-8 h-8 rounded-full border-[7px] border-transparent bg-clip-padding transition-transform ${
                            sticky.color === c ? "ring-1" : ""
                          }`}
                          style={{
                            backgroundColor: COLOR_MAP[c].border,
                            // ring color handled via Tailwind class
                            "--tw-ring-color": COLOR_MAP[c].dark,
                          } as React.CSSProperties}
                        />
                      ))}
                    </div>
                    <button
                      onClick={() => deleteSticky(sticky.id)}
                      aria-label="Delete note"
                      className="grid h-9 w-9 place-items-center rounded hover:bg-black/10 transition-colors"
                      style={{ color: colors.dark }}
                    >
                      <X size={16} />
                    </button>
                  </div>

                  {/* Editable text */}
                  <textarea
                    aria-label="Sticky note"
                    value={sticky.text}
                    onChange={(e) => updateText(sticky.id, e.target.value)}
                    placeholder="Type a note..."
                    className="w-full flex-1 min-h-[80px] p-2 pt-1 text-[12px] leading-relaxed
                               bg-transparent border-none outline-none resize-none"
                    style={{ color: colors.dark }}
                    spellCheck={false}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer */}
      <div
        className="shrink-0 h-[22px] flex items-center justify-center border-t text-[10px] text-desktop-text-secondary"
        style={{
          borderColor: "var(--desktop-border)",
          background: "var(--desktop-surface-raised)",
        }}
      >
        {stickies.length+recipes.length} note{stickies.length+recipes.length !== 1 ? "s" : ""}
      </div>
    </div>
  );
}
