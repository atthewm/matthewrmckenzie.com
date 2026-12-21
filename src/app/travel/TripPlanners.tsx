"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { callPlan, dinners, freeTime, inAustin, minutes, places, showTime, supperOptions } from "./planners";
import { useNotebook } from "./useNotebook";
import css from "./travel.module.css";

type Stop = { name: string; duration: number };
const sampleStops = [
  { name: "Walk along Lady Bird Lake", duration: 45 },
  { name: "Browse the shelves at BookPeople", duration: 30 },
  { name: "Coffee on South Congress", duration: 20 },
];
function validStops(data: unknown): data is Stop[] {
  return Array.isArray(data) && data.every(stop =>
    typeof stop?.name === "string" && Number.isInteger(stop.duration) && stop.duration > 0);
}

export function FreeHour() {
  const [from, setFrom] = useState("14:00");
  const [to, setTo] = useState("15:00");
  const [reserve, setReserve] = useState("15");
  const [extra, setExtra, problem] = useNotebook<Stop[]>("mrm.travel.stops.1", [], validStops);
  const [name, setName] = useState("");
  const [duration, setDuration] = useState("25");
  const plan = freeTime(from, to, reserve);
  const options = [...extra, ...sampleStops];
  const fits = plan && options.filter(item => item.duration <= plan.available);
  return (
    <>
      <p>How much time do you have before you need to be back?</p>
      <div className="field-row">
        <label>Free from<input type="time" value={from} onChange={e => setFrom(e.target.value)} /></label>
        <label>Back by<input type="time" value={to} onChange={e => setTo(e.target.value)} /></label>
        <label>Return trip (min)<input type="number" min={0} max={1440} value={reserve} onChange={e => setReserve(e.target.value)} /></label>
      </div>
      <div className="field-result" role="status">
        {!plan ? "Check the return time and minutes. Use times on the same day."
          : plan.available ? <><strong>{plan.available} minutes</strong> available. Head back by {showTime(plan.leave)}.</>
          : "The return trip takes the whole window."}
        {plan && <div className={css.timeline} aria-hidden="true">
          <span style={{width: 100 * plan.available / plan.gap + "%"}} />
        </div>}
      </div>
      <h3>Stops that fit</h3>
      {fits?.length ? <ul className={css.rows}>{fits.map((stop, i) => (
        <li key={i}><span>{stop.name}</span><strong>{stop.duration} min</strong></li>
      ))}</ul> : <p>Try a longer window or add a shorter stop.</p>}
      <p className={css.hint}>The sample times are estimates. Include travel to the stop when you save one. Check opening hours before you go.</p>
      <details>
        <summary>My stops ({extra.length})</summary>
        <p>Save a favorite on this browser.</p>
        <form onSubmit={e => {
          e.preventDefault();
          if (!name.trim()) return;
          setExtra([...extra, { name: name.trim(), duration: Number(duration) }]);
          setName("");
        }}>
          <div className="field-row">
            <label>Stop name<input value={name} maxLength={80} required onChange={e => setName(e.target.value)} /></label>
            <label>Time out (min)<input type="number" min={1} max={1440} required value={duration} onChange={e => setDuration(e.target.value)} /></label>
          </div>
          <button type="submit" disabled={!name.trim()}>Save stop</button>
        </form>
        <p role="status">{problem}</p>
        <ul className={css.rows}>{extra.map((stop, i) => (
          <li key={i}><span>{stop.name} · {stop.duration} min</span>
            <button type="button" aria-label={"Remove " + stop.name} onClick={() => setExtra(extra.filter((_, n) => n !== i))}>Remove</button>
          </li>
        ))}</ul>
      </details>
    </>
  );
}

