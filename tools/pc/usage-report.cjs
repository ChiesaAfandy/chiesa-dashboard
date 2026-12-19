// The usage report (compass §10.6, the evidence gate; specs 2026-12-13-view-log.md rule 6 and
// 2026-12-19-dates-and-logs.md rule 7). Reads the event log (.dashboard/events, since 1.19.0) and the two logs
// before it (.dashboard/usage, .dashboard/history) of a journal folder, and prints what was opened, per page
// and tab, how actions were asked for, and what wasn't opened. Only Chiesa's own sessions count (test and dev
// runs are marked since 1.19.0; `--all` counts them too). Reads only; writes nothing.
//   node tools/pc/usage-report.cjs "D:\Dashboard\Journal"                 the last 14 days
//   node tools/pc/usage-report.cjs "D:\Dashboard\Journal" --since 2026-12-14 [--all]
const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const folder = args.find((a) => !a.startsWith('--'));
if (!folder) { console.error('Usage: node tools/pc/usage-report.cjs <journal folder> [--since yyyy-mm-dd] [--all]'); process.exit(2); }
const everyone = args.includes('--all');
const sinceArg = args[args.indexOf('--since') + 1];
const since = args.includes('--since') && /^\d{4}-\d{2}-\d{2}$/.test(sinceArg ?? '')
  ? new Date(`${sinceArg}T00:00:00`) : new Date(Date.now() - 14 * 86400_000);
