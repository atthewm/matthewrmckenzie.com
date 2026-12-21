"use client";

import { useState } from "react";
import {
  byQuarter, comma, dateLabel, dollars, onFloor, schedule,
  suites, sumArea, sumRent, vacancy, type Suite,
} from "./model";
import styles from "./estate.module.css";

function Units({ caption, units }: { caption: string; units: Suite[] }) {
  if (!units.length) return <p role="status">No leases expire in this quarter.</p>;
  return (
    <table className={styles.table}>
      <caption>{caption}</caption>
      <thead>
        <tr>
          <th scope="col">Suite</th>
          <th scope="col">Sq ft</th>
          <th scope="col">Rent / year</th>
          <th scope="col">Expires</th>
        </tr>
      </thead>
      <tbody>
        {units.map(unit => (
          <tr key={unit.id}>
            <th scope="row">{unit.id}</th>
            <td>{comma(unit.area)}</td>
            <td>{unit.expiry ? dollars(unit.annual * unit.area) : "Vacant"}</td>
            <td>{unit.expiry ? <time dateTime={unit.expiry}>{dateLabel(Date.parse(unit.expiry))}</time> : "None"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Rollover() {
  const [year, setYear] = useState(2027);
  const [quarter, setQuarter] = useState(2);
  const quarters = byQuarter(year);
  const current = quarters[quarter - 1];
  const total = sumArea(suites.filter(unit => unit.expiry));
  return (
    <>
      <p>Select a quarter to see which leases end together. The building has {comma(total)} leased square feet at the start of 2027.</p>
      <label className={styles.choice}>Year
        <select value={year} onChange={e => setYear(Number(e.target.value))}>
          <option>2027</option><option>2028</option>
        </select>
      </label>
      <div className={styles.quarters} role="group" aria-label="Expiring area by quarter">
        {quarters.map(({ quarter: q, units, area }) => (
          <button key={q} type="button" aria-pressed={quarter === q} onClick={() => setQuarter(q)}>
            <strong>Q{q} · {comma(area)} sq ft</strong>
            <span aria-hidden="true" className={styles.track}>
              <span style={{ width: `${100 * area / total}%` }} />
            </span>
            <span>{units.length} {units.length === 1 ? "lease" : "leases"}</span>
          </button>
        ))}
      </div>
      <output className="field-result">Q{quarter} {year} · {comma(current.area)} sq ft · {(100 * current.area / total).toFixed(1)}% of leased area</output>
      <Units caption={`Leases ending in Q${quarter} ${year}`} units={current.units} />
    </>
  );
}

export function RentRoll() {
  const [floor, setFloor] = useState(3);
  const units = onFloor(floor);
  const empty = sumArea(units.filter(unit => !unit.expiry));
  return (
    <>
      <p>Pick a floor to see its leases at the start of 2027. The hatched space is vacant.</p>
      <div className={styles.building} role="group" aria-label="Choose a floor">
        {[4, 3, 2, 1].map(f => (
          <button key={f} type="button" aria-pressed={f === floor} onClick={() => setFloor(f)}>
            <strong>Floor {f}</strong>
            <span className={styles.plan}>
              {onFloor(f).map(unit => (
                <span key={unit.id} style={{ flex: unit.area }} className={unit.expiry ? undefined : styles.empty}>
                  {unit.id}
                  {!unit.expiry && <span className="sr-only"> vacant</span>}
                </span>
              ))}
            </span>
          </button>
        ))}
      </div>
      <output className="field-result">Floor {floor} · {dollars(sumRent(units))} per year · {comma(empty)} sq ft vacant</output>
      <Units caption={`Floor ${floor} · ${comma(sumArea(units))} sq ft`} units={units} />
      <p className={styles.hint}>Across all four floors, contracted rent totals {dollars(sumRent(suites))} a year on {comma(sumArea(suites))} sq ft of space.</p>
    </>
  );
}

export function Downtime() {
  const [days, setDays] = useState(45);
  const { months, resume } = vacancy(days);
  return (
    <>
      <p>The lease ends on December 31, 2026. Move the slider to change how long the suite sits empty.</p>
      <label>Days without rent · {days}
        <input className={styles.slider} type="range" min={0} max={365} step={1} value={days} onChange={e => setDays(e.target.valueAsNumber)} />
      </label>
      <div className={styles.steps}>
        <button type="button" disabled={days === 0} onClick={() => setDays(days - 1)}>One day earlier</button>
        <button type="button" disabled={days === 365} onClick={() => setDays(days + 1)}>One day later</button>
      </div>
      <output className="field-result">Rent resumes {resume}</output>
      <h3>Unpaid days in 2027</h3>
      <ul className={styles.months}>
        {months.map(({ name, length, empty }) => (
          <li key={name}>
            <strong>{name}</strong>
            <span className={styles.track} aria-hidden="true">
              <span className={styles.empty} style={{ width: `${empty * 100 / length}%` }} />
            </span>
            <span>{empty} of {length}</span>
          </li>
        ))}
      </ul>
      <p>The shaded part of each month shows the days before rent starts. At $100 a day, the gap costs {dollars(days * 100)} in missed rent.</p>
    </>
  );
}

export function Draws() {
  const [start, setStart] = useState(2);
  const [weeks, setWeeks] = useState(6);
  const stages = schedule(start, weeks);
  const shifted = stages.reduce((sum, row) => sum + (row.planned !== row.revised ? row.amount : 0), 0);
  const last = stages[stages.length - 1];
  return (
    <>
      <p>The builder draws part of a $2 million budget at each milestone. A delay shifts that payment and every payment after it.</p>
      <div className="field-row">
        <label className={styles.choice}>Delay starts with
          <select value={start} onChange={e => setStart(Number(e.target.value))}>
            {stages.map(({ name }, index) => <option key={name} value={index}>{name}</option>)}
          </select>
        </label>
        <label>Weeks late · {weeks}
          <input className={styles.slider} type="range" min={0} max={20} step={1} value={weeks} onChange={e => setWeeks(e.target.valueAsNumber)} />
        </label>
      </div>
      <output className="field-result">
        {shifted ? `${dollars(shifted)} moves later.` : "All draws stay on schedule."} Final draw on {dateLabel(last.revised)}.
      </output>
      <ol className={styles.timeline}>
        {stages.map(({ name, amount, planned, revised }) => (
          <li key={name}>
            <div className={styles.pair}><strong>{name}</strong><strong>{dollars(amount)}</strong></div>
            {planned === revised ? <span>{dateLabel(planned)} · On time</span> : (
              <span>From {dateLabel(planned)} to {dateLabel(revised)}</span>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}
