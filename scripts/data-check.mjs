// Verify public/data against MANIFEST.sha256. --write regenerates the manifest from the files on disk.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = new URL('../public/data/', import.meta.url);
const manifestName = 'MANIFEST.sha256';
const files = readdirSync(dir).filter((f) => f !== manifestName).sort();
const hash = (name) => createHash('sha256').update(readFileSync(join(dir.pathname, name))).digest('hex');
const lines = files.map((f) => `${hash(f)}  ${f}`);

if (process.argv.includes('--write')) {
  writeFileSync(new URL(manifestName, dir), lines.join('\n') + '\n');
  console.log(`data: wrote ${manifestName} (${files.length} files)`);
  process.exit(0);
}

let bad = 0;
let expected;
try { expected = readFileSync(new URL(manifestName, dir), 'utf8').trim().split('\n').filter(Boolean); }
catch { console.log(`data: missing public/data/${manifestName}`); process.exit(1); }

const want = new Map(expected.map((line) => { const m = line.match(/^([0-9a-f]{64})  (.+)$/); return m ? [m[2], m[1]] : [line, '']; }));
for (const f of files) {
  if (!want.has(f)) { console.log(`data: ${f} is not in ${manifestName}`); bad++; continue; }
  if (want.get(f) !== hash(f)) { console.log(`data: ${f} hash mismatch (hand-edit or stale manifest)`); bad++; }
  want.delete(f);
}
for (const f of want.keys()) { console.log(`data: ${manifestName} lists missing file ${f}`); bad++; }
if (files.includes('inset.json')) { console.log('data: inset.json is unused after SDD 008; drop it'); bad++; }
console.log(bad ? `data: ${bad} problem(s)` : `data OK: ${files.length} files match ${manifestName}`);
process.exit(bad ? 1 : 0);
