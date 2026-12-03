// Sum scene durations per book in reel.js and flag reels outside the 55–60 s target.
// Usage (from the repo root): node .claude/skills/book-reel/scripts/duration.mjs [ARRAY_NAME ...]
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../../..');
const src = readFileSync(resolve(root, 'reel.js'), 'utf8');

const map = src.match(/const BOOKS = \{([^}]*)\}/);
if (!map) { console.error('BOOKS map not found in reel.js'); process.exit(1); }
const books = [...map[1].matchAll(/(?:'([^']+)'|(\w+)):\s*(\w+)/g)].map((m) => ({ key: m[1] || m[2], arr: m[3] }));

const wanted = process.argv.slice(2);
const engine = src.indexOf('/* ---------- engine');
let bad = 0;
for (const { key, arr } of books) {
  if (wanted.length && !wanted.includes(arr) && !wanted.includes(key)) continue;
  const start = src.indexOf(`const ${arr} = [`);
  if (start < 0) { console.log(`${key}: array ${arr} not found`); bad++; continue; }
  // the block ends at the next book array or the engine
  const next = books.map((b) => src.indexOf(`const ${b.arr} = [`)).filter((i) => i > start);
  const end = Math.min(engine, ...next);
  const durs = [...src.slice(start, end).matchAll(/^\s{6}dur: ([\d.]+)/gm)].map((m) => +m[1]);
  const total = durs.reduce((a, b) => a + b, 0);
  const flag = total >= 60 ? '  ✗ over 60 s' : total < 55 ? '  ! under 55 s' : '';
  if (total >= 60) bad++;
  console.log(`${key.padEnd(22)} ${String(durs.length).padStart(2)} scenes  ${total.toFixed(1).padStart(5)} s${flag}`);
}
process.exit(bad ? 1 : 0);
