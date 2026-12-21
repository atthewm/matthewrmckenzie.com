"use client";

import { useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { Search, X } from "lucide-react";
import AnswerLine from "../desktop/AnswerLine";
import { spotlightAnswer } from "../desktop/spotlightAnswer";
import { searchTitles } from "./publicTitles";

export default function PhoneSearch() {
  const opener = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState<string | null>(null);
  const open = query !== null;
  const answer = spotlightAnswer(query ?? "");
  const results = searchTitles(query ?? "");

  function dismiss() {
    dialog.current?.close();
    setQuery(null);
  }

  useLayoutEffect(() => {
    if (!open) return;
    // A software keyboard can shrink the visual viewport without changing dvh.
    const viewport = window.visualViewport;
    const panel = dialog.current!;
    function fit() {
      if (!viewport) return;
      panel.style.setProperty("--visible-height", viewport.height + "px");
      panel.style.setProperty("--visible-top", viewport.offsetTop + "px");
    }
    fit();
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    window.addEventListener("pagehide", dismiss);
    return () => {
      viewport?.removeEventListener("resize", fit);
      viewport?.removeEventListener("scroll", fit);
      window.removeEventListener("pagehide", dismiss);
    };
  }, [open]);

  function onKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (!results.length || !list.current) return;
    if (event.nativeEvent.isComposing || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (event.key === "Enter" && event.target === input.current) {
      event.preventDefault();
      list.current.querySelector("a")?.click();
      return;
    }
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    const links = Array.from(list.current.querySelectorAll("a"));
    const index = links.findIndex(link => link === event.target);
    if (event.target !== input.current && index < 0) return;
    event.preventDefault();
    const next = index + (event.key === "ArrowDown" ? 1 : -1);
    (next < 0 ? input.current : links[next])?.focus();
  }

  return (
    <>
      <button
        ref={opener}
        className="phone-search-button"
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          dialog.current?.showModal();
          input.current?.focus();
          setQuery("");
        }}
      >
        <span><Search size={15} strokeWidth={2.5} aria-hidden="true" />Search</span>
      </button>
      <dialog
        ref={dialog}
        className="phone-search"
        aria-labelledby="phone-search-title"
        onKeyDown={onKeyDown}
        onClose={() => {
          setQuery(null);
          opener.current?.focus({ preventScroll: true });
        }}
      >
        <div className="phone-search-bar">
          <h2 id="phone-search-title">Search Writing and Recipes</h2>
          <div className="phone-search-field">
            <Search size={18} aria-hidden="true" />
            <input
              ref={input}
              role="searchbox"
              inputMode="search"
              enterKeyHint="search"
              aria-label="Search by title"
              placeholder="Search by title"
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={query ?? ""}
              onChange={event => {
                setQuery(event.target.value);
                list.current!.scrollTop = 0;
              }}
            />
            {query && (
              <button type="button" aria-label="Clear search" onClick={() => {
                setQuery("");
                input.current?.focus();
              }}>
                <X size={20} aria-hidden="true" />
              </button>
            )}
          </div>
          <button type="button" onClick={dismiss}>Close</button>
        </div>
        <p role="status" aria-atomic="true">
          {answer && <AnswerLine answer={answer} />}
          {!query?.trim() ? "Try “brownies”, “5 km to mi” or “8:30 to 10:15”."
            : results.length ? `${results.length} ${results.length === 1 ? "result" : "results"}`
            : !answer && "No matching titles."}
        </p>
        <ul ref={list}>
          {results.map(({ href, title, kind }) => (
            <li key={href}>
              <a href={href} onClick={dismiss}>
                <span>{title}</span>
                <small>{kind}</small>
              </a>
            </li>
          ))}
        </ul>
      </dialog>
    </>
  );
}
