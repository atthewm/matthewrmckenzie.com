"use client";

import Image from "next/image";
import { useEffect, useState, type ChangeEvent } from "react";
import styles from "./estate.module.css";

const checks = [
  ["Access", "Can a visitor find the entrance and reach each floor?"],
  ["Power", "Where is the service panel? What capacity is available?"],
  ["Loading", "Can a delivery truck turn, unload and leave?"],
  ["Surrounding uses", "What do the neighbors add in traffic, noise or footfall?"],
  ["Unanswered questions", "Who can confirm what you could not see today?"],
];

function TourItem({ title, prompt }: { title: string; prompt: string }) {
  const [checked, setChecked] = useState(false);
  const [note, setNote] = useState("");
  return (
    <li>
      <label className={styles.task}>
        <input type="checkbox" checked={checked} onChange={e => setChecked(e.target.checked)} />
        <span className={styles.printOnly}>{checked ? "[x] " : "[  ] "}</span>
        <strong>{title}</strong>
      </label>
      <div>{prompt}</div>
      <label className={styles.noPrint}>
        <span className="sr-only">{title} notes</span>
        <input type="text" maxLength={100} placeholder="Add a short note" value={note}
          autoComplete="off" onChange={e => setNote(e.target.value)} />
      </label>
      <div className={styles.printOnly}><div className={styles.rule}>{note}</div></div>
    </li>
  );
}

export function Tour() {
  const [site, setSite] = useState("");
  const [date, setDate] = useState("");
  return (
    <>
      <p className={styles.noPrint}>Take a blank copy with you or record your observations here. Print before leaving this page to keep your notes.</p>
      <div className={styles.noPrint}>
        <div className="field-row">
          <label>Site
            <input type="text" maxLength={60} autoComplete="off" value={site}
              onChange={e => setSite(e.target.value)} />
          </label>
          <label>Visit date
            <input type="date" value={date} onChange={e => setDate(e.target.value)} />
          </label>
        </div>
      </div>
      <div className={styles.printOnly}>
        <div className={styles.rule}><strong>Site</strong> {site}</div>
        <div className={styles.rule}><strong>Visit date</strong> {date}</div>
      </div>
      <ul className={styles.tour}>
        {checks.map(([title, prompt]) => <TourItem key={title} title={title} prompt={prompt} />)}
      </ul>
      <button type="button" onClick={() => window.print()}>Print checklist</button>
    </>
  );
}

const shots = [
  ["Exterior", "Which part of the building limits access?"],
  ["Street", "Where would a truck approach from?"],
  ["Detail", "What would you measure on the next visit?"],
];
const locations = [
  "Top left", "Top center", "Top right", "Middle left", "Center",
  "Middle right", "Bottom left", "Bottom center", "Bottom right",
];

function Photo({ name, prompt, number }: { name: string; prompt: string; number: number }) {
  const [file, setFile] = useState<File | null>(null);
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [point, setPoint] = useState(4);

  useEffect(() => {
    if (!file) return;
    const object = URL.createObjectURL(file);
    setUrl(object);
    return () => URL.revokeObjectURL(object);
  }, [file]);

  function clearPhoto() {
    setUrl("");
    setFile(null);
    setPoint(4);
  }

  function choose(event: ChangeEvent<HTMLInputElement>) {
    const selected = event.target.files?.[0];
    if (!selected) return;
    event.target.value = "";
    if (!["image/jpeg", "image/png", "image/webp"].includes(selected.type) || selected.size > 12 * 1024 * 1024) {
      setError("Choose a JPEG, PNG or WebP up to 12 MB.");
      return;
    }
    clearPhoto();
    setError("");
    setFile(selected);
  }

  return (
    <section className={styles.shot}>
      <h3>{number}. {name}</h3>
      <label className={styles.noPrint}>
        <span className="sr-only">{name} photo</span>
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} />
      </label>
      {error && <p role="alert">{error}</p>}
      {url && (
        <>
          <div className={styles.photo}>
            <Image src={url} width={800} height={600} unoptimized alt={`${name} view, marked at ${locations[point].toLowerCase()}`}
              onError={() => { clearPhoto(); setError("This image did not open. Try a different photo."); }} />
            <span aria-hidden="true" style={{ left: `${15 + point % 3 * 35}%`, top: `${15 + Math.floor(point / 3) * 35}%` }}>{number}</span>
          </div>
          <label className={styles.noPrint}>Mark the {name.toLowerCase()}
            <select value={point} onChange={e => setPoint(Number(e.target.value))}>
              {locations.map((position, i) => <option key={position} value={i}>{position}</option>)}
            </select>
          </label>
          <button type="button" onClick={clearPhoto}>Remove {name.toLowerCase()} photo</button>
        </>
      )}
      <label className={styles.noPrint}>{prompt}
        <textarea value={note} rows={3} autoComplete="off" maxLength={180} onChange={e => setNote(e.target.value)} />
      </label>
      <div className={styles.printOnly}>{note}</div>
    </section>
  );
}

export function Photos() {
  const [constraint, setConstraint] = useState("");
  return (
    <>
      <p className={styles.noPrint}>Use photos you have permission to show. Pick one constraint, then mark where it appears in each view. JPEG, PNG or WebP, up to 12 MB each. Print to keep a copy.</p>
      <label className={styles.noPrint}>What limits how the building can be used?
        <textarea rows={2} autoComplete="off" value={constraint} maxLength={180}
          placeholder="The alley is too narrow for a truck to turn."
          onChange={e => setConstraint(e.target.value)} />
      </label>
      <div className={styles.printOnly}>{constraint}</div>
      <div className={styles.shots}>
        {shots.map(([name, prompt], i) => <Photo name={name} prompt={prompt} number={i + 1} key={name} />)}
      </div>
      <button type="button" onClick={() => window.print()}>Print annotated views</button>
    </>
  );
}
