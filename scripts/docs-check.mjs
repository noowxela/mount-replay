// Agent-facing markdown hygiene: CLAUDE.md points at AGENTS.md, relative links resolve,
// archived SDDs stay out of the default path, and current docs do not describe the old Borneo inset as live.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const skipDir = new Set(['.git', 'node_modules', 'dist', 'dist-base', 'shots', 'shots-base']);
let bad = 0;
const fail = (msg) => { console.log(msg); bad++; };

const agents = readFileSync(join(root, 'AGENTS.md'), 'utf8');
const claude = readFileSync(join(root, 'CLAUDE.md'), 'utf8');
if (claude === agents) fail('docs: CLAUDE.md is a duplicate of AGENTS.md; keep a one-line pointer');
if (!/AGENTS\.md/.test(claude)) fail('docs: CLAUDE.md must point to AGENTS.md');
if (claude.length > 200) fail('docs: CLAUDE.md should stay a short pointer');

if (existsSync(join(root, 'docs/sdd'))) fail('docs: move implemented SDDs to docs/archive/sdd/');
if (!existsSync(join(root, 'docs/archive/sdd/INDEX.md'))) fail('docs: missing docs/archive/sdd/INDEX.md');
if (!existsSync(join(root, 'docs/decisions.md'))) fail('docs: missing docs/decisions.md');

const liveDocs = ['README.md', 'AGENTS.md', 'DESIGN.md', 'docs/architecture.md', 'docs/risks.md', 'docs/todo.md', 'docs/decisions.md'];
for (const rel of liveDocs) {
  const text = readFileSync(join(root, rel), 'utf8');
  if (/Borneo inset|inset\.json|Borneo outline|Borneo SVG/i.test(text)) fail(`docs: ${rel} still describes the unused Borneo inset`);
}

const mdFiles = [];
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    if (skipDir.has(name)) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (name.endsWith('.md')) mdFiles.push(p);
  }
};
walk(root);

const linkRe = /\[[^\]]*]\(([^)]+)\)/g;
for (const file of mdFiles) {
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(linkRe)) {
    let href = m[1].trim();
    if (!href || href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('#')) continue;
    href = href.split('#')[0].split('?')[0];
    if (!href) continue;
    const target = normalize(join(dirname(file), href));
    if (!existsSync(target)) fail(`docs: broken link in ${file.slice(root.length)} -> ${m[1]}`);
  }
}

console.log(bad ? `docs: ${bad} problem(s)` : `docs OK: ${mdFiles.length} markdown files`);
process.exit(bad ? 1 : 0);
