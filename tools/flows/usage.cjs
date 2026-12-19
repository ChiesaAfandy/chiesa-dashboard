// The event log (1.19.0, spec docs/specs/2026-12-19-dates-and-logs.md; the view log of 1.12.0 before it): what was opened and done, in order,
// read back from the browser preview's files. Run alone: npm run flows -- usage.
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = require('path').join(require('os').tmpdir(), 'dashboard-flows');
fs.mkdirSync(OUT, { recursive: true });
const results = [];
const check = (name, ok, seen = '') => { results.push({ name, ok: !!ok, seen }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${seen ? `  · ${String(seen).slice(0, 300)}` : ''}`); };

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.clock.install({ time: new Date('2026-11-20T21:40:00') });
  await p.addInitScript(() => { localStorage.setItem('welcomed', 'yes'); localStorage.setItem('device', JSON.stringify({ theme: 'dark' })); });
  await p.goto(process.env.FLOWS_URL || 'http://localhost:5199'); await p.waitForTimeout(1500);
  await p.getByText('Got it').click({ timeout: 400 }).catch(() => {});
  const oldLogs = () => p.evaluate(() => [...window.__files].filter(([k]) => /^\.dashboard\/(usage|history)\//.test(k)).map(([k, v]) => `${k}:${v.length}`).join(','));
  const oldBefore = await oldLogs();

  // A small sheet, expanded, the full page, Close the day.
  await p.locator('.column:not(.right)').getByText('Open ›').first().click(); await p.waitForTimeout(400);
  await p.locator('[data-surface="peek:left"] button[data-tip="Expand"], [data-surface="peek:left"] button[title="Expand"]').first().click(); await p.waitForTimeout(400);
  await p.getByText('Full page ›').first().click(); await p.waitForTimeout(900);
  await p.locator('.ribbons button').filter({ hasText: /^Day$/ }).click(); await p.waitForTimeout(700);
  await p.locator('.close-key button').click(); await p.waitForTimeout(900);
  for (let i = 0; i < 3; i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
  // Search, then Hide and Show.
  await p.locator('nav.dock').getByText('Search').first().click(); await p.waitForTimeout(500);
  // An action through the palette door (the typed text logged to today), so the log shows how and where.
  await p.keyboard.type('light'); await p.waitForTimeout(400);
  await p.keyboard.press('Enter'); await p.waitForTimeout(500);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // The preview isn't in overlay mode, so nothing disappears: the Hide key again shows it.
  const hide = p.locator('.strip').getByText('Hide', { exact: true }).first();
  await hide.click(); await p.waitForTimeout(500);
  await hide.click(); await p.waitForTimeout(500);
  // The right side's sheet (another module).
  await p.locator('.column.right').getByText('Open ›').first().click(); await p.waitForTimeout(400);
  await p.clock.runFor(31_000); await p.waitForTimeout(300);

  const text = await p.evaluate(() => [...window.__files].filter(([k]) => k.startsWith('.dashboard/events/')).map(([, v]) => v).join(''));
  const lines = text.trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
  // The one event log (G7): screen events read as before ("open sheet journal", "open full:day journal"), plus actions.
  const said = lines.map((l) => [l.event, l.where && (l.page ? `${l.where}:${l.page}` : l.where), l.module, l.action].filter(Boolean).join(' '));
  fs.writeFileSync(`${OUT}/usage-lines.txt`, said.join('\n'));
  const want = ['start', 'open sheet journal', 'open half journal', 'open full:day journal', 'open ritual:closeDay', 'open tool:search', 'ran', 'hidden', 'shown', 'open sheet'];
  let at = 0;
  for (const w of want) { const i = said.findIndex((s, k) => k >= at && s.startsWith(w)); if (i >= 0) at = i + 1; else { at = -1; break; } }
  check('The event log has start, the sheets, the full page, Close the day, Search and an action from it, Hide/Show and the other side, in order', at > 0, said.join(' | '));
  check('Close the day is one open, not two', said.filter((s) => s === 'open ritual:closeDay').length === 1);
  check('The last sheet is another module', /^open sheet (?!journal)/.test(said.filter((s) => s.startsWith('open sheet')).at(-1) ?? ''), said.filter((s) => s.startsWith('open sheet')).join(', '));
  const FIELDS = ['at', 'session', 'event', 'action', 'module', 'page', 'tab', 'where', 'how', 'result', 'ref', 'detail'];
  check('Every line has only the event fields, and the preview is marked dev', lines.every((l) => Object.keys(l).every((k) => FIELDS.includes(k)) && l.session === 'dev'));
  const acted = lines.find((l) => l.event === 'ran');
  check('An action from the palette says how and where (ctrl-k, in the tool)', acted && acted.how === 'ctrl-k' && acted.where === 'tool', JSON.stringify(acted));
  check('Nothing is written to the old logs any more', (await oldLogs()) === oldBefore);
  check('No errors on the page', errors.length === 0, errors.slice(0, 2).join(' / '));
  await b.close();
  console.log(`
usage: ${results.filter((r) => r.ok).length}/${results.length} passed`);
  process.exitCode = results.every((r) => r.ok) ? 0 : 1;
})();
