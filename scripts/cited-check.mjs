// Partial check for "never invent numbers": the cited Wikipedia heights must appear in every language.
import { readFileSync } from 'node:fs';

const src = readFileSync(new URL('../src/i18n.ts', import.meta.url), 'utf8');
const readme = readFileSync(new URL('../README.md', import.meta.url), 'utf8');
const cited = ['1,866', '3,270', '4,095'];
const langs = [
  ['en', src.slice(src.indexOf('const en'), src.indexOf('const zh'))],
  ['zh', src.slice(src.indexOf('const zh'), src.indexOf('const ms'))],
  ['ms', src.slice(src.indexOf('const ms'))],
];
let bad = 0;
for (const n of cited) {
  if (!readme.includes(n) && !readme.includes(n.replace(',', ''))) { console.log(`cited: README missing ${n}`); bad++; }
  for (const [lang, body] of langs) {
    if (!body.includes(n) && !body.includes(n.replace(',', ''))) { console.log(`cited: ${lang} i18n missing ${n}`); bad++; }
  }
}
if (!/typical/i.test(src) || !src.includes('典型') || !src.includes('BIASA')) { console.log('cited: typical-itinerary label missing in a language'); bad++; }
console.log(bad ? `cited: ${bad} problem(s)` : 'cited OK: Wikipedia heights present in README and EN / zh / ms');
process.exit(bad ? 1 : 0);
