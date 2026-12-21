"use client";

import { useId, useState } from "react";
import { baseline, baseValue, bridge, cents, change, comma, dollars, operand, quote, rankScenarios, rateLabel } from "./model";
import styles from "./estate.module.css";

type NumberProps = {
  label: string;
  value: number;
  set: (value: number) => void;
  min?: number;
  max?: number;
};

function NumberField({ label, value, set, min = 0.01, max = 1_000_000_000 }: NumberProps) {
  const hint = useId();
  const invalid = !(value >= min && value <= max);
  return (
    <div className={styles.number}>
      <label htmlFor={hint + "-field"}>{label}</label>
      <input id={hint + "-field"} aria-describedby={invalid ? hint : undefined} type="number" inputMode="decimal" min={min} max={max} step="any"
        aria-invalid={invalid} value={Number.isFinite(value) ? value : ""}
        onChange={event => set(event.currentTarget.valueAsNumber)} />
      {invalid && <span id={hint} className={styles.hint} role="status">Enter {comma(min)} to {comma(max)}.</span>}
    </div>
  );
}

function RateField(props: NumberProps) {
  return <NumberField {...props} max={100} />;
}

function IncomeMath({ income, rate }: { income: number; rate: number }) {
  return <span>{operand(income)} ÷ {comma(rate)}%</span>;
}

export function Value() {
  const [start, setStart] = useState(baseline.rent - baseline.costs);
  const [end, setEnd] = useState(675_000);
  const [entry, setEntry] = useState(baseline.rate);
  const [exit, setExit] = useState(5.4);
  const result = bridge(start, end, entry, exit);
  const rows = result ? [
    { title: "At purchase", income: start, rate: entry, value: result.initial },
    { title: "Income changes", income: end, rate: entry, value: result.interim, delta: result.income },
    { title: "Rate changes", income: end, rate: exit, value: result.final, delta: result.rate },
  ] : [];
  const highest = Math.max(1, ...rows.map(row => row.value));

  return (
    <>
      <p>What happens when net operating income grows and the cap rate rises too? Try changing either one.</p>
      <div className={styles.values}>
        <NumberField label="Start income ($/year)" value={start} set={setStart} />
        <RateField label="Entry cap rate (%)" value={entry} set={setEntry} />
      </div>
      <div className={styles.values}>
        <NumberField label="End income ($/year)" value={end} set={setEnd} />
        <RateField label="Exit cap rate (%)" value={exit} set={setExit} />
      </div>
      {result && (
        <>
          <output className="field-result">Net change {change(result.net)}</output>
          <ol className={styles.ledger} aria-label="Value at each step">
            {rows.map(row => (
              <li key={row.title}>
                <div className={styles.pair}><strong>{row.title}</strong><strong>{dollars(row.value)}</strong></div>
                <div aria-hidden="true" className={styles.track}>
                  <div style={{ width: `${100 * row.value / highest}%` }} />
                </div>
                <div className={styles.pair}>
                  <IncomeMath income={row.income} rate={row.rate} />
                  {row.delta !== undefined && <span>{change(row.delta)}</span>}
                </div>
              </li>
            ))}
          </ol>
          <p className={styles.hint}>This example divides annual net operating income by the cap rate. The middle step keeps the entry rate fixed. Values round to the nearest dollar.</p>
        </>
      )}
    </>
  );
}

export function Rent() {
  const [amount, setAmount] = useState(36);
  const [period, setPeriod] = useState<"month" | "year">("year");
  const [area, setArea] = useState(2_500);
  const result = quote(amount, period, area);
  const other = period === "year" ? "month" : "year";
  return (
    <>
      <p>Is that quote monthly or annual? Check the rate for one square foot, then the rent for the entire suite.</p>
      <div className="field-row">
        <NumberField label="Quote ($ per sq ft)" set={setAmount} value={amount} max={100_000} />
        <label className={styles.choice}>Quoted per
          <select value={period} onChange={e => setPeriod(e.target.value === "year" ? "year" : "month")}>
            <option value="year">Year</option>
            <option value="month">Month</option>
          </select>
        </label>
      </div>
      <NumberField label="Suite area (sq ft)" set={setArea} value={area} max={10_000_000} />
      {result && (
        <>
          <output className="field-result">{rateLabel(result[other])} per sq ft per {other}</output>
          <table className={styles.table}>
            <caption>Base rent for {comma(area)} sq ft</caption>
            <thead><tr><th scope="col">Period</th><th scope="col">Per sq ft</th><th scope="col">Full suite</th></tr></thead>
            <tbody>
              <tr><th scope="row">1 month</th><td>{rateLabel(result.month)}</td><td>{cents(result.monthlyTotal)}</td></tr>
              <tr><th scope="row">1 year</th><td>{rateLabel(result.year)}</td><td>{cents(result.annualTotal)}</td></tr>
            </tbody>
          </table>
          <p className={styles.hint}>One year covers 12 months. Rates show up to eight decimal places. Totals use the full rate before rounding to cents. Operating charges are separate.</p>
        </>
      )}
    </>
  );
}

export function Sensitivity() {
  const [rent, setRent] = useState(1_050_000);
  const [costs, setCosts] = useState(415_000);
  const [rate, setRate] = useState(5.25);
  const ranked = rankScenarios(rent, costs, rate);
  return (
    <>
      <p>The building collects {dollars(baseline.rent)} in annual rent and costs {dollars(baseline.costs)} a year to operate. At a {baseline.rate}% cap rate, the starting value is {dollars(baseValue)}.</p>
      <h3>Try three changes independently</h3>
      <div className="field-row">
        <NumberField label="Collected rent ($/year)" value={rent} set={setRent} min={baseline.costs + 0.01} />
        <NumberField label="Operating costs ($/year)" value={costs} set={setCosts} min={0} max={baseline.rent - 0.01} />
        <RateField label="Cap rate (%)" value={rate} set={setRate} />
      </div>
      {ranked && (
        <>
          <h3>Largest dollar effect first</h3>
          <ol className={styles.ledger} aria-live="polite">
            {ranked.map(({ label, income, rate: cap, delta, value }, index) => (
              <li key={label}>
                <div className={styles.pair}><strong>{index + 1}. {label}</strong><strong>{change(delta)}</strong></div>
                <div className={styles.pair}><IncomeMath income={income} rate={cap} /><span>= {dollars(value)}</span></div>
              </li>
            ))}
          </ol>
          <p className={styles.hint}>Each row changes one input. Subtract costs from rent, then divide by the cap rate. The change compares that result with the starting value.</p>
        </>
      )}
    </>
  );
}
