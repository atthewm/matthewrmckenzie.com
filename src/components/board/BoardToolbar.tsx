import React from "react";
import { Minus, Plus, Maximize2, RotateCcw } from "lucide-react";
import type { FSItem } from "@/data/fs";
import { PantherIcon } from "@/components/desktop/PantherIcons";

interface BoardToolbarProps {
  boards: FSItem[];
  currentId: string;
  tagline: string;
  onSwitch: (item: FSItem) => void;
}

export default function BoardToolbar({ boards, currentId, tagline, onSwitch }: BoardToolbarProps) {
  return (
    <div className="board-toolbar">
      <nav aria-label="Boards">
        {boards.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => onSwitch(b)}
            aria-current={b.id === currentId ? "page" : undefined}
            className="board-tab"
          >
            <PantherIcon itemId={b.id} size={20} alt="" />
            <span>{b.name}</span>
          </button>
        ))}
      </nav>
      <p className="board-tagline">{tagline}</p>
    </div>
  );
}

interface ZoomControlsProps {
  scale: number;
  onZoomIn: () => void;
  onZoomOut: () => void;
  onFit: () => void;
  onTidy: () => void;
}

export function ZoomControls({ scale, onZoomIn, onZoomOut, onFit, onTidy }: ZoomControlsProps) {
  return (
    <div className="board-tools" role="group" aria-label="Zoom">
      <button type="button" className="board-tool" onClick={onZoomOut} aria-label="Zoom out" title="Zoom out"><Minus size={16} /></button>
      <span className="board-zoom-readout">{Math.round(scale * 100)}%</span>
      <button type="button" className="board-tool" onClick={onZoomIn} aria-label="Zoom in" title="Zoom in"><Plus size={16} /></button>
      <button type="button" className="board-tool" onClick={onFit} aria-label="Fit board to window" title="Fit board to window">
        <Maximize2 size={15} /><span>Fit</span>
      </button>
      <button type="button" className="board-tool" onClick={onTidy} aria-label="Tidy up: reset card positions" title="Tidy up">
        <RotateCcw size={15} /><span>Tidy up</span>
      </button>
    </div>
  );
}
