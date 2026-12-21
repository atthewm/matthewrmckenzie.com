"use client";

import { useEffect, useRef } from "react";
import { useDesktop } from "@/hooks/useDesktopStore";

export function focusDock() {
  const toolbar = document.querySelector('[role="toolbar"][aria-label="Dock"]');
  const active = toolbar?.querySelector<HTMLElement>('[data-dock-item][tabindex="0"]');
  (active ?? toolbar?.querySelector<HTMLElement>("[data-dock-item]"))?.focus();
}

export default function ShortcutMap() {
  const {state}=useDesktop();
  const front=state.windows.find(w=>w.id===state.focusedWindowId && !w.isMinimized);
  const ref=useRef<HTMLDialogElement>(null);
  useEffect(()=>{
    const dialog=ref.current!;
    const open=()=>{ if (!document.querySelector("dialog[open]")) dialog.showModal(); };
    function key(event:KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.metaKey || event.ctrlKey || event.altKey ||
        document.querySelector('dialog[open], [aria-label="Spotlight"] input, [role=menu]') ||
        (event.target as HTMLElement)?.closest?.("input,textarea,select,[contenteditable=true]")) return;
      if (event.key==="?") { event.preventDefault(); open(); }
      if (event.key==="F6") { event.preventDefault(); focusDock(); }
    }
    window.addEventListener("keydown",key);
    window.addEventListener("mrm-show-keys",open);
    return ()=>{ window.removeEventListener("keydown",key); window.removeEventListener("mrm-show-keys",open); };
  },[]);
  const entries = [
    ...(front ? [["Esc","Close window"],["⌘ / Ctrl M","Minimize window"]] : []),
    ...(front?.fsItemId === "recipes" ? [["D","Download from a selected recipe row"]] : []),
    ["F6","Focus the Dock"],["←  →","Move between Dock icons"],["Enter","Open the selected icon"],
    ["⌘ / Ctrl Space","Search with Spotlight"],["F9","Show all windows"],["?","Keyboard shortcuts"],
  ];
  return <dialog ref={ref} aria-labelledby="mrm-shortcut-title"
    className="m-auto w-[min(92vw,420px)] max-h-[80vh] overflow-auto rounded-xl bg-desktop-surface text-desktop-text shadow-xl backdrop:bg-black/30"
    onKeyDown={e=>e.stopPropagation()}>
    <div className="p-5">
      <p className="text-sm text-desktop-text-secondary">Keyboard shortcuts</p>
      <h2 id="mrm-shortcut-title" className="text-xl font-semibold mb-3">{front?.title || "Desktop"}</h2>
      <dl>{entries.map(([key,label])=><div key={key} className="flex items-center justify-between gap-3 border-t border-desktop-border py-2 text-sm">
        <dt>{label}</dt><dd><kbd className="whitespace-nowrap">{key}</kbd></dd>
      </div>)}</dl>
      <form method="dialog" className="text-right"><button className="min-h-11 px-4 border border-desktop-border rounded-md mt-3 text-sm">Done</button></form>
    </div>
  </dialog>;
}
