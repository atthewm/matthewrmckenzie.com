"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getRecipeBySlug } from "@/content/recipes";
import { publicTitle } from "@/components/reading/library";

const key = "mrm.recipe-notes.1";
const changed = "mrm-recipe-notes";
export const recipeAdded = "mrm-recipe-added";
export const recipeMime = "application/x-mckenzie-recipe";
export type Note = {slug:string; checked:number[]};
let temporary: Note[] | undefined;

export function isRecipe(slug: string) {
  return !!(getRecipeBySlug(slug) && publicTitle("/recipes/"+slug));
}

function load(): Note[] {
  if (temporary) return temporary;
  try {
    const value = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? value.filter(n => n && typeof n.slug==="string" && isRecipe(n.slug) && Array.isArray(n.checked)) : [];
  } catch { return []; }
}

function save(notes: Note[]) {
  try { localStorage.setItem(key, JSON.stringify(notes)); temporary=undefined; }
  catch { temporary=notes; }
  window.dispatchEvent(new Event(changed));
}

export function addIngredients(slug:string) {
  if (!isRecipe(slug)) return;
  const notes=load();
  save([notes.find(n=>n.slug===slug) ?? { slug, checked:[] }, ...notes.filter(n=>n.slug!==slug)]);
  window.dispatchEvent(new CustomEvent(recipeAdded,{detail:slug}));
}

export function removeIngredients(slug:string) {
  save(load().filter(n=>n.slug!==slug));
}

export function useIngredientNotes() {
  const [notes,set]=useState<Note[]>([]);
  useEffect(()=>{
    const sync=()=>set(load());
    sync();
    window.addEventListener(changed,sync);
    window.addEventListener("storage",sync);
    return ()=>{ window.removeEventListener(changed,sync); window.removeEventListener("storage",sync); };
  },[]);
  return notes;
}

const cache = new Map<string,string[]>();
export function IngredientList({note}:{note: Note}) {
  const {slug,checked}=note;
  const [items,setItems]=useState<string[]|null>(()=>cache.get(slug) ?? null);
  useEffect(()=>{
    if (!isRecipe(slug) || cache.has(slug)) return;
    const controller=new AbortController();
    fetch("/recipes/"+slug,{signal:controller.signal,credentials:"omit",redirect:"error"})
      .then(response=>response.ok ? response.text() : Promise.reject())
      .then(body=>{
        const template=document.createElement("template");
        template.innerHTML=body;
        const schemas=Array.from(template.content.querySelectorAll('script[type="application/ld+json"]'),s=>JSON.parse(s.textContent || "null"));
        const lines=schemas.find(s=>s?.["@type"]==="Recipe")?.recipeIngredient;
        if (!Array.isArray(lines) || !lines.every(i=>typeof i==="string")) throw Error();
        cache.set(slug,lines);
        setItems(lines);
      })
      .catch(()=>{ if (!controller.signal.aborted) setItems([]); });
    return ()=>controller.abort();
  },[slug]);
  function mark(index:number) {
    save(load().map(n=>n.slug!==slug ? n : {slug,checked:n.checked.includes(index)
      ? n.checked.filter(i=>i!==index) : [...n.checked,index]}));
  }
  const title=publicTitle("/recipes/"+slug);
  return <section aria-label={title+" ingredients"} style={{color:"#272612",fontSize:14,padding:"10px 14px 24px",lineHeight:1.38,overflowY:"auto"}}>
    <Link prefetch={false} className="underline font-semibold block mb-2" href={"/recipes/"+slug}>{title}</Link>
    {temporary && <p>Saved for this page only.</p>}
    {items===null ? <p role="status">Loading ingredients…</p> : !items.length ? <p>Open the recipe to see the ingredients.</p>
      : items.map((text,i)=><label key={i} className="flex items-start gap-2 py-2 cursor-pointer min-h-11">
        <input type="checkbox" className="mt-0.5 w-4 h-4 shrink-0" checked={checked.includes(i)} onChange={()=>mark(i)} />
        <span style={{textDecoration:checked.includes(i)?"line-through":"none"}}>{text}</span>
      </label>)}
  </section>;
}
