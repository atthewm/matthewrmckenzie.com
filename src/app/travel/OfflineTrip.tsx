"use client";

import { useEffect, useRef, useState } from "react";
import { publicTitles } from "@/components/home/publicTitles";
import { bagKey, readPackingList } from "./packing";
import { tripDocument, escapeText } from "./tripDocument";

async function readPublicPage(href: string) {
  if (!publicTitles.some(([path]) => path === href)) throw Error("Unknown page");
  const response = await fetch(href, { credentials: "omit", redirect: "error" });
  if (!response.ok) throw Error("Missing page");
  // Template contents are inert. Copy text from the article, never page markup.
  const template = document.createElement("template");
  template.innerHTML = await response.text();
  const article = template.content.querySelector("article");
  if (!article) throw Error("Missing article");
  const lines: string[] = [];
  for (const node of article.querySelectorAll("h2,h3,h4,p,li,tr")) {
    if (node.closest("nav, .site-noprint, [hidden]") || node.matches("li p, li li, tr p")) continue;
    const text = node.tagName === "TR" ? Array.from(node.children, el => el.textContent).join(" | ") : node.textContent;
    if (!text?.trim() || text.includes("Back to Writing")) continue;
    const line = escapeText(text.trim());
    if (node.tagName.startsWith("H")) lines.push("<h3>" + line + "</h3>");
    else if (node.tagName === "LI") lines.push("<p>• " + line + "</p>");
    else lines.push("<p>" + line + "</p>");
  }
  if (!lines.length) throw Error("Empty article");
  return lines.join("\n");
}

export default function OfflineTrip() {
  const [choices, setChoices] = useState<string[]>([]);
  const [bag, setBag] = useState<string[]>([]);
  const [pack, setPack] = useState(false);
  const generation = useRef(0);
  const [busy, setBusy] = useState(false);
  const [file, setFile] = useState<Blob>();
  const [message, setMessage] = useState("");
  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key === null || event.key === bagKey) refresh();
    }
    const cancel = () => { generation.current++; };
    function refresh() {
      cancel();
      setBusy(false);
      const items = readPackingList();
      setMessage("");
      setBag(items);
      setFile(undefined);
      if (!items.length) setPack(false);
    }
    refresh();
    window.addEventListener("storage", onStorage);
    window.addEventListener("hashchange", refresh);
    window.addEventListener("mrm:packing-changed", refresh);
    return () => {
      cancel();
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("hashchange", refresh);
      window.removeEventListener("mrm:packing-changed", refresh);
    };
  }, []);
  async function prepare() {
    const request = ++generation.current;
    setBusy(true);
    setFile(undefined);
    setMessage("Preparing your folder…");
    try {
      const pages = [];
      for (const href of choices) {
        const entry = publicTitles.find(([url]) => url === href);
        if (entry) pages.push({ title: entry[1], body: await readPublicPage(href) });
        if (generation.current !== request) return;
      }
      const result = new Blob([tripDocument(pages, pack ? bag : [])], {type:"text/html;charset=utf-8"});
      setFile(result);
      setMessage(result.size.toLocaleString() + " bytes. Save this file and open it in your browser offline.");
    } catch {
      if (generation.current === request) setMessage("A page could not be loaded. Reconnect and try again.");
    } finally { if (generation.current === request) setBusy(false); }
  }
  function download() {
    if (!file) return;
    if (pack && JSON.stringify(bag) !== JSON.stringify(readPackingList())) {
      window.dispatchEvent(new Event("mrm:packing-changed"));
      setMessage("The packing list changed. Prepare the folder again.");
      return;
    }
    const link = document.createElement("a");
    link.download = "travel-folder.html";
    link.href = URL.createObjectURL(file);
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
  return <>
    <p>Choose public pages to take on the plane. Prepare the file while connected. It contains text only.</p>
    <fieldset disabled={busy} onChange={() => { setFile(undefined); setMessage(""); }}>
      <legend>Packing list</legend>
      {bag.length ? <label><input type="checkbox" checked={pack} onChange={e=>setPack(e.target.checked)} />Include my {bag.length} items in this private file</label>
        : <a href="#backpack">Make a packing list</a>}
      {["Writing","Recipes"].map(group => <details key={group} open={group === "Writing"}>
        <summary>{group}</summary>
        {publicTitles.filter(([href])=>href.startsWith("/"+group.toLowerCase()+"/")).map(([href,title])=>
          <label style={{paddingBlock:9}} key={href}>
            <input type="checkbox" checked={choices.includes(href)} onChange={e=>setChoices(e.target.checked ? [...choices,href] : choices.filter(x=>x!==href))} />{title}
          </label>)}
      </details>)}
    </fieldset>
    <button type="button" disabled={busy || (!choices.length && !pack)} onClick={prepare}>Prepare folder</button>
    <p role="status">{message}</p>
    {file && <button type="button" onClick={download}>Download folder</button>}
  </>;
}