export function Dinner() {
  const [arrival, setArrival] = useState("19:00");
  const [eat, setEat] = useState("20:00");
  const [energy, setEnergy] = useState(1);
  const [pantry, setPantry] = useState<string[]>([]);
  const available = minutes(eat) - minutes(arrival);
  const options = supperOptions(available, energy, pantry);
  const ingredients = Array.from(new Set(dinners.filter(d => d.prep <= available && d.effort <= energy).flatMap(d => d.needs)));
  const match = options.find(item => !item.missing.length);
  return (
    <>
      <div className="field-row">
        <label>Home at<input type="time" value={arrival} onChange={e => setArrival(e.target.value)} /></label>
        <label>Eat by<input type="time" value={eat} onChange={e => setEat(e.target.value)} /></label>
        <label>Energy<select style={{ display: "block", width: "100%" }} value={energy} onChange={e => setEnergy(+e.target.value)}>
          <option value={0}>Already made</option>
          <option value={1}>Simple cooking</option>
          <option value={2}>Up for a project</option>
        </select></label>
      </div>
      {!!ingredients.length && <fieldset>
        <legend>Main ingredients at home</legend>
        <div className={css.checks}>{ingredients.map(ingredient => (
          <label key={ingredient}><input type="checkbox" checked={pantry.includes(ingredient)}
            onChange={e => setPantry(e.target.checked ? [...pantry, ingredient] : pantry.filter(i => i !== ingredient))} />
            {ingredient}</label>
        ))}</div>
      </fieldset>}
      <div role="status" className="field-result">
        {!(available > 0) ? "Choose a later dinner time on the same day." :
          !options.length ? "Allow at least five minutes." :
          match ? <>{match.title} could be ready by {showTime(minutes(arrival) + match.prep)}.</> :
          <>{available} minutes available. Check what you have to find a match.</>}
      </div>
      <ul className={css.meals}>{options.map(item => (
        <li key={item.slug}>
          <Link prefetch={false} href={"/recipes/" + item.slug}>{item.title}</Link> · {item.prep} min
          <div>{item.missing.length ? "Still need " + item.missing.join(", ").toLowerCase() + "." : "Main ingredients covered."}</div>
        </li>
      ))}</ul>
      <p className={css.hint}>Times are estimates. The five-minute option assumes a batch in the fridge. Check each recipe for quantities, seasonings and full instructions.</p>
    </>
  );
}

type ClockTime = ReturnType<typeof inAustin>;
function ClockFace({ local, place }: { local: ClockTime; place: string }) {
  return (
    <div className={css.face}>
      <span>{place}</span>
      <strong>{showTime(minutes(local.time))}</strong>
      <span>{local.weekday} · {local.date.slice(5).replace("-", "/")}</span>
      <span>{local.working ? "Business hours" : "Off hours"}</span>
    </div>
  );
}

export function TripClock() {
  const [day, setDay] = useState("");
  const [time, setTime] = useState("10:00");
  const [city, setCity] = useState<keyof typeof places>("London");
  useEffect(() => setDay(inAustin(Date.now()).date), []);
  const { proposal, overlap } = useMemo(() => callPlan(day, time, places[city]), [day, time, city]);
  return (
    <>
      <div className="field-row">
        <label>Austin date<input type="date" min="2000-01-01" max="2099-12-31" value={day} onChange={e => setDay(e.target.value)} /></label>
        <label>Austin time<input type="time" value={time} onChange={e => setTime(e.target.value)} /></label>
        <label>Destination<select style={{ display: "block", width: "100%" }} value={city} onChange={e => setCity(e.target.value as keyof typeof places)}>
          {Object.keys(places).map(c => <option key={c}>{c}</option>)}</select></label>
      </div>
      <button type="button" onClick={() => {
        const now = inAustin(Date.now());
        setDay(now.date);
        setTime(now.time);
      }}>Use current time</button>
      <div role="status">
        {!proposal.length && <p>Check the Austin date and time. Some times skip ahead in spring.</p>}
        {proposal.length > 1 && <p>Austin repeats this hour. The earlier time comes first.</p>}
        {proposal.map(({ here, there }, i) => (
          <div key={i} className={css.clocks}>
            <ClockFace local={here} place="Austin" />
            <ClockFace local={there} place={city} />
          </div>
        ))}
        {day && <div className="field-result">{overlap ?
          <><strong>Shared working hours</strong><br />
            Austin · {showTime(overlap.from)} to {showTime(overlap.to)}<br />
            {city}{overlap.fromThere.date !== day && " (" + overlap.fromThere.weekday + " " + overlap.fromThere.date + ")"} · {showTime(minutes(overlap.fromThere.time))} to {showTime(minutes(overlap.toThere.time))}</>
          : "No shared working hours on this date."}</div>}
      </div>
      <p className={css.hint}>Monday through Friday, 9 am to 5 pm in each city. The clock doesn’t check holidays.</p>
    </>
  );
}
