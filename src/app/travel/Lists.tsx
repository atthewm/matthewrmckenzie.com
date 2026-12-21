"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { activityItems, bagItems, bagKey, emptyBag, isBag, toggle } from "./packing";
import { useNotebook } from "./useNotebook";
import css from "./travel.module.css";

export function Backpack() {
  const [bag, write, problem] = useNotebook(bagKey, emptyBag, isBag);
  function save(next: typeof bag) {
    write(next);
    window.dispatchEvent(new CustomEvent("mrm:packing-changed"));
  }
  const [extra, setExtra] = useState("");
  const items = bagItems(bag);
  const packed = items.filter(item => bag.packed.includes(item));
  const left = packed.filter(item => !bag.used.includes(item));
  const canAdd = extra.trim() && !items.some(i => i.toLowerCase() === extra.trim().toLowerCase());

  return (
    <>
      <p>Count the clothes you’ll wear on the plane. Mark what you packed, then what you wore or used.</p>
      <p className={css.hint} role="status">{problem || "Changes save in this browser. Add your list to the plane-mode folder before you fly."}</p>
      <fieldset>
        <legend>What’s planned?</legend>
        <div className={css.checks}>
          {Object.keys(activityItems).map(activity => (
            <label key={activity}><input type="checkbox" checked={bag.activities.includes(activity)}
              onChange={() => save({ ...bag, activities: toggle(bag.activities, activity) })} />{activity}</label>
          ))}
          <label><input type="checkbox" checked={bag.laundry}
            onChange={() => save({ ...bag, laundry: !bag.laundry })} />Laundry on day two</label>
        </div>
      </fieldset>
      <div className="field-result" role="status">
        <strong>{packed.length} of {items.length} packed</strong> · {packed.length - left.length} used
        {!!left.length && <div>Still in the bag · {left.join(", ")}</div>}
      </div>
      <form className={css.append} onSubmit={e => {
        e.preventDefault();
        if (!canAdd) return;
        save({ ...bag, extras: [...bag.extras, extra.trim()] });
        setExtra("");
      }}>
        <label>Another item<input value={extra} maxLength={60} onChange={e => setExtra(e.target.value)} /></label>
        <button type="submit" disabled={!canAdd}>Add item</button>
      </form>
      <table className={css.bag}>
        <thead><tr><th scope="col">Item</th><th scope="col">Packed</th><th scope="col">Used</th></tr></thead>
        <tbody>{items.map(item => {
          const taken = bag.packed.includes(item);
          const used = bag.used.includes(item);
          return (
            <tr key={item}>
              <th scope="row">{item}{bag.extras.includes(item) &&
                <button type="button" aria-label={"Remove " + item} onClick={() => save({
                  ...bag, extras: bag.extras.filter(x => x !== item),
                  packed: bag.packed.filter(x => x !== item), used: bag.used.filter(x => x !== item),
                })}>Remove</button>}
              </th>
              <td><label><input aria-label={"Packed " + item} type="checkbox" checked={taken} onChange={() => save({
                ...bag, packed: toggle(bag.packed, item), used: bag.used.filter(x => x !== item),
              })} /></label></td>
              <td><label><input aria-label={"Used " + item} type="checkbox" disabled={!taken} checked={used}
                onChange={() => save({ ...bag, used: toggle(bag.used, item) })} /></label></td>
            </tr>
          );
        })}</tbody>
      </table>
      <button type="button" onClick={() => save({ ...bag, packed: [], used: [] })}>Uncheck all items</button>
    </>
  );
}

type Run = { label: string; start: string; crossings: string; path: string };
const blank: Run = { label: "", start: "", crossings: "", path: "" };

function isRouteList(data: unknown): data is Run[] {
  return Array.isArray(data) && data.every(run => [run?.label, run?.start, run?.path, run?.crossings].every(x => typeof x === "string"));
}

