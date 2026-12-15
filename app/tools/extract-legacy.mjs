// One-off: pull the data literals out of the legacy deployed bundle (aarambh.sbs, Nov 2026 build).
// Usage: node tools/extract-legacy.mjs <bundle.js> <outDir>
import fs from 'node:fs';
import path from 'node:path';

const [, , bundlePath, outDir] = process.argv;
const js = fs.readFileSync(bundlePath, 'utf8');
fs.mkdirSync(outDir, { recursive: true });

// Return the balanced literal starting at js[start] ('[' or '{'), skipping strings/template literals.
function literalAt(start) {
  const open = js[start];
  const close = open === '[' ? ']' : '}';
  let depth = 0;
  const stack = []; // template-literal nesting
  for (let i = start; i < js.length; i++) {
    const c = js[i];
    if (c === '"' || c === "'") {
      for (i++; js[i] !== c; i++) if (js[i] === '\\') i++;
      continue;
    }
    if (c === '`') {
      for (i++; js[i] !== '`'; i++) {
        if (js[i] === '\\') i++;
        else if (js[i] === '$' && js[i + 1] === '{') throw new Error('template expression at ' + i);
      }
      continue;
    }
    if (c === '[' || c === '{') depth++;
    else if (c === ']' || c === '}') {
      depth--;
      if (depth === 0) return js.slice(start, i + 1);
    }
  }
  throw new Error('unbalanced');
}

// Find the literal assigned just before a marker, e.g. marker "{id:`pm-kisan`" inside "na=[{id:`pm-kisan`".
function literalContaining(marker) {
  const at = js.indexOf(marker);
  if (at < 0) throw new Error('marker not found: ' + marker);
  // walk back to the nearest "=[" or "={" that opens the enclosing top-level literal
  for (let i = at; i > 0; i--) {
    if ((js[i] === '[' || js[i] === '{') && js[i - 1] === '=') {
      const lit = literalAt(i);
      if (i + lit.length > at) return { name: js.slice(js.lastIndexOf(',', i) + 1, i - 1).replace(/^(var|let|const)\s+/, ''), lit };
    }
  }
  throw new Error('no enclosing literal for ' + marker);
}

const evalLit = (lit) => new Function(`return (${lit});`)();

const targets = {
  schemes: '{id:`pm-kisan`,slug:`pm-kisan-samman-nidhi`',
  i18n: 'en:{brand:`Aarambh`',
};
for (const [key, marker] of Object.entries(targets)) {
  try {
    const { name, lit } = literalContaining(marker);
    const val = evalLit(lit);
    fs.writeFileSync(path.join(outDir, key + '.json'), JSON.stringify(val, null, 2));
    console.log(key, 'from', name, Array.isArray(val) ? `${val.length} items` : `${Object.keys(val).length} keys`);
  } catch (e) {
    console.log(key, 'FAILED', e.message);
  }
}

// Report other large array-of-object literals so we can find documents/services/scholarships/exams.
const re = /([A-Za-z_$][\w$]{0,3})=\[\{id:`([^`]+)`/g;
let m;
while ((m = re.exec(js))) {
  try {
    const lit = literalAt(m.index + m[1].length + 1);
    const val = evalLit(lit);
    console.log('candidate', m[1], 'first id', m[2], 'len', val.length, 'keys', Object.keys(val[0]).slice(0, 8).join(','));
    fs.writeFileSync(path.join(outDir, `arr_${m[1]}_${m[2]}.json`), JSON.stringify(val, null, 2));
  } catch (e) {
    console.log('candidate', m[1], m[2], 'skip:', e.message);
  }
}
