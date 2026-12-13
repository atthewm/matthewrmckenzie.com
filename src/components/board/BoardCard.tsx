"use client";

import React, { memo } from "react";
import type { FSItem } from "@/data/fs";
import { getRecipeBySlug } from "@/content/recipes/index";
import { findSplitByFsId } from "@/data/whoop/splits";
import { PantherIcon } from "@/components/desktop/PantherIcons";
import { CARD_SIZES, type CardKind } from "@/lib/boardLayout";

interface BoardCardProps {
  item: FSItem;
  kind: CardKind;
  x: number;
  y: number;
  z: number;
  index: number;
  shortcutsId: string;
  isDragging: boolean;
  isOverBackpack: boolean;
  onKeyDown: (e: React.KeyboardEvent, item: FSItem) => void;
  onOpen: (item: FSItem) => void;
}

function RecipeFace({ item }: { item: FSItem }) {
  const meta = getRecipeBySlug(item.id);
  return (
    <span className="card-face card-index" data-tint={meta?.category.toLowerCase()}>
      <span className="card-eyebrow">{meta?.category ?? "Recipe"}</span>
      <span className="board-note-title">{meta?.title ?? item.name}</span>
      {meta?.subtitle && <span className="card-sub">{meta.subtitle}</span>}
      <span className="card-meta">{[meta?.yield, meta?.totalTime].filter(Boolean).join(" · ")}</span>
    </span>
  );
}

function SplitFace({ item }: { item: FSItem }) {
  const split = findSplitByFsId(item.id);
  return (
    <span className="card-face card-gymlog">
      <span className="card-eyebrow">Split</span>
      <span className="board-note-title">{split?.displayName ?? item.name}</span>
      {split?.description && <span className="card-sub">&ldquo;{split.description}&rdquo;</span>}
      <span className="card-meta">{split?.sillyFileName ?? item.name}</span>
    </span>
  );
}

function AppFace({ item, kind }: { item: FSItem; kind: CardKind }) {
  const name = kind === "polaroid" ? item.name : item.name.replace(/\.[a-z]+$/i, "");
  return (
    <span className="card-face card-app">
      <PantherIcon itemId={item.id} size={48} alt="" />
      {kind === "link" && <span className="card-format">{item.href?.toLowerCase().endsWith(".pdf") ? "PDF" : "Link"}</span>}
      <span className="board-note-title">{name}</span>
      {item.description && <span className="card-sub">{item.description}</span>}
    </span>
  );
}

function BoardCard({ item, kind, x, y, z, index, shortcutsId, isDragging, isOverBackpack, onKeyDown, onOpen }: BoardCardProps) {
  const size = CARD_SIZES[kind];
  const lift = isDragging ? (isOverBackpack ? " scale(0.7)" : " scale(1.04)") : "";
  return (
    <button
      type="button"
      data-card-id={item.id}
      data-paper={index % 5}
      className={`board-card ${isDragging ? "is-dragging" : ""}`}
      style={{
        width: size.w,
        height: size.h,
        zIndex: z,
        transform: `translate(${x}px, ${y}px)${lift}`,
        opacity: isDragging && isOverBackpack ? 0.75 : 1,
      }}
      aria-describedby={shortcutsId}
      title={item.description}
      onKeyDown={(e) => onKeyDown(e, item)}
      // Pointer up belongs to the board. A virtual click has no pointer event.
      onClick={(e) => { if (e.detail === 0) onOpen(item); }}
    >
      {kind === "recipe" ? <RecipeFace item={item} /> :
        kind === "split" ? <SplitFace item={item} /> : <AppFace item={item} kind={kind} />}
    </button>
  );
}

export default memo(BoardCard);