const day = (iso) => { const d = new Date(iso); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

function readLines(dir) {
  const full = path.join(folder, '.dashboard', dir);
  if (!fs.existsSync(full)) return [];
  const out = [];
  for (const name of fs.readdirSync(full).filter((n) => n.endsWith('.jsonl')).sort()) {
    const device = name.replace(/\.jsonl$/, '').split('.').slice(1).join('.') || '?';
    for (const line of fs.readFileSync(path.join(full, name), 'utf8').split('\n')) {
      if (!line.trim()) continue;
      try { out.push({ ...JSON.parse(line), device }); } catch { /* a cut line from a crash: skipped */ }
    }
  }
  return out.filter((l) => l.at).sort((a, b) => a.at.localeCompare(b.at));
}

// The event log in the old logs' terms: screen events as view-log lines (what + module + tab), actions as
// action-log lines (command + the date they were about). Test and dev sessions are left out unless --all.
const KIND = { sheet: 'peek', half: 'panel', full: 'book', tool: 'tool', ritual: 'ritual', card: 'card' };
const events = readLines('events');
const counted = events.filter((e) => everyone || e.session === 'own');
const skipped = events.length - counted.length;
const asView = (e) => {
  if (!['open', 'view', 'start', 'shown', 'hidden'].includes(e.event)) return null;
  if (e.event === 'start') return { at: e.at, device: e.device, event: 'start', what: e.detail?.version };
  if (e.event === 'view' && !e.module) return { at: e.at, device: e.device, event: 'view', what: e.page };
  if (e.event === 'shown' || e.event === 'hidden') return { at: e.at, device: e.device, event: e.event };
  const kind = KIND[e.where];
  const what = !kind ? e.page ?? 'other' : (kind === 'peek' || kind === 'panel') && !e.page ? kind : kind === 'card' ? `card:${e.module}` : `${kind}:${e.page}`;
  return { at: e.at, device: e.device, event: e.event, what, module: e.module, tab: e.tab, where: e.where };
};
const views = [...readLines('usage'), ...counted.map(asView).filter(Boolean)].sort((a, b) => a.at.localeCompare(b.at));
const ran = counted.filter((e) => e.event === 'ran' && e.result !== 'undone' && e.action);
const changes = [...readLines('history'), ...ran.filter((e) => e.detail?.kind)
  .map((e) => ({ at: e.at, command: e.action, params: { date: e.detail?.place ?? e.ref?.place } }))].sort((a, b) => a.at.localeCompare(b.at));
const inRange = (l) => new Date(l.at) >= since;
const now = views.filter(inRange);
const before = views.filter((l) => !inRange(l));
const fmtMin = (m) => (m >= 60 ? `${Math.floor(m / 60)} h ${Math.round(m % 60)} min` : `${Math.round(m)} min`);

console.log(`Usage since ${day(since.toISOString())} · ${folder}`);
if (skipped) console.log(`(${skipped} events from test and dev sessions left out; --all counts them)`);
if (!views.length) console.log('\nNo view log yet (it starts with 1.12.0).');

// Time on screen: from start or shown to hidden; a quit (no event) ends at the last event before the next start.
if (now.length) {
  // One timeline per PC (each file is one device): one PC's start never ends another's session.
  const shown = new Map();
  for (const device of new Set(now.map((l) => l.device))) {
    let from = null; let last = null;
    const close = (end) => { if (from && end > from) shown.set(day(from.toISOString()), (shown.get(day(from.toISOString())) ?? 0) + (end - from) / 60000); from = null; };
    for (const l of now.filter((x) => x.device === device)) {
      const t = new Date(l.at);
      if (l.event === 'start') { close(last ?? t); from = t; }
      else if (l.event === 'hidden') close(t);
      else if (l.event === 'shown') { if (!from) from = t; }
      last = t;
    }
    close(last);
  }
  const days = [...new Set(now.map((l) => day(l.at)))];
  console.log(`\nOn screen: ${days.length} days with the app open`);
  for (const [d, m] of [...shown].sort()) console.log(`  ${d}  about ${fmtMin(m)}`);
  const compact = now.filter((l) => l.event === 'view' && l.what === 'compact').length;
  console.log(`  Compact: ${compact} times`);
}

// What was opened.
const key = (l) => [l.what, l.module].filter(Boolean).join(' · ');
const table = new Map();
for (const l of now.filter((x) => x.event === 'open')) {
  const k = key(l);
  const t = table.get(k) ?? { opens: 0, days: new Set(), last: '' };
  t.opens += 1; t.days.add(day(l.at)); t.last = l.at;
  table.set(k, t);
}
if (table.size) {
  console.log('\nOpened (most days first):');
  const rows = [...table].sort((a, b) => b[1].days.size - a[1].days.size || b[1].opens - a[1].opens);
  for (const [k, t] of rows) console.log(`  ${String(t.days.size).padStart(3)} days  ${String(t.opens).padStart(4)} opens  last ${day(t.last)}  ${k}`);
}

// Per page and tab (G7): opens, and a sheet moving to another tab (a `view`), from the event log only.
const perPage = new Map();
for (const l of now.filter((x) => (x.event === 'open' || (x.event === 'view' && x.module)) && x.where)) {
  const k = [l.where, l.module, l.what.includes(':') ? l.what.split(':')[1] : null, l.tab].filter(Boolean).join(' · ');
  const t = perPage.get(k) ?? { n: 0, days: new Set() };
  t.n += 1; t.days.add(day(l.at));
  perPage.set(k, t);
}
if (perPage.size) {
  console.log('\nOpened, per page and tab (since 1.19.0):');
  for (const [k, t] of [...perPage].sort((a, b) => b[1].days.size - a[1].days.size || b[1].n - a[1].n)) console.log(`  ${String(t.days.size).padStart(3)} days  ${String(t.n).padStart(4)} times  ${k}`);
}

// How actions were asked for (G7).
// An action from the action list that runs a command writes two lines (the action, then the command): count it once.
const asked = ran.filter((e, i) => {
  if (!inRange(e) || !e.how) return false;
  const before = ran[i - 1];
  return !(e.detail?.kind && before && !before.detail?.kind && before.device === e.device && new Date(e.at) - new Date(before.at) < 1500);
});
if (asked.length) {
  const how = new Map();
  for (const e of asked) how.set(e.how, (how.get(e.how) ?? 0) + 1);
  const order = ['click', 'key', 'right-click', 'ctrl-k', 'pill', 'drag', 'auto'];
  console.log(`\nHow (${asked.length} actions): ${order.filter((h) => how.has(h)).map((h) => `${h} ${how.get(h)}`).join(' · ')}`);
}

// Seen before this period, not opened in it: shown as input to the work, never a reason to cut (compass §10.6, 16 Dec).
// Before 1.12.1 a tools sheet was logged as plain "panel · tools" / "peek · tools"; since then it
// names the tool ("panel:settings · tools"), so the old keys never come back and aren't "unused".
const legacy = (l) => l.module === 'tools' && (l.what === 'panel' || l.what === 'peek');
const gone = [...new Set(before.filter((l) => l.event === 'open' && !legacy(l)).map(key))].filter((k) => !table.has(k));
console.log('\nNot opened since then (input only: built features stay):');
console.log(gone.length ? gone.map((k) => `  ${k}`).join('\n') : '  nothing (or no earlier view log to compare with)');

// Rituals and changes (the action log).
const done = changes.filter(inRange);
const count = (name) => done.filter((l) => l.command === name).length;
console.log(`\nChanges: ${done.length} on ${new Set(done.map((l) => day(l.at))).size} days`);
console.log(`  Close the day ${count('day.close')} · Close the week ${count('week.close')} · Start the month ${count('month.start')} · routine ticks ${count('routine.tick')} · Focus ${count('focus.log')}`);
const byCommand = new Map();
for (const l of done) byCommand.set(l.command, (byCommand.get(l.command) ?? 0) + 1);
console.log(`  ${[...byCommand].sort((a, b) => b[1] - a[1]).map(([c, n]) => `${c} ${n}`).join(' · ') || 'none'}`);

// Changes per week over the whole action log (17 Dec: the first report saw only 14 days; the
// history goes back to the first change). "On the day" = a change to that day's own page;
// "catching up" = an earlier day within a week; "filling in" = older pages typed in later;
// "planning ahead" = a later day. Changes not tied to one day (Someday, Future, a month, settings) count as "other".
// Before 1.19.0 Claude's test sessions on the PC were not marked, so they are counted in those weeks.
const monday = (iso) => { const d = new Date(iso); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return day(d.toISOString()); };
const weeks = new Map();
for (const l of changes) {
  const w = weeks.get(monday(l.at)) ?? { onDay: 0, catchUp: 0, fillIn: 0, ahead: 0, other: 0, days: new Set() };
  const target = l.params?.date;
  const today = day(l.at);
  if (typeof target !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(target)) w.other += 1;
  else {
    const ago = Math.round((new Date(`${today}T00:00:00`) - new Date(`${target}T00:00:00`)) / 86400_000);
    if (ago > 7) w.fillIn += 1; else if (ago >= 1) w.catchUp += 1; else if (ago < 0) w.ahead += 1; else w.onDay += 1;
  }
  w.days.add(today);
  weeks.set(monday(l.at), w);
}
console.log('\nChanges per week (the whole action log):');
if (!weeks.size) console.log('  none');
for (const [w, t] of [...weeks].sort()) {
  console.log(`  week of ${w}  ${String(t.days.size).padStart(1)} days  on the day ${String(t.onDay).padStart(4)} · catching up ${String(t.catchUp).padStart(4)} · filling in ${String(t.fillIn).padStart(4)} · planning ahead ${String(t.ahead).padStart(3)} · other ${String(t.other).padStart(3)}`);
}
