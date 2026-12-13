// The view log (1.12.0, spec docs/specs/2026-12-13-view-log.md): what was opened, in order,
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

  // A small sheet, expanded, the full page, Close the day.
  await p.locator('.column:not(.right)').getByText('Open ›').first().click(); await p.waitForTimeout(400);
  await p.locator('[data-surface="peek:left"] button[data-tip="Expand"], [data-surface="peek:left"] button[title="Expand"]').first().click(); await p.waitForTimeout(400);
  await p.getByText('Full page ›').first().click(); await p.waitForTimeout(900);
  await p.locator('.ribbons button').filter({ hasText: /^Day$/ }).click(); await p.waitForTimeout(700);
  await p.locator('.close-key button').click(); await p.waitForTimeout(900);
  for (let i = 0; i < 3; i++) { await p.keyboard.press('Escape'); await p.waitForTimeout(300); }
  // Search, then Hide and Show.
  await p.locator('nav.dock').getByText('Search').first().click(); await p.waitForTimeout(500);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // The preview isn't in overlay mode, so nothing disappears: the Hide key again shows it.
  const hide = p.locator('.strip').getByText('Hide', { exact: true }).first();
  await hide.click(); await p.waitForTimeout(500);
  await hide.click(); await p.waitForTimeout(500);
  // The right side's sheet (another module).
  await p.locator('.column.right').getByText('Open ›').first().click(); await p.waitForTimeout(400);
  await p.clock.runFor(31_000); await p.waitForTimeout(300);

  const text = await p.evaluate(() => [...window.__files].filter(([k]) => k.startsWith('.dashboard/usage/')).map(([, v]) => v).join(''));
  const lines = text.trim().split('\n').filter(Boolean).map((l) => JSON.parse(l));
  const said = lines.map((l) => [l.event, l.what, l.module].filter(Boolean).join(' '));
  fs.writeFileSync(`${OUT}/usage-lines.txt`, said.join('\n'));
  const want = ['start', 'open peek journal', 'open panel journal', 'open book:day journal', 'open ritual:closeDay', 'open tool:search', 'hidden', 'shown', 'open peek'];
  let at = 0;
  for (const w of want) { const i = said.findIndex((s, k) => k >= at && s.startsWith(w)); if (i >= 0) at = i + 1; else { at = -1; break; } }
  check('The view log has start, the sheets, the full page, Close the day, Search, Hide/Show and the other side, in order', at > 0, said.join(' | '));
  check('Close the day is one open, not two', said.filter((s) => s === 'open ritual:closeDay').length === 1);
  check('The last sheet is another module', /^open peek (?!journal)/.test(said.filter((s) => s.startsWith('open peek')).at(-1) ?? ''), said.filter((s) => s.startsWith('open peek')).join(', '));
  check('Every line has only at, event, what, module', lines.every((l) => Object.keys(l).every((k) => ['at', 'event', 'what', 'module'].includes(k))));
  check('No errors on the page', errors.length === 0, errors.slice(0, 2).join(' / '));
  await b.close();
  console.log(`
usage: ${results.filter((r) => r.ok).length}/${results.length} passed`);
  process.exitCode = results.every((r) => r.ok) ? 0 : 1;
})();
