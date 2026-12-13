"use client";

import React, { useEffect, useLayoutEffect, useRef } from "react";

export interface ContextMenuItem {
  label: string;
  action?: () => void;
  separator?: boolean;
  disabled?: boolean;
  shortcut?: string;
}

interface ContextMenuProps {
  items: ContextMenuItem[];
  x: number;
  y: number;
  onClose: () => void;
}

export default function ContextMenu({ items, x, y, onClose }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    const menu = menuRef.current!;
    previousFocus.current = document.activeElement as HTMLElement | null;

    // Allow the shortcut column, text zoom and the bottom edge to determine the fit.
    function position() {
      const { width, height } = menu.getBoundingClientRect();
      menu.style.left = Math.max(4, Math.min(x, window.innerWidth - width - 4)) + "px";
      menu.style.top = Math.max(4, Math.min(y, window.innerHeight - height - 4)) + "px";
    }
    position();
    menu.querySelector<HTMLButtonElement>("button:enabled")?.focus({ preventScroll: true });
    window.addEventListener("resize", position);
    return () => window.removeEventListener("resize", position);
  }, [x, y]);

  useEffect(() => {
    function outside(e: PointerEvent) {
      if (!menuRef.current?.contains(e.target as Node)) onClose();
    }
    document.addEventListener("pointerdown", outside, true);
    return () => document.removeEventListener("pointerdown", outside, true);
  }, [onClose]);

  function handleKey(e: React.KeyboardEvent<HTMLDivElement>) {
    // Escape belongs to this menu, never to the application window underneath.
    if (e.key === "Escape" || e.key === "Tab") {
      if (e.key === "Escape") e.preventDefault();
      e.stopPropagation();
      onClose();
      previousFocus.current?.focus({ preventScroll: true });
      return;
    }
    const choices = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>("button:enabled"));
    if (!choices.length) return;
    const current = choices.indexOf(document.activeElement as HTMLButtonElement);
    let next: number;
    switch (e.key) {
      case "ArrowDown": next = (current + 1) % choices.length; break;
      case "ArrowUp": next = (current + choices.length - 1) % choices.length; break;
      case "Home": next = 0; break;
      case "End": next = choices.length - 1; break;
      default: return;
    }
    e.preventDefault();
    e.stopPropagation();
    choices[next].focus();
  }

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label="Desktop actions"
      className="desktop-context-menu fixed z-contextmenu"
      onKeyDown={handleKey}
      onContextMenu={(e) => e.preventDefault()}
    >
      {items.map((item, i) =>
        item.separator ? (
          <div key={i} role="separator" />
        ) : (
          <button
            key={item.label}
            type="button"
            role="menuitem"
            tabIndex={-1}
            disabled={item.disabled}
            onClick={() => { item.action?.(); onClose(); }}
            onPointerMove={(e) => {
              if (e.pointerType === "mouse" && document.activeElement !== e.currentTarget) {
                e.currentTarget.focus({ preventScroll: true });
              }
            }}
          >
            <span>{item.label}</span>
            {item.shortcut && <span className="desktop-context-key">{item.shortcut}</span>}
          </button>
        )
      )}
    </div>
  );
}
