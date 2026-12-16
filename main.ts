import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
const rows = JSON.parse(readFileSync(inDir + '/' + name, 'utf8'));

const colIndex = Object.create(null);
const colNames = [];
const flatRows = new Array(rows.length);
const quoteRe = /[",\n\r]/;

function quote(s) {
  return s !== '' && quoteRe.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

// Cells are stored already CSV-quoted: numbers and booleans can never hold
// a comma, quote or newline, so only strings and arrays pay the quote test,
// and the output loops below never re-test a cell.

function walk(obj, prefix, out) {
  const keys = Object.keys(obj);
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const v = obj[k];
    const path = prefix === '' ? k : prefix + '.' + k;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      walk(v, path, out);
    } else {
      let idx = colIndex[path];
      if (idx === undefined) {
        idx = colNames.length;
        colIndex[path] = idx;
        colNames.push(path);
      }
      const t = typeof v;
      out.push(idx, v === null ? '' : t === 'string' ? quote(v) : t === 'object' ? quote(JSON.stringify(v)) : '' + v);
    }
  }
}

for (let r = 0; r < rows.length; r++) {
  const out = [];
  walk(rows[r], '', out);
  flatRows[r] = out;
}
// Column order is fixed only after every row has been seen, so cells are
// stored as index pairs first and placed into sorted order afterwards.

// Sort in place: colIndex still maps each name to its first-seen index, so
// no copy of the column list is needed to build the position map.
const sorted = colNames.sort();
const pos = new Int32Array(colNames.length);
for (let i = 0; i < sorted.length; i++) pos[colIndex[sorted[i]]] = i;

const parts = new Array(flatRows.length + 1);
const header = new Array(sorted.length);
for (let i = 0; i < sorted.length; i++) header[i] = quote(sorted[i]);
parts[0] = header.join(',');

const n = colNames.length;
for (let r = 0; r < flatRows.length; r++) {
  const out = flatRows[r];
  const k = out.length / 2;
  if (k * 4 >= n || k > 128) {
    // Dense row: placing into a full cells array beats sorting the pairs.
    const cells = new Array(n).fill('');
    for (let i = 0; i < out.length; i += 2) {
      cells[pos[out[i]]] = out[i + 1];
    }
    parts[r + 1] = cells.join(',');
    continue;
  }
  // Sparse row: sort the few pairs by sorted-column position (insertion
  // sort on the flat pair array) and emit comma runs for the empty span,
  // instead of allocating and joining an n-wide array of empty strings.
  for (let i = 0; i < out.length; i += 2) out[i] = pos[out[i]];
  for (let i = 2; i < out.length; i += 2) {
    const p = out[i];
    const v = out[i + 1];
    let j = i - 2;
    while (j >= 0 && out[j] > p) {
      out[j + 2] = out[j];
      out[j + 3] = out[j + 1];
      j -= 2;
    }
    out[j + 2] = p;
    out[j + 3] = v;
  }
  if (k === 0) {
    // A row with no values is n-1 commas (empty when there are no columns).
    parts[r + 1] = ','.repeat(Math.max(n - 1, 0));
    continue;
  }
  let line = ','.repeat(out[0]) + out[1];
  let prev = out[0];
  for (let i = 2; i < out.length; i += 2) {
    line += ','.repeat(out[i] - prev) + out[i + 1];
    prev = out[i];
  }
  // Trailing empty cells: n-1-prev commas after the last value.
  parts[r + 1] = line + ','.repeat(n - 1 - prev);
}

writeFileSync(outDir + '/' + name.replace(/\.in$/, '.out'), parts.join('\n') + '\n');
