// Pulls the exam cutoff records out of the old minified bundle.
// Usage: node tools/extract-cutoffs.mjs <bundle.js> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';

const [, , bundlePath, outPath] = process.argv;
const src = readFileSync(bundlePath, 'utf8');
const first = src.indexOf('closing_rank_or_score');
if (first < 0) throw new Error('no cutoff data found');

// Walk back to the array's opening bracket: the "[" that starts a run of {year:...} objects.
let i = src.lastIndexOf('{year:', first);
let start = -1;
for (let j = i - 1; j >= 0; j--) {
  const c = src[j];
  if (c === '[') { start = j; break; }
  if (c !== ',' && c !== ' ' && c !== '\n') {
    // Preceded by another object: keep walking back over the previous {...}
    if (c === '}') {
      let depth = 0;
      for (; j >= 0; j--) {
        if (src[j] === '}') depth++;
        else if (src[j] === '{') { depth--; if (depth === 0) break; }
      }
      continue;
    }
    break;
  }
}
if (start < 0) throw new Error('array start not found');

// Bracket-balance forward, respecting strings and template literals.
let depth = 0, end = -1, q = null;
for (let k = start; k < src.length; k++) {
  const c = src[k];
  if (q) { if (c === '\\') { k++; continue; } if (c === q) q = null; continue; }
  if (c === '"' || c === "'" || c === '`') { q = c; continue; }
  if (c === '[' || c === '{') depth++;
  else if (c === ']' || c === '}') { depth--; if (depth === 0) { end = k + 1; break; } }
}
const literal = src.slice(start, end);
const data = new Function(`return ${literal}`)();
writeFileSync(outPath, JSON.stringify(data, null, 1));
const exams = {};
for (const r of data) exams[r.exam_id] = (exams[r.exam_id] ?? new Set()).add(r.year);
console.log(`wrote ${data.length} records`);
for (const [e, ys] of Object.entries(exams)) console.log(e, [...ys].sort().join(','));
