"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { differences, parseSheet, sheetLimit } from "./sheets";
import styles from "./estate.module.css";

const original = "Input,Value,Unit\nArea,40000,sq ft\nRent,36,USD/sq ft/year\nOccupancy,87.5,%\nCap rate,5,%";
const revision = "Input,Value,Unit\nArea,40000,sq ft\nRent,3,USD/sq ft/month\nOccupancy,90,%\nCap rate,5,%";

function Assumptions({ title, value, setText, error }: {
  title: string; value: string; setText: (text: string) => void; error?: string;
}) {
  const [notice, setNotice] = useState("");
  const version = useRef(0);

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
    event.currentTarget.value = "";
    const id = ++version.current;
    if (file.size > sheetLimit || !/\.(csv|tsv)$/i.test(file.name)) {
      setNotice("Choose a CSV or TSV file up to 128 KB. The previous inputs remain below.");
      return;
    }
    setNotice("Reading file…");
    try {
      const text = await file.text();
      if (id !== version.current) return;
      setText(text);
      setNotice("Loaded into the sheet below.");
    } catch {
      if (id === version.current) setNotice("Could not read the file. Paste the values below instead.");
    }
  }

  return (
    <div className={styles.sheet}>
      <label>{title} file
        <input type="file" accept=".csv,.tsv" onChange={choose} />
      </label>
      {notice && <p role="status">{notice}</p>}
      <label>{title} sheet
        <textarea rows={6} spellCheck={false} value={value} autoComplete="off"
          aria-invalid={Boolean(error)} aria-describedby={error ? title + "-error" : undefined}
          onChange={e => {
            version.current++;
            setNotice("");
            setText(e.target.value);
          }} />
      </label>
      {error && <p id={title + "-error"} role="status">{error}</p>}
    </div>
  );
}

export function Compare() {
  const [left, setLeft] = useState(original);
  const [right, setRight] = useState(revision);
  const before = parseSheet(left);
  const after = parseSheet(right);
  const changes = "rows" in before && "rows" in after ? differences(before.rows, after.rows) : null;
  const mismatches = changes?.filter(row => row.reason === "Check units").length;
  return (
    <>
      <p>Paste three columns or open two CSV or TSV files. Each row needs a name, a number and a unit. Keep one input per line. Files stay on this device.</p>
      <div className={styles.sheets}>
        <Assumptions title="Original" value={left} setText={setLeft} error={"error" in before ? before.error : undefined} />
        <Assumptions title="Revised" value={right} setText={setRight} error={"error" in after ? after.error : undefined} />
      </div>
      {changes && (
        <>
          <output className="field-result">
            {changes.length ? `${changes.length} changed ${changes.length === 1 ? "row" : "rows"}` : "Both sheets match."}
            {mismatches ? ` · ${mismatches} unit ${mismatches === 1 ? "mismatch" : "mismatches"}` : ""}
          </output>
          {changes.length > 0 && (
            <table className={styles.table}>
              <caption>Changed inputs only</caption>
              <thead><tr><th scope="col">Input</th><th scope="col">Original</th><th scope="col">Revised</th></tr></thead>
              <tbody>
                {changes.map(({ name, reason, before, after }) => (
                  <tr key={name}>
                    <th scope="row">{name}<span className={styles.hint}>{reason}</span></th>
                    <td>{before ? `${before.value} ${before.unit}` : "Absent"}</td>
                    <td>{after ? `${after.value} ${after.unit}` : "Absent"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className={styles.hint}>Names match regardless of case. Units must match exactly. A monthly rent and an annual rent can mean the same thing even when the numbers differ.</p>
        </>
      )}
    </>
  );
}
