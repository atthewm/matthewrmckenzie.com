"use client";

import React, { useCallback, useState, useRef } from "react";
import { profile } from "@/config/profile";
import type { FSItem } from "@/data/fs";
import { useDesktop } from "@/hooks/useDesktopStore";
import { useSettings } from "@/hooks/useSettingsStore";
import { PantherIcon } from "./PantherIcons";
import { trackLink } from "@/lib/analytics";
import { Z_INDEX } from "@/lib/z-index";

// ============================================================================
// DESKTOP ICON (Mac OS X 10.3 Panther) - Draggable
// ============================================================================
// Authentic Panther PNG icons. Double-click to open. Click to select.
// Drag to reposition on the desktop. Position saved via onDrag callback.
// ============================================================================

interface DesktopIconProps {
  item: FSItem;
  onContextMenu: React.MouseEventHandler;
  x: number;
  y: number;
  onDragEnd: (id: string, x: number, y: number) => void;
}

export default function DesktopIcon({ item, x, y, onDragEnd, onContextMenu }: DesktopIconProps) {
  const { openItem } = useDesktop();
  const { settings } = useSettings();
  const [selected, setSelected] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const dragOffset = useRef({ x: 0, y: 0 });
  const didDrag = useRef(false);

  const handleOpen = useCallback(() => {
    if (didDrag.current) return; // Ignore if we just finished dragging
    if (item.type === "link" && item.href) {
      trackLink(item.href);
      window.open(item.href, "_blank", "noopener,noreferrer");
      return;
    }
    openItem(item, "desktop_icon");
  }, [item, openItem]);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    if (e.button !== 0) return;
    setSelected(true);
    didDrag.current = false;
    dragOffset.current = { x: e.clientX - x, y: e.clientY - y };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }, [x, y]);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const newX = e.clientX - dragOffset.current.x;
    const newY = e.clientY - dragOffset.current.y;
    // Only start dragging after moving more than 4px
    if (!dragging && (Math.abs(newX - x) > 4 || Math.abs(newY - y) > 4)) {
      setDragging(true);
      didDrag.current = true;
    }
    if (dragging || didDrag.current) {
      setDragPos({ x: newX, y: newY });
    }
  }, [dragging, x, y]);

  const handlePointerUp = useCallback((e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId);
    if (dragging && dragPos) {
      onDragEnd(item.id, dragPos.x, dragPos.y);
    }
    setDragging(false);
    setDragPos(null);
  }, [dragging, dragPos, item.id, onDragEnd]);

  // Icon sizes based on settings
  const sizeMap = { small: 40, medium: 48, large: 56 };
  const boxSize = sizeMap[settings.iconSize];

  const currentX = dragPos?.x ?? x;
  const currentY = dragPos?.y ?? y;

  return (
    <button
      className={`
        desktop-alias absolute flex flex-col items-center gap-1 p-1.5 rounded w-[96px]
        focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white focus-visible:ring-2 focus-visible:ring-black
        transition-shadow duration-100 group
        ${dragging ? "opacity-80" : ""}
      `}
      style={{
        left: currentX,
        top: currentY,
        // While dragging, float above stickies and windows but below the dock.
        zIndex: dragging ? Z_INDEX.dock - 1 : Z_INDEX.base,
        cursor: dragging ? "grabbing" : "default",
        touchAction: "none",
      }}
      data-alias={item.id}
      data-selected={selected}
      onContextMenu={onContextMenu}
      onDoubleClick={handleOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          didDrag.current = false;
          handleOpen();
        }
      }}
      onClick={() => { if (!didDrag.current) setSelected(true); }}
      onBlur={() => setSelected(false)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => { setDragging(false); setDragPos(null); }}
      aria-label={item.id === "card" ? undefined : `Open ${item.name}`}
      title={item.description || item.name}
    >
      {item.id === "card" ? (
        <span className="contact-alias">
          <span className="os-portrait" />
          <span>
            <b>{profile.fullName}</b>
            <span className="contact-role">{profile.title}</span>
            <strong>{profile.company} · {profile.primaryCity}</strong>
          </span>
        </span>
      ) : (
        <span aria-hidden="true" className="alias-picture" style={{ width: boxSize, height: boxSize }}>
          <PantherIcon itemId={item.id} size={boxSize} alt="" />
        </span>
      )}
      <span className="alias-label">{item.name}</span>
    </button>
  );
}
