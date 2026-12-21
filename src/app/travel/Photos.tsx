"use client";

import Image from "next/image";
import { useState } from "react";
import {
  addressWarning, downloadPage, guidePage, photoGroups, preparePhoto, sheetPage,
  type Snapshot, type WalkStop,
} from "./pages";
import css from "./travel.module.css";

const accept = "image/jpeg,image/png,image/webp";
const blankStop: WalkStop = { name: "", note: "", image: "" };
const photoError = "Could not open that photo. Try a JPEG, PNG or WebP under 15 MB.";
const privacy = "Photos stay on this page. Downloads omit file names and photo metadata. Check what’s visible in each picture before saving.";
const leave = "Download before closing this page or reloading it.";

function Photo({ src, alt }: { src: string; alt: string }) {
  return <Image unoptimized src={src} alt={alt} width={320} height={240} className={css.photo} />;
}

export function CityGuide() {
  const [city, setCity] = useState("");
  const [walk, setWalk] = useState("");
  const [stops, setStops] = useState<WalkStop[]>([blankStop, blankStop]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function patch(index: number, update: Partial<WalkStop>) {
    setStops(current => current.map((s, i) => index === i ? { ...s, ...update } : s));
  }

  async function choose(index: number, photo: File) {
    setBusy(true);
    setError("");
    try {
      patch(index, { image: await preparePhoto(photo) });
    } catch {
      setError(photoError);
    } finally {
      setBusy(false);
    }
  }

  function move(index: number, delta: number) {
    const next = stops.slice();
    const [stop] = next.splice(index, 1);
    next.splice(index + delta, 0, stop);
    setStops(next);
  }

  const address = addressWarning(city, walk, stops);
  const ready = !address && !!city.trim() && !!walk.trim() && stops.every(stop => stop.name.trim());
  return (
    <>
      <p>Choose two to eight places in walking order. Use public landmarks and leave out home addresses.</p>
      <div className="field-row">
        <label>City<input autoComplete="off" value={city} maxLength={100} onChange={e => setCity(e.target.value)} required /></label>
        <label>Walking route<textarea value={walk} maxLength={600} rows={2} required
          placeholder="Follow the creek, then turn toward the library." onChange={e => setWalk(e.target.value)} /></label>
      </div>
      <p className={css.hint}>{privacy}</p>
      {stops.map((stop, index) => (
        <fieldset key={index} className={css.stop}>
          <legend>Stop {index + 1}</legend>
          <div className="field-row">
            <label>Place name<input autoComplete="off" required value={stop.name} maxLength={90}
              onChange={e => patch(index, { name: e.target.value })} /></label>
            <label>What to look for<input value={stop.note} maxLength={240}
              onChange={e => patch(index, { note: e.target.value })} /></label>
          </div>
          <label>Photo (optional)<input type="file" accept={accept} disabled={busy}
            onChange={e => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) void choose(index, file);
            }} /></label>
          {stop.image && <Photo src={stop.image} alt={stop.name || "Stop " + (index + 1)} />}
          <div className={css.actions}>
            {stop.image && <button type="button" disabled={busy} onClick={() => patch(index, { image: "" })}>Remove photo</button>}
            {index > 0 && <button type="button" disabled={busy} onClick={() => move(index, -1)}>Move up</button>}
            {index + 1 < stops.length && <button type="button" disabled={busy} onClick={() => move(index, 1)}>Move down</button>}
            {stops.length > 2 && <button type="button" disabled={busy}
              onClick={() => setStops(stops.filter((_, i) => i !== index))}>Remove stop</button>}
          </div>
        </fieldset>
      ))}
      <p role="status">{busy ? "Preparing photo…" : address ? "Replace the address with a public landmark." : error || (ready ? stops.map(stop => stop.name).join(" → ") : "Name each stop and describe your walk.")}</p>
      <div className={css.actions}>
        <button type="button" disabled={busy || stops.length >= 8}
          onClick={() => setStops([...stops, blankStop])}>Add stop</button>
        <button type="button" disabled={!ready || busy}
          onClick={() => downloadPage("city-walk.html", guidePage(city, walk, stops))}>Download guide</button>
      </div>
      <p className={css.hint}>{leave}</p>
    </>
  );
}

export function ContactSheet() {
  const [visit, setVisit] = useState("");
  const [items, setItems] = useState<Snapshot[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function addFiles(files: File[]) {
    if (!files.length) return;
    if (files.length + items.length > 12) {
      setError("A sheet holds up to twelve photos. Choose fewer at once.");
      return;
    }
    setBusy(true);
    setError("");
    const ready: Snapshot[] = [];
    for (const file of files) {
      try {
        ready.push({ visit: visit.trim(), image: await preparePhoto(file), caption: "" });
      } catch {
        setError("Skipped a photo. " + photoError);
      }
    }
    setItems(current => [...current, ...ready]);
    setBusy(false);
  }

  return (
    <>
      <p>Give each visit a name, then choose its photos. Reuse a name to add to that visit. A sheet holds twelve photos.</p>
      <p className={css.hint}>{privacy}</p>
      <div className="field-row">
        <label>Visit name<input value={visit} maxLength={80} onChange={e => setVisit(e.target.value)} disabled={busy} required /></label>
        <label>Visit photos<input type="file" multiple accept={accept} disabled={busy || !visit.trim() || items.length >= 12}
          onChange={e => {
            const files = Array.from(e.target.files || []);
            e.target.value = "";
            void addFiles(files);
          }} /></label>
      </div>
      <p role="status">{busy ? "Preparing photos…" : error || (items.length + " of 12 photos")}</p>
      {photoGroups(items).map(([title, indexes]) => (
        <section key={title}>
          <h3>{title}</h3>
          <div className={css.photos}>
            {indexes.map(i => (
              <div key={i}>
                <Photo src={items[i].image} alt={items[i].caption || "Photo " + (i + 1)} />
                <label>Caption {i + 1}<input value={items[i].caption} maxLength={160}
                  onChange={e => setItems(items.map((photo, index) => index === i ? { ...photo, caption: e.target.value } : photo))} /></label>
                <button type="button" aria-label={"Remove photo " + (i + 1)} onClick={() => {
                  setItems(items.filter((_, index) => index !== i));
                  setError("");
                }}>Remove</button>
              </div>
            ))}
          </div>
        </section>
      ))}
      <button type="button" disabled={busy || !items.length}
        onClick={() => downloadPage("site-visits.html", sheetPage(items))}>Download contact sheet</button>
      <p className={css.hint}>Open the HTML file to print. {leave}</p>
    </>
  );
}