export function Runs() {
  const [routes, save, problem] = useNotebook<Run[]>("mrm.travel.runs.1", [], isRouteList);
  const nameField = useRef<HTMLInputElement>(null);
  const [run, setRun] = useState(blank);
  const [edit, setEdit] = useState<number | null>(null);
  const valid = run.label.trim() && run.start.trim() && run.path.trim();
  return (
    <>
      <p>Keep a route you’ve run. Use a public landmark as the starting point and leave out your room number.</p>
      <form onSubmit={e => {
        e.preventDefault();
        if (!valid) return;
        save(edit === null ? [run, ...routes] : routes.map((value, i) => i === edit ? run : value));
        setRun(blank);
        setEdit(null);
      }}>
        <div className="field-row">
          <label>Route name<input ref={nameField} required value={run.label} maxLength={80} placeholder="River loop"
            onChange={e => setRun({ ...run, label: e.target.value })} /></label>
          <label>Start point<input required value={run.start} maxLength={100}
            onChange={e => setRun({ ...run, start: e.target.value })} /></label>
        </div>
        <label>Route and distance<textarea required value={run.path} rows={3} maxLength={1200}
          onChange={e => setRun({ ...run, path: e.target.value })} /></label>
        <label>Crossings to remember<input value={run.crossings} maxLength={200}
          onChange={e => setRun({ ...run, crossings: e.target.value })} /></label>
        <div className={css.actions}>
          <button type="submit" disabled={!valid}>{edit === null ? "Save run" : "Update run"}</button>
          {edit !== null && <button type="button" onClick={() => { setRun(blank); setEdit(null); }}>Cancel edit</button>}
        </div>
      </form>
      <p role="status">{problem || routes.length + " saved in this browser. Anyone using this browser can read them."}</p>
      <ul className={css.meals}>{routes.map((item, i) => (
        <li key={i}>
          <h3>{item.label}</h3>
          <p>Start · {item.start}</p>
          <p className={css.pre}>{item.path}</p>
          {item.crossings && <p>Crossings · {item.crossings}</p>}
          <div className={css.actions}>
            <button type="button" aria-label={"Edit " + item.label} onClick={() => {
              setRun(item);
              setEdit(i);
              nameField.current?.focus();
            }}>Edit</button>
            <button type="button" aria-label={"Remove " + item.label} disabled={edit !== null}
              onClick={() => save(routes.filter((_, n) => n !== i))}>Remove</button>
          </div>
        </li>
      ))}</ul>
    </>
  );
}

type Task = { text: string; done: boolean };
const initialTasks = ["Feed the starter", "Unpack workout gear", "Start a load of laundry"].map(text => ({ text, done: false }));
function isTaskList(value: unknown): value is Task[] {
  return Array.isArray(value) && value.length === 3 && value.every(task =>
    typeof task?.text === "string" && typeof task?.done === "boolean");
}
export function HomeList() {
  const [tasks, save, problem] = useNotebook("mrm.travel.home.1", initialTasks, isTaskList);
  function update(index: number, task: Task) {
    save(tasks.map((existing, i) => i === index ? task : existing));
  }
  return (
    <>
      <p>Pick three things to do when you get home. Come back here to check them off.</p>
      <p className={css.hint}>{problem || "Edits save in this browser. No notifications."}</p>
      <div className={css.tasks}>
        {tasks.map((task, index) => (
          <div key={index}>
            <label><input type="checkbox" checked={task.done} disabled={!task.text.trim()}
              aria-label={"Complete task " + (index + 1)}
              onChange={() => update(index, { ...task, done: !task.done })} /></label>
            <input aria-label={"Task " + (index + 1)} value={task.text} maxLength={100}
              placeholder={"Task " + (index + 1)}
              onChange={e => update(index, { text: e.target.value, done: false })} />
          </div>
        ))}
      </div>
      <p role="status">{tasks.filter(task => task.done).length} of 3 done</p>
      <button type="button" onClick={() => save(tasks.map(task => ({ ...task, done: false })))}>Uncheck all three</button>
    </>
  );
}

export function Card() {
  return (
    <div className={css.card}>
      <Image src="/card-qr.svg" width={240} height={240} alt="QR code for Matthew McKenzie’s public contact card" unoptimized />
      <div>
        <h3>Matthew McKenzie</h3>
        <Link href="/card" prefetch={false}>matthewrmckenzie.com/card</Link>
        <p>Save this code before you go offline. Someone can scan the image and open the public card when connected.</p>
        <a href="/card-qr.svg" download="mckenzie-card.svg">Download QR code (SVG)</a>
      </div>
    </div>
  );
}
