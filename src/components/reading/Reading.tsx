"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Bookmark, Clock3 } from "lucide-react";
import { changeLinks, historyKey, paused, pausedKey, publicTitle, readLinks, stackKey } from "./library";
import styles from "./Reading.module.css";

function useShelf() {
  const [state,set] = useState({ recent: [] as string[], stack: [] as string[], paused: false });
  useEffect(() => {
    const refresh = () => set({ recent: readLinks(historyKey), stack: readLinks(stackKey), paused: paused() });
    refresh();
    const events = ["storage", "mrm-library", "pageshow"];
    events.forEach(event=>window.addEventListener(event,refresh));
    return () => events.forEach(event=>window.removeEventListener(event,refresh));
  },[]);
  return state;
}

export function ReadingActions({href, active = true}:{href:string; active?:boolean}) {
  const state=useShelf();
  const [error,setError]=useState(false);
  useEffect(()=>{
    if (active && publicTitle(href) && !paused()) changeLinks(historyKey, [href,...readLinks(historyKey)]);
  },[href,active]);
  if (!publicTitle(href)) return null;
  const saved=state.stack.includes(href);
  return <div className={styles.actions + " site-noprint"}>
    <button type="button" aria-pressed={saved} onClick={()=>{
      const next = saved ? state.stack.filter(item=>item!==href) : [href,...state.stack];
      setError(!changeLinks(stackKey,next));
    }}><Bookmark size={15} aria-hidden fill={saved?"currentColor":"none"} />{saved ? "In Reading Stack" : "Add to Reading Stack"}</button>
    {error && <span role="status">Browser storage unavailable</span>}
  </div>;
}

export function Shelf({phone=false}:{phone?:boolean}) {
  const state=useShelf();
  const [error,setError]=useState(false);
  function toggleHistory() {
    try {
      localStorage.setItem(pausedKey,state.paused ? "no" : "yes");
      window.dispatchEvent(new Event("mrm-library"));
    } catch {setError(true);}
  }
  return <details className={styles.folder} data-phone={phone || undefined}>
    <summary><span><BookOpen size={17} aria-hidden/>Reading Stack ({state.stack.length})</span><span><Clock3 size={15} aria-hidden/>Recent</span></summary>
    <p>Stack links stay in this tab until you close it.</p>
    {state.stack.map(href=><div key={href}>
      <Link prefetch={false} href={href}>{publicTitle(href)}</Link>
      <button type="button" aria-label={"Remove "+publicTitle(href)} onClick={()=>setError(!changeLinks(stackKey,state.stack.filter(item=>item!==href)))}>Remove</button>
    </div>)}
    <h3>Recently opened</h3>
    <p>Up to five public recipes and essays on this device.</p>
    {state.recent.map(href=><Link prefetch={false} key={href} href={href}>{publicTitle(href)}</Link>)}
    <div>
      <button type="button" onClick={toggleHistory}>{state.paused ? "Resume history" : "Pause history"}</button>
      <button type="button" disabled={!state.recent.length} onClick={()=>setError(!changeLinks(historyKey,[]))}>Clear history</button>
    </div>
    {error && <p role="status">Browser storage unavailable</p>}
  </details>;
}
