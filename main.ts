import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir)[0];
const rows = JSON.parse(readFileSync(inDir + '/' + name, 'utf8'));

const colIndex = Object.create(null);
const colNames = [];
const flatRows = new Array(rows.length);
const quoteRe = /[",\n\r]/;

function fmt(v) {
  if (v === null) return '';
  const t = typeof v;
  if (t === 'string') return v;
  if (t === 'object') return JSON.stringify(v);
  return '' + v;
}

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
      out.push(idx, fmt(v));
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

const sorted = colNames.slice().sort();
const pos = new Int32Array(colNames.length);
for (let i = 0; i < sorted.length; i++) pos[colIndex[sorted[i]]] = i;

function quote(s) {
  return s !== '' && quoteRe.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

const parts = new Array(flatRows.length + 1);
const header = new Array(sorted.length);
for (let i = 0; i < sorted.length; i++) header[i] = quote(sorted[i]);
parts[0] = header.join(',');

const n = colNames.length;
for (let r = 0; r < flatRows.length; r++) {
  const cells = new Array(n).fill('');
  const out = flatRows[r];
  for (let i = 0; i < out.length; i += 2) {
    cells[pos[out[i]]] = quote(out[i + 1]);
  }
  parts[r + 1] = cells.join(',');
}

writeFileSync(outDir + '/' + name.replace(/\.in$/, '.out'), parts.join('\n') + '\n');
