"use client";

import React, { useState, useEffect, useLayoutEffect, useCallback, useRef } from "react";
import { IngredientList, useIngredientNotes, removeIngredients, recipeAdded, type Note } from "@/components/recipes/ingredientNotes";
import { Plus, X } from "lucide-react";
import { Z_INDEX } from "@/lib/z-index";
import { MENU_BAR_HEIGHT, DESKTOP_DOCK_CLEARANCE } from "@/hooks/useDesktopStore";

type StickyColor = "yellow" | "pink" | "blue" | "green";
type Point = { x: number; y: number };
type Size = { width: number; height: number };
type Frame = Point & Size;

interface Sticky extends Frame {
  id: string;
  text: string;
  color: StickyColor;
  zIndex: number;
}

const COLORS: StickyColor[] = ["yellow", "pink", "blue", "green"];
const STORAGE_KEY = "mmck-stickies-v2";
const WELCOME = "Welcome to Stickies!\n\nClick the + to add a new note.\nDrag the header to move it.";

function newSticky(point: Point, color: StickyColor = "yellow", text = ""): Sticky {
  return {
    id: Math.random().toString(36).slice(2, 9),
    text, color, x: point.x, y: point.y,
    width: 220, height: 180, zIndex: Z_INDEX.sticky,
  };
}

function loadStickies(): Sticky[] {
  try {
    const notes = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (Array.isArray(notes)) return notes;
  } catch {
    // Private browsing may block storage. Notes still work in memory.
  }
  return [];
}

function viewportSize(): Size {
  return typeof window === "undefined"
    ? { width: 0, height: 0 }
    : { width: window.innerWidth, height: window.innerHeight };
}

// Fit saved notes to the current display without overwriting the original frame.
function fitFrame(frame: Frame, view: Size): Frame {
  const top = MENU_BAR_HEIGHT + 8;
  const bottom = view.height - DESKTOP_DOCK_CLEARANCE - 12;
  const width = Math.min(view.width - 16, Math.max(160, frame.width));
  const height = Math.max(60, Math.min(bottom - top, Math.max(100, frame.height)));
  return {
    x: Math.max(8, Math.min(frame.x, view.width - width - 8)),
    y: Math.max(top, Math.min(frame.y, bottom - height)),
    width, height,
  };
}

function bringForward(notes: Sticky[], id: string) {
  const highest = Math.max(Z_INDEX.sticky, ...notes.map(note => note.zIndex));
  if (notes.find(note => note.id === id)?.zIndex === highest) return notes;
  return notes.map(note => note.id === id ? { ...note, zIndex: highest + 1 } : note);
}

interface StickyNoteProps {
  sticky: Sticky;
  recipe?: Note;
  viewport: Size;
  onUpdate: (id: string, patch: Partial<Sticky>) => void;
  onDelete: (id: string) => void;
  onFocus: (id: string) => void;
  onCreate: (point: Point, color?: StickyColor) => void;
}

