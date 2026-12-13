#!/usr/bin/env node
// Doc check (compass §12): are the docs up to date with the app?
// Run from the project folder:  node tools/doc-check.cjs
// It changes nothing. Exit code 1 when something is behind, so a delivery can't be reported done.
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(root, p));
const problems = [];
const notes = [];

const version = JSON.parse(read('app/package.json')).version;

// 1. Every doc says which app version it matches, near the top.
const docs = ['README.md', ...fs.readdirSync(path.join(root, 'docs')).filter((f) => /^\d\d-.*\.md$/.test(f)).map((f) => `docs/${f}`)];
for (const doc of docs) {
  const head = read(doc).split('\n').slice(0, 6).join('\n');
  const m = /Matches app (\d+\.\d+\.\d+)/.exec(head);
  if (!m) problems.push(`${doc}: no "Matches app x.y.z" line near the top`);
  else if (m[1] !== version) problems.push(`${doc}: matches ${m[1]}, the app is ${version} (update it, or check it and move its line)`);
}

// 2. The version is written up where versions are kept.
if (!new RegExp(`^## ${version.replace(/\./g, '\\.')}\\b`, 'm').test(read('app/CHANGELOG.md'))) problems.push(`app/CHANGELOG.md: no "## ${version}" heading`);
const firstEntry = (read('app/docs/BUILD-LOG.md').match(/^## .*$/m) || [''])[0];
if (!firstEntry.includes(version)) problems.push(`app/docs/BUILD-LOG.md: the newest entry ("${firstEntry.slice(3, 60)}") doesn't name ${version}`);

// 3. Only open reports in REPORTS.md.
const done = (read('feedback/REPORTS.md').match(/^- \[x\]/gim) || []).length;
if (done) problems.push(`feedback/REPORTS.md: ${done} finished report(s) still there (move them to feedback/done/<month>.md)`);
const open = (read('feedback/REPORTS.md').match(/^- \[ \]/gm) || []).length;
notes.push(`${open} open report(s)`);

// 3b. 07 is the one list (compass §12): its five sections, exactly one item in Now.
const plan = read('docs/07-status-and-next.md');
for (const sec of ['Now', 'Next', 'Later', 'Not now', 'Dropped']) if (!new RegExp(`^### ${sec}$`, 'm').test(plan)) problems.push(`docs/07: the list has no "### ${sec}" section`);
const nowRows = ((plan.split(/^### Now$/m)[1] || '').split(/^### /m)[0].match(/^\| (?!Item|---)/gm) || []).length;
if (nowRows !== 1) problems.push(`docs/07: Now should hold exactly one item (it holds ${nowRows})`);
notes.push(`Now: ${nowRows} item`);

// 3c. Reviews keep no leftover lists: a "later / to decide" line must say its items moved to 07.
for (const f of fs.readdirSync(path.join(root, 'docs/reviews'))) {
  read(`docs/reviews/${f}`).split('\n').forEach((line, i) => {
    if (/(\*\*Still later:?\*\*|^Later:|\bLater: |\bto decide\b|\bleft for later\b)/i.test(line) && !/moved to `?07`?/i.test(line)) problems.push(`docs/reviews/${f}:${i + 1}: a leftover line not moved to 07's list`);
  });
}

// 4. Paths named in the docs exist. Only clear project paths in backticks are checked.
const tops = ['docs', 'app', 'feedback', 'tools', 'design', 'archive', 'references'];
for (const doc of docs) {
  const text = read(doc);
  for (const [, raw] of text.matchAll(/`([^`\s]+)`/g)) {
    let p = raw.replace(/[),.:;]+$/, '').replace(/^\.\.\//, '');
    if (/[<>*{}…|–]|\.\.\.|^\.\//.test(p)) continue; // patterns and placeholders
    if (/^reviews\/|^\d\d-[a-z-]+\.md$/.test(p)) p = `docs/${p}`;
    else if (/^(src|tests|tools|docs)\//.test(p) && !exists(p) && exists(`app/${p}`)) p = `app/${p}`;
    if (!tops.some((t) => p === t || p.startsWith(`${t}/`))) continue;
    if (p.endsWith('/')) p = p.slice(0, -1);
    if (!exists(p)) problems.push(`${doc}: names \`${raw}\`, which doesn't exist`);
  }
}

// 4b. Specs written since 10 Dec list their words on screen (the template: docs/specs/_template.md).
for (const f of fs.existsSync(path.join(root, 'docs/specs')) ? fs.readdirSync(path.join(root, 'docs/specs')) : []) {
  if (/^\d{4}-\d\d-\d\d-/.test(f) && f.slice(0, 10) >= '2026-12-10' && !/^## Words on screen$/m.test(read(`docs/specs/${f}`))) problems.push(`docs/specs/${f}: no "## Words on screen" section (see docs/specs/_template.md)`);
}

// 4c. Docs that can't be written (10 Dec: R12 was read-only and a delivery couldn't update it). Only a warning.
const readOnly = [...docs, ...fs.readdirSync(path.join(root, 'docs/reviews')).map((f) => `docs/reviews/${f}`)]
  .filter((f) => { try { fs.accessSync(path.join(root, f), fs.constants.W_OK); return false; } catch { return true; } });
if (readOnly.length) notes.push(`⚠ read-only, a delivery can't update: ${readOnly.join(', ')}`);

console.log(`App ${version} · ${docs.length} docs · ${notes.join(' · ')}`);
if (!problems.length) {
  console.log('All docs match.');
} else {
  console.log(`${problems.length} to fix:`);
  for (const p of problems) console.log(`  - ${p}`);
  process.exitCode = 1;
}
