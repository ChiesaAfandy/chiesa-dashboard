// Click-through checks for 1.5.x interactions: cards, clock and pill toggle what they open; quick clicks are safe;
// Compact's clock brings Full back. Run all: npm run flows.
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = require('path').join(require('os').tmpdir(), 'dashboard-flows');
fs.mkdirSync(OUT, { recursive: true });
const URL = process.env.FLOWS_URL || 'http://localhost:5199';
const results = [];
const check = (name, ok, seen = '') => { results.push({ name, ok: !!ok, seen }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${seen ? `  · ${String(seen).slice(0, 160)}` : ''}`); };

async function open(b, time) {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.clock.install({ time: new Date(time) });
  await p.addInitScript(() => { localStorage.setItem('welcomed', 'yes'); localStorage.setItem('device', JSON.stringify({ theme: 'light', overlay: true })); });
  await p.goto(URL); await p.waitForTimeout(1500);
  await p.getByText('Got it').click({ timeout: 400 }).catch(() => {});
  return { p, errors };
}
// What's open: sheets and panels by data-surface, plus the Focus card.
const state = (p) => p.evaluate(() => [...document.querySelectorAll('[data-surface]')].map((n) => n.getAttribute('data-surface'))
  .filter((s) => s !== 'menu shelf' && s !== 'adding').join('|') + (document.querySelector('section[data-skin="focus"]') ? ' +focuscard' : '') || '-');
async function clicks(p, locator, gaps) {
  const bb = await locator.first().boundingBox(); const seen = [];
  for (const gap of gaps) { await p.mouse.click(bb.x + bb.width * 0.55, bb.y + bb.height - 12, { delay: 20 }); await p.waitForTimeout(gap); seen.push(await state(p)); }
  await p.waitForTimeout(500); seen.push(await state(p));
  return seen;
}
const alternates = (seen) => seen.slice(0, 3).every((s, i) => (i % 2 === 0) === (s !== '-' && !/^-?$/.test(s)));

(async () => {
  const b = await chromium.launch();
  let { p, errors } = await open(b, '2026-12-02T20:21:17');

  // Home cards: open, close, open (1.5.5)
  let s = await clicks(p, p.locator('section.card:has(.rows)'), [500, 500, 500]);
  check('Today card toggles its sheet (open, close, open)', /peek:left/.test(s[0]) && !/peek:left/.test(s[1]) && /peek:left/.test(s[2]), s.join(' , '));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  s = await clicks(p, p.locator('div.card:has(.col)'), [500, 500, 500]);
  check('This week card toggles its sheet', /peek:right/.test(s[0]) && !/peek:right/.test(s[1]) && /peek:right/.test(s[2]), s.join(' , '));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);

  // The clock toggles the Calendar (1.5.5)
  s = await clicks(p, p.locator('button.clock'), [500, 500, 500]);
  check('Clock toggles the Calendar', s[0] !== '-' && s[1] === '-' && s[2] !== '-', s.join(' , '));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);

  // Quick clicks never lose the Focus card (1.5.5)
  await p.locator('.strip button', { hasText: 'Compact' }).click(); await p.waitForTimeout(400);
  await p.locator('button[title="Focus"]').first().click(); await p.waitForTimeout(400);
  s = await clicks(p, p.locator('section[data-skin="focus"]'), [90, 90, 90, 90, 90, 90, 90, 90, 90, 90]);
  check('Ten quick clicks on the Focus card: the card stays', s.every((x) => /focuscard/.test(x)), s.slice(-3).join(' , '));
  check('No page errors (cards and clock)', errors.length === 0, errors.slice(0, 2).join(' / '));
  await p.close();

  // During a session the clock toggles the Focus card; in Compact it brings Full back (1.5.7)
  ({ p, errors } = await open(b, '2026-12-02T20:21:17'));
  await p.locator('button[title="Focus"]').first().click(); await p.waitForTimeout(400);
  await p.getByRole('button', { name: /start/i }).first().click(); await p.waitForTimeout(500);
  const card = () => p.evaluate(() => !!document.querySelector('section[data-skin="focus"]'));
  const seq = [];
  for (let i = 0; i < 4; i++) { await p.locator('button.clock').first().click(); await p.waitForTimeout(400); seq.push(await card()); }
  check('During a session the clock toggles the Focus card', seq.join() === 'false,true,false,true' || seq.join() === 'true,false,true,false', seq.join(' , '));
  await p.locator('.strip button', { hasText: 'Compact' }).click(); await p.waitForTimeout(600);
  const compact = () => p.evaluate(() => !!document.querySelector('button.clock.compact'));
  const was = await compact();
  await p.locator('button.clock').first().click(); await p.waitForTimeout(600);
  check('In Compact the clock brings Full back (even during a session)', was && !(await compact()), `compact before ${was}, after ${await compact()}`);
  check('No page errors (Focus session)', errors.length === 0, errors.slice(0, 2).join(' / '));
  await p.close();

  // The pill toggles what it opens (1.5.6): an event toggles the Timeline sheet
  ({ p, errors } = await open(b, '2026-12-03T12:00:00'));
  const text = (await p.locator('button.chip').innerText()).replace(/\s+/g, ' ');
  s = await clicks(p, p.locator('button.chip'), [500, 500, 500, 90, 90, 90]);
  check('The pill toggles its sheet (open, close, open)', s[0] !== '-' && s[1] === '-' && s[2] !== '-', `${text} → ${s.join(' , ')}`);
  check('No page errors (pill)', errors.length === 0, errors.slice(0, 2).join(' / '));
  await p.close();

  await b.close();
  fs.writeFileSync(`${OUT}/interactions-results.json`, JSON.stringify(results, null, 1));
  console.log(`\ninteractions: ${results.filter((r) => r.ok).length}/${results.length} passed`);
  process.exitCode = results.every((r) => r.ok) ? 0 : 1;
})();
