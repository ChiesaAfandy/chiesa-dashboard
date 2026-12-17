#!/usr/bin/env node
// Doc check (compass §12): are the docs in shape?
// Run from anywhere:  node app/tools/pc/doc-check.cjs   (since 13 Dec the docs live in the repo, app/docs)
// It changes nothing. Exit code 1 when something is behind, so a pull request can't be reported ready.
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..'); // the repo (app/)
const project = path.resolve(root, '..'); // the project folder: design/, archive/, references/ stay outside git
// Reports moved out of the project on 13 Dec, next to the journal (not in git: screenshots of the screen).
const reportsFile = process.env.DASHBOARD_REPORTS || path.resolve(project, '..', '..', 'Dashboard', 'Reports', 'REPORTS.md');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const exists = (p) => fs.existsSync(path.join(root, p));
const problems = [];
const notes = [];

const version = JSON.parse(read('package.json')).version;

// 1. The living docs. (Until 17 Dec each had to say which app version it matched; git shows that now, foundation 3b.)
const docs = ['docs/README.md', 'docs/foundation.md', ...fs.readdirSync(path.join(root, 'docs')).filter((f) => /^\d\d-.*\.md$/.test(f)).map((f) => `docs/${f}`)];

// 2. The version is written up where versions are kept.
if (!new RegExp(`^## ${version.replace(/\./g, '\\.')}\\b`, 'm').test(read('CHANGELOG.md'))) problems.push(`CHANGELOG.md: no "## ${version}" heading`);
const firstEntry = (read('docs/BUILD-LOG.md').match(/^## .*$/m) || [''])[0];
if (!firstEntry.includes(version)) problems.push(`docs/BUILD-LOG.md: the newest entry ("${firstEntry.slice(3, 60)}") doesn't name ${version}`);

// 3. Only open reports in REPORTS.md.
if (fs.existsSync(reportsFile)) {
  const reports = fs.readFileSync(reportsFile, 'utf8');
  const done = (reports.match(/^- \[x\]/gim) || []).length;
  if (done) problems.push(`${reportsFile}: ${done} finished report(s) still there (move them to done/<month>.md beside it)`);
  notes.push(`${(reports.match(/^- \[ \]/gm) || []).length} open report(s)`);
} else notes.push('reports file not found (set DASHBOARD_REPORTS)');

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

// 3d. Every decision file is named in the index line of 06's decision log (the line that lists them all; a row's Supersedes column doesn't count), and a "superseded by NNNN" status names a decision that exists (17 Dec).
{
  const files = fs.existsSync(path.join(root, 'docs/decisions')) ? fs.readdirSync(path.join(root, 'docs/decisions')).filter((f) => /^\d{4}-.*\.md$/.test(f)) : [];
  const numbers = new Set(files.map((f) => f.slice(0, 4)));
  const log = (read('docs/06-history.md').split(/^## Decision log$/m)[1] || '').split(/^## /m)[0];
  const index = log.split('\n').find((l) => l.startsWith('_') && l.includes('docs/decisions/')) || '';
  for (const f of files) {
    const n = f.slice(0, 4);
    if (!new RegExp(`\\b${n}\\b`).test(index)) problems.push(`docs/06: the decision log's index line doesn't name decision ${n} (docs/decisions/${f})`);
    const status = (read(`docs/decisions/${f}`).split('\n').find((l) => l.startsWith('- ')) || '');
    for (const [, m] of status.matchAll(/superseded by (\d{4})/gi)) if (!numbers.has(m)) problems.push(`docs/decisions/${f}: "superseded by ${m}" names no decision file`);
  }
}

// 4. Paths named in the docs exist. Only clear project paths in backticks are checked.
const tops = ['docs', 'src', 'tests', 'tools', 'src-tauri', 'app', 'design', 'archive', 'references'];
const outside = ['design', 'archive', 'references']; // checked in the project folder, outside the repo
const here = Object.fromEntries(outside.map((t) => [t, fs.existsSync(path.join(project, t))])); // false in a cloud clone: those paths can't be checked there
if (!Object.values(here).some(Boolean)) notes.push('project folder not here: paths in design/, archive/, references/ not checked');
const decisionDocs = fs.existsSync(path.join(root, 'docs/decisions')) ? fs.readdirSync(path.join(root, 'docs/decisions')).filter((f) => f.endsWith('.md')).map((f) => `docs/decisions/${f}`) : [];
for (const doc of [...docs, ...decisionDocs]) {
  // 06's day-by-day history names files removed since, on purpose: only its decision log (the index of docs/decisions/) is checked.
  const text = doc === 'docs/06-history.md' ? (read(doc).split(/^## Decision log$/m)[1] || '').split(/^## /m)[0] : read(doc);
  for (const [, raw] of text.matchAll(/`([^`\s]+)`/g)) {
    let p = raw.replace(/[),.:;]+$/, '').replace(/^\.\.\//, '');
    if (/[<>*{}…|–]|\.\.\.|^\.\//.test(p)) continue; // patterns and placeholders
    if (/^(reviews|decisions|specs)\/|^\d\d-[a-z-]+\.md$|^foundation\.md$/.test(p)) p = `docs/${p}`;
    if (p.startsWith('app/')) p = p.slice(4);
    if (!tops.some((t) => p === t || p.startsWith(`${t}/`))) continue;
    if (p.endsWith('/')) p = p.slice(0, -1);
    const isOutside = outside.some((t) => p === t || p.startsWith(`${t}/`));
    if (isOutside && !here[p.split('/')[0]]) continue;
    const there = isOutside ? fs.existsSync(path.join(project, p)) : exists(p);
    if (!there) problems.push(`${doc}: names \`${raw}\`, which doesn't exist`);
  }
}

// 4b. Specs written since 10 Dec list their words on screen (the template: docs/specs/_template.md).
for (const f of fs.existsSync(path.join(root, 'docs/specs')) ? fs.readdirSync(path.join(root, 'docs/specs')) : []) {
  if (/^\d{4}-\d\d-\d\d-/.test(f) && f.slice(0, 10) >= '2026-12-10' && !/^## Words on screen$/m.test(read(`docs/specs/${f}`))) problems.push(`docs/specs/${f}: no "## Words on screen" section (see docs/specs/_template.md)`);
}

// 4c. Docs that can't be written (10 Dec: R12 was read-only and a change couldn't update it). Only a warning.
const readOnly = [...docs, ...fs.readdirSync(path.join(root, 'docs/reviews')).map((f) => `docs/reviews/${f}`)]
  .filter((f) => { try { fs.accessSync(path.join(root, f), fs.constants.W_OK); return false; } catch { return true; } });
if (readOnly.length) notes.push(`⚠ read-only, can't be updated: ${readOnly.join(', ')}`);

console.log(`App ${version} · ${docs.length} docs · ${notes.join(' · ')}`);
if (!problems.length) {
  console.log('All docs match.');
} else {
  console.log(`${problems.length} to fix:`);
  for (const p of problems) console.log(`  - ${p}`);
  process.exitCode = 1;
}
