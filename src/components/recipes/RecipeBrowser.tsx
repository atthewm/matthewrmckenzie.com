"use client";

import { useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { ChevronRight, ChevronsUpDown, CircleX, LayoutGrid, List, Search } from "lucide-react";
import { PantherIcon } from "@/components/desktop/PantherIcons";
import type { FSItem } from "@/data/fs";
import { useDesktop, type WindowState } from "@/hooks/useDesktopStore";
import { packItem } from "@/lib/boardExport";
import type { BoardGroup } from "@/lib/boardLayout";
import RecipeArt from "./RecipeArt";
import { recipeMime } from "./ingredientNotes";
import { searchRecipes } from "./recipeSearch";
import "./RecipeBrowser.css";

interface Props {
  groups: BoardGroup[];
  toolbar: ReactNode;
  children: ReactNode;
  mobile: boolean;
  open: (item: FSItem) => void;
  contentMap: Record<string, string>;
}

// The phone replaces the whole folder with the reader. Keep its place only
// while that particular Recipes window is in the navigation stack.
interface Place {
  board: boolean;
  query: string;
  category: string;
  scrollTop: number;
}
const places = new WeakMap<WindowState, Place>();

export default function RecipeBrowser({ groups, toolbar, children, mobile, open, contentMap }: Props) {
  const { state } = useDesktop();
  const folder = mobile ? state.windows.find(w => w.fsItemId === "recipes") : undefined;
  const [initial] = useState(() => folder && places.get(folder));
  const [board, setBoard] = useState(initial?.board ?? false);
  const [visitedBoard, setVisitedBoard] = useState(board);
  const [query, setQuery] = useState(initial?.query ?? "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [message, setMessage] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const scroll = useRef(initial?.scrollTop ?? 0);
  const results = useMemo(() => searchRecipes(groups, category, query), [groups, category, query]);
  const categories = useMemo(() => [
    { id: "", label: "All items", items: groups.flatMap(group => group.items) }, ...groups,
  ], [groups]);

  useLayoutEffect(() => {
    const pane = list.current;
    if (pane) pane.scrollTop = scroll.current;
    return () => {
      if (pane) scroll.current = pane.scrollTop;
      if (folder) places.set(folder, { board, category, query, scrollTop: scroll.current });
    };
  }, [board, category, query, folder]);

  function filter(text: string, group = category) {
    if (list.current) list.current.scrollTop = 0;
    setQuery(text);
    setCategory(group);
    setMessage("");
  }

  function searchKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape" && query) {
      event.preventDefault();
      event.stopPropagation();
      filter("");
    } else if (event.key === "ArrowDown" || event.key === "Enter") {
      event.preventDefault();
      if (event.key === "Enter" && results[0]) open(results[0].item);
      else list.current?.querySelector("button")?.focus();
    }
  }

  async function rowKey(event: KeyboardEvent<HTMLButtonElement>, item: FSItem) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const row = event.currentTarget;
    if (event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      const prev = row.previousElementSibling;
      const target = event.key === "ArrowUp" ? prev ?? search.current : row.nextElementSibling;
      if (target instanceof HTMLElement) target.focus();
    } else if (item.appComponent === "RecipeViewer" && event.key.toLowerCase() === "d" && !event.repeat) {
      event.preventDefault();
      const result = await packItem(item, contentMap);
      setMessage(result.ok ? `Packed ${result.filename}` : result.reason);
    }
  }

  const recipeCount = results.filter(r => r.recipe).length;
  const tools = results.length - recipeCount;
  const count = [
    (!tools || recipeCount > 0) && `${recipeCount} recipe${recipeCount === 1 ? "" : "s"}`,
    tools > 0 && `${tools} kitchen tool${tools === 1 ? "" : "s"}`,
  ].filter(Boolean).join(" · ");

  return (
    <div className="board recipe-browser" data-surface="recipes">
      <div className="recipe-toolbar">
        {toolbar}
        <div className="recipe-controls">
          <div role="group" aria-label="Recipe view" className="recipe-views">
            <button type="button" aria-label="List view" title="List view" aria-pressed={!board} onClick={() => setBoard(false)}>
              <List size={18} strokeWidth={2.3} />
            </button>
            <button type="button" aria-label="Board view" title="Board view" aria-pressed={board} onClick={() => { setVisitedBoard(true); setBoard(true); }}>
              <LayoutGrid size={17} strokeWidth={2.2} />
            </button>
          </div>
          {board ? (
            <span className="recipe-board-help">Drag a card to the Backpack to download it.</span>
          ) : (
            <div className="recipe-search">
              <Search size={16} aria-hidden />
              <input ref={search} type="search" enterKeyHint="go" aria-label="Search recipes" placeholder="Search recipes"
                value={query} onChange={e => filter(e.target.value)} onKeyDown={searchKey} />
              {query && (
                <button type="button" aria-label="Clear search" onClick={() => { filter(""); search.current?.focus(); }}>
                  <CircleX size={17} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="recipe-workspace">
        {/* Keep the canvas sized after first use so ResizeObserver does not
            reset the camera when the list is brought to the front. */}
        {visitedBoard && <div className="recipe-canvas" inert={!board}>{children}</div>}
        {!board && (
          <>
            <div className="recipe-panes">
              <nav className="recipe-sidebar" aria-label="Recipe categories">
                <h2>Library</h2>
                {categories.map(({ id, label, items }) => (
                  <button type="button" key={id} aria-pressed={category === id} onClick={() => filter(query, id)}>
                    {!id || id === "kitchen-tools" ? (
                      <PantherIcon itemId={id ? "kitchen-timer" : "recipes"} size={23} alt="" />
                    ) : <span className="recipe-category-art"><RecipeArt slug={items[0].id} /></span>}
                    {label}
                    <span>{items.length}</span>
                  </button>
                ))}
              </nav>
              <div className="recipe-catalog">
                <div className="recipe-filter">
                  <label>
                    <select aria-label="Recipe category" value={category} onChange={e => filter(query, e.target.value)}>
                      {categories.map(({ id, label }) => <option key={id} value={id}>{label}</option>)}
                    </select>
                    <ChevronsUpDown size={14} aria-hidden />
                  </label>
                  <span>{message || count}</span>
                </div>
                <div className="recipe-columns" aria-hidden>
                  <span>Name</span><span>Category</span><span>Yield</span><span>Total time</span>
                </div>
                <div className="recipe-results" ref={list} role="group" aria-label="Recipes and kitchen tools">
                  {results.map(({ item, label, recipe }) => (
                    <button type="button" key={item.id} data-card-id={item.id}
                      draggable={!!recipe && !mobile}
                      onDragStart={event => {
                        if (!recipe) return;
                        event.dataTransfer.setData(recipeMime, item.id);
                        event.dataTransfer.effectAllowed = "copy";
                      }}
                      aria-keyshortcuts={recipe ? "D" : undefined} onClick={() => open(item)} onKeyDown={e => rowKey(e, item)}>
                      <span className="recipe-name">
                        <span className="recipe-art">
                          {recipe ? <RecipeArt slug={item.id} /> : <PantherIcon itemId={item.id} size={42} alt="" />}
                        </span>
                        <span><strong>{item.name}</strong><span className="recipe-detail">{item.description}</span></span>
                      </span>
                      <span>{label}</span><span>{recipe?.yield}</span><span>{recipe?.totalTime}</span>
                      <ChevronRight size={17} aria-hidden />
                    </button>
                  ))}
                  {!results.length && (
                    <div className="recipe-empty">
                      <strong>No matches</strong>
                      <button type="button" onClick={() => { filter("", ""); search.current?.focus(); }}>Show all recipes</button>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div role="status" className="recipe-status">{message || count}</div>
          </>
        )}
      </div>
    </div>
  );
}
