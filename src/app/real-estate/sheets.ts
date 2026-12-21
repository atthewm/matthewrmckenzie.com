type Cell = { name: string; value: string; unit: string };
type Sheet = Map<string, Cell>;
type Difference = { name: string; reason: string; before?: Cell; after?: Cell };

export const sheetLimit = 128 * 1024;

function splitLine(row: string, delimiter: string) {
  const cells: string[] = [];
  let value = "";
  let quoted = false;
  let closed = false;
  for (let i = 0; i < row.length; i++) {
    const c = row[i];
    if (c === '"') {
      if (quoted && row[i + 1] === '"') {
        value += '"';
        i++;
      } else if (quoted) {
        quoted = false;
        closed = true;
      } else if (!closed && value.trim() === "") {
        quoted = true;
      } else return [];
    } else if (c === delimiter && !quoted) {
      cells.push(value.trim());
      value = "";
      closed = false;
    } else if (closed && c.trim()) return [];
    else value += c;
  }
  return quoted ? [] : [...cells, value.trim()];
}

export function parseSheet(text: string): { rows: Sheet } | { error: string } {
  const rows: Sheet = new Map();
  if (text.length > sheetLimit) return { error: "Use a sheet under 128 KB." };
  const lines = text.replace(/^\uFEFF/, "").split(/\r\n?|\n/);
  const first = lines.findIndex(line => line.trim().length > 0);
  if (first === -1) return { error: "Add at least one input." };
  const delimiter = lines[first].includes("\t") ? "\t" : ",";
  for (let i = first; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const cells = splitLine(lines[i], delimiter);
    const row = `Row ${i + 1}`;
    if (cells.length !== 3 || cells.some(cell => !cell)) {
      return { error: `${row} needs an input name, a value and a unit.` };
    }
    const [name, raw, unit] = cells;
    if (i === first && cells.join(",").toLowerCase() === "input,value,unit") continue;
    const key = name.toLowerCase();
    if (rows.has(key)) return { error: `${row} repeats an input name. Give each row its own name.` };
    if (rows.size >= 200) return { error: "Use up to 200 inputs per sheet." };
    if (name.length > 100 || unit.length > 50) return { error: `Shorten the name or unit on row ${i + 1}.` };
    if (!/^[+-]?(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?|\.\d+)$/.test(raw)) {
      return { error: `Use a number in the middle column on row ${i + 1}. Put the unit last.` };
    }
    // Compare the entered decimals exactly, even beyond floating-point precision.
    const numeric = raw.replaceAll(",", "");
    if (numeric.length > 80 || Math.abs(Number(numeric)) > Number.MAX_SAFE_INTEGER) {
      return { error: `The number on row ${i + 1} is out of range.` };
    }
    const [whole, frac = ""] = numeric.replace(/^[+-]/, "").split(".");
    const integer = whole.replace(/^0+/, "") || "0";
    const fraction = frac.replace(/0+$/, "");
    const sign = numeric.startsWith("-") && (integer !== "0" || fraction) ? "-" : "";
    const value = sign + integer + (fraction ? "." + fraction : "");
    rows.set(key, { name, value, unit });
  }
  return rows.size ? { rows } : { error: "Add at least one input below the header." };
}

export function differences(original: Sheet, revision: Sheet) {
  const changes: Difference[] = [];
  for (const key of new Set([...original.keys(), ...revision.keys()])) {
    const before = original.get(key);
    const after = revision.get(key);
    if (!before && after) changes.push({ name: after.name, reason: "Added", after });
    else if (before && !after) changes.push({ name: before.name, reason: "Removed", before });
    else if (before && after && (before.unit !== after.unit || before.value !== after.value)) {
      const reason = before.unit !== after.unit ? "Check units" : "Value changed";
      changes.push({ name: after.name, reason, before, after });
    }
  }
  return changes;
}
