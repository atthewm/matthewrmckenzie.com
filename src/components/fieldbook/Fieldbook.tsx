"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Building2, Compass, ChevronLeft } from "lucide-react";
import AppearancePicker from "@/components/ui/AppearancePicker";
import styles from "./Fieldbook.module.css";

type Tool = { id: string; title: string; content: ReactNode };

export function Fieldbook({ title, intro, tools }: { title: string; intro: string; tools: Tool[] }) {
  const [active, setActive] = useState(0);
  // Keep work in progress when changing tools, without running every tool on entry.
  const [visited, setVisited] = useState([0]);
  const estate = title === "Real estate";
  const Icon = estate ? Building2 : Compass;
  useEffect(() => {
    function sync() {
      const index = Math.max(0, tools.findIndex(t => t.id === location.hash.slice(1)));
      setActive(index);
      setVisited(prev => prev.includes(index) ? prev : [...prev, index]);
    }
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, [tools]);

  return (
    <main className={styles.page}>
      <div className={styles.book}>
        <header className={styles.bar}>
          <Link href="/" prefetch={false}><ChevronLeft size={16} aria-hidden />McKenzie OS</Link>
          <Link href={estate ? "/travel" : "/real-estate"} prefetch={false}>
            {estate ? "Austin and travel" : "Real estate"}
          </Link>
        </header>
        <div className={styles.cover}>
          <span className={styles.icon}><Icon size={32} strokeWidth={1.6} aria-hidden /></span>
          <div><h1>{title}</h1><p>{intro}</p></div>
        </div>
        <div className={styles.workspace}>
          <nav aria-label={title + " tools"} className={styles.list}>
            {tools.map((t, i) => (
              <a key={t.id} href={"#" + t.id} aria-current={i === active ? "location" : undefined}>
                <span aria-hidden>{String(i+1).padStart(2,"0")}</span> {t.title}
              </a>
            ))}
          </nav>
          <label className={styles.picker}>Tool
            <select value={tools[active].id} onChange={e => { location.hash = e.target.value; }}>
              {tools.map((t,i) => <option key={t.id} value={t.id}>{i+1}. {t.title}</option>)}
            </select>
          </label>
          <div className={styles.sheet}>
            <h2 aria-live="polite">{tools[active].title}</h2>
            {visited.map(i => <div key={tools[i].id} hidden={i !== active}>{tools[i].content}</div>)}
          </div>
        </div>
        <footer className={styles.foot}><span>{active+1} of {tools.length}</span><AppearancePicker /></footer>
      </div>
    </main>
  );
}