function StickyNote({ sticky, recipe, viewport, onUpdate, onDelete, onFocus, onCreate }: StickyNoteProps) {
  const gesture = useRef<{ point: Point; frame: Frame } | null>(null);
  const frame = fitFrame(sticky, viewport);
  const { id, color } = sticky;

  function handleGrip(resize: boolean) {
    function move(origin: Frame, dx: number, dy: number) {
      const next = resize
        ? { ...origin, width: origin.width + dx, height: origin.height + dy }
        : { ...origin, x: origin.x + dx, y: origin.y + dy };
      onUpdate(id, fitFrame(next, viewport));
    }
    const action = resize ? "Resize note" : "Move note";
    return {
      role: "group",
      tabIndex: 0,
      "aria-label": action,
      "aria-description": "Drag or use the arrow keys.",
      title: action + " with the arrow keys or by dragging",
      onPointerDown(e: React.PointerEvent<HTMLDivElement>) {
        if (e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        gesture.current = { point: { x: e.clientX, y: e.clientY }, frame };
      },
      onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
        if (!gesture.current || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
        const { point, frame: origin } = gesture.current;
        move(origin, e.clientX - point.x, e.clientY - point.y);
      },
      onLostPointerCapture() { gesture.current = null; },
      onKeyDown(e: React.KeyboardEvent<HTMLDivElement>) {
        const dx = e.key === "ArrowLeft" ? -10 : e.key === "ArrowRight" ? 10 : 0;
        const dy = e.key === "ArrowUp" ? -10 : e.key === "ArrowDown" ? 10 : 0;
        if (!dx && !dy) return;
        e.preventDefault();
        e.stopPropagation();
        move(frame, dx, dy);
      },
    };
  }

  return (
    <div
      className="floating-note"
      data-paper={color}
      style={{ left: frame.x, top: frame.y, width: frame.width, height: frame.height, zIndex: sticky.zIndex }}
      onPointerDown={() => onFocus(id)}
      onFocus={() => onFocus(id)}
    >
      <div className="floating-note-strip">
        <button type="button" aria-label="Close note" title="Close note" onClick={() => onDelete(id)}>
          <X size={11} strokeWidth={2.5} aria-hidden />
        </button>
        <button
          type="button"
          aria-label="Change color"
          title="Change color"
          onClick={() => onUpdate(id, { color: COLORS[(COLORS.indexOf(color) + 1) % COLORS.length] })}
        >
          <span className="floating-note-swatch" aria-hidden />
        </button>
        <div className="floating-note-grip" {...handleGrip(false)} />
        <button
          type="button"
          aria-label="New note"
          title="New note"
          onClick={() => onCreate({ x: frame.x + 24, y: frame.y + 28 }, color)}
        >
          <Plus size={15} strokeWidth={2.3} aria-hidden />
        </button>
      </div>
      {recipe ? <IngredientList note={recipe} /> : <textarea
        id={"floating-note-" + id}
        aria-label="Sticky note"
        value={sticky.text}
        onChange={(e) => onUpdate(id, { text: e.target.value })}
        placeholder="Type a note…"
        spellCheck={false}
      />}
      <div className="floating-note-resize" {...handleGrip(true)} />
    </div>
  );
}

interface FloatingStickiesProps {
  visible: boolean;
  createAt?: Point | null;
  onEmpty?: () => void;
}

export default function FloatingStickies({ visible, createAt, onEmpty }: FloatingStickiesProps) {
  const [stickies, setStickies] = useState(loadStickies);
  const recipes = useIngredientNotes();
  const [frames, setFrames] = useState<Record<string, Partial<Sticky>>>({});
  // Editing a checkbox reloads the list. Only adding a recipe should raise it.
  const [front, setFront] = useState("");
  useEffect(() => {
    const raise = (event: Event) => setFront((event as CustomEvent<string>).detail);
    window.addEventListener(recipeAdded, raise);
    return () => window.removeEventListener(recipeAdded, raise);
  }, []);
  const [viewport, setViewport] = useState(viewportSize);
  const persisted = useRef(stickies);
  const previousRequest = useRef<Point | null | undefined>(undefined);
  const wasVisible = useRef(false);
  const focusPending = useRef<string | null>(null);

  const create = useCallback((point: Point, color?: StickyColor, text?: string) => {
    const note = newSticky(point, color, text);
    setFront(note.id);
    if (!text) focusPending.current = note.id;
    const view = viewportSize();
    setStickies(prev => {
      let frame = fitFrame(note, view);
      // Leave the previous title strip reachable on repeated clicks.
      while (prev.some(other => other.x === frame.x && other.y === frame.y)) {
        const next = fitFrame({ ...frame, x: frame.x + 24, y: frame.y + 28 }, view);
        if (next.y === frame.y) break;
        frame = next;
      }
      const zIndex = Math.max(Z_INDEX.sticky, ...prev.map(n => n.zIndex)) + 1;
      return [...prev, { ...note, ...frame, zIndex }];
    });
  }, []);

  useLayoutEffect(() => {
    if (visible && createAt && createAt !== previousRequest.current) {
      create({ x: createAt.x + 8, y: createAt.y + 8 });
    } else if (visible && !wasVisible.current && !stickies.length && !recipes.length) {
      // The Dock introduces Stickies. A context action always starts with blank paper.
      create({ x: 46, y: 244 }, "yellow", WELCOME);
    }
    previousRequest.current = createAt;
    wasVisible.current = visible;
  }, [visible, createAt, create, stickies.length, recipes.length]);

  useLayoutEffect(() => {
    if (!focusPending.current) return;
    document.getElementById("floating-note-" + focusPending.current)?.focus({ preventScroll: true });
    focusPending.current = null;
  }, [stickies]);

  useEffect(() => {
    if (!visible) return;
    const resize = () => setViewport(viewportSize());
    resize();
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, [visible]);

  useEffect(() => {
    if (persisted.current === stickies) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stickies));
      persisted.current = stickies;
    } catch {
      // Keep this session usable when storage is blocked or full.
    }
  }, [stickies]);

  if (!visible) return null;
  const foreground = Math.max(Z_INDEX.sticky + recipes.length, ...stickies.map(n => n.zIndex)) + 1;
  return (
    <div className="absolute inset-0 z-sticky pointer-events-none">
      {recipes.map((note,i) => {
        const index = recipes.length - 1 - i;
        const sticky:Sticky = {
          id:note.slug,text:"",color:"yellow",x:38+(index%8)*25,y:78+(index%8)*26,
          width:300,height:350,...frames[note.slug],
          zIndex: front === note.slug ? foreground : Z_INDEX.sticky + index,
        };
        return <StickyNote key={note.slug} sticky={sticky} recipe={note} viewport={viewport}
          onCreate={create}
          onUpdate={(slug,patch)=>setFrames(prev=>({...prev,[slug]:{...prev[slug],...patch}}))}
          onFocus={setFront}
          onDelete={slug=>{
            removeIngredients(slug);
            if (!stickies.length && recipes.length===1) onEmpty?.();
          }} />;
      })}
      {stickies.map((sticky) => (
        <StickyNote
          key={sticky.id}
          sticky={front === sticky.id ? { ...sticky, zIndex: foreground } : sticky}
          viewport={viewport}
          onCreate={create}
          onUpdate={(id, patch) => setStickies(prev => prev.map(n => n.id === id ? { ...n, ...patch } : n))}
          onDelete={(id) => {
            setStickies(prev => prev.filter(n => n.id !== id));
            if (stickies.length === 1 && !recipes.length) onEmpty?.();
          }}
          onFocus={(id) => {
            setFront(id);
            setStickies(prev => bringForward(prev, id));
          }}
        />
      ))}
    </div>
  );
}

// Export helper to create a new sticky externally.
export function createInitialSticky(): void {
  if (typeof window === "undefined") return;
  try {
    if (!loadStickies().length) {
      const note = newSticky({ x: 100 + Math.random() * 200, y: 80 + Math.random() * 150 });
      localStorage.setItem(STORAGE_KEY, JSON.stringify([note]));
    }
  } catch {
    // Storage is optional.
  }
}
