// The everyday loop (foundation G1, decision 0015): what the history shows Chiesa uses most, checked end to end
// so the foundation's later steps can't break it unnoticed. Adding and ticking lines on the day (with Undo),
// Close the day with a mood, ticking a routine, the month's focus and a target. Run alone: npm run flows -- everyday.
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = require('path').join(require('os').tmpdir(), 'dashboard-flows');
fs.mkdirSync(OUT, { recursive: true });
const results = [];
const check = (name, ok, seen = '') => { results.push({ name, ok: !!ok, seen }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${seen ? `  · ${seen}` : ''}`); };

async function open(time) {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await p.clock.install({ time: new Date(time) });
  await p.addInitScript(() => { localStorage.setItem('welcomed', 'yes'); localStorage.setItem('device', JSON.stringify({ theme: 'dark' })); });
  await p.goto(process.env.FLOWS_URL || 'http://localhost:5199');
  await p.waitForTimeout(1500);
  await p.getByText('Got it').click({ timeout: 400 }).catch(() => {});
  return { b, p, errors };
}
const file = (p, path) => p.evaluate((path) => window.__files.get(path) ?? null, path);
const T = '2026-11-20';
const DAY = `Days/2026/${T}.md`;
const MONTH = 'Journal/Months/2026-11.md';
const lineOf = (f, text) => ((f || '').match(new RegExp(`^.*${text.replace(/^\^/, '')}.*$`, 'm')) || ['(none)'])[0];
async function book(p, page) {
  await p.locator('.column:not(.right)').getByText('Open ›').first().click(); await p.waitForTimeout(400);
  await p.locator('[data-surface="peek:left"] button[data-tip="Expand"], [data-surface="peek:left"] button[title="Expand"]').first().click(); await p.waitForTimeout(400);
  await p.getByText('Full page ›').first().click(); await p.waitForTimeout(900);
  await ribbon(p, page);
}
const ribbon = async (p, page) => { await p.locator('.ribbons button').filter({ hasText: new RegExp(`^${page}$`) }).click(); await p.waitForTimeout(700); };
const row = (p, text) => p.locator('.book-page [data-row]').filter({ hasText: text }).first();

(async () => {
  // ---------- The day: add a line, tick it, undo ----------
  let { b, p, errors } = await open(`${T}T14:20:00`);
  await book(p, 'Day');
  const add = p.locator('.book-page .line input').last();
  await add.fill('Call the printer'); await add.press('Enter'); await p.waitForTimeout(500);
  let f = await file(p, DAY);
  check('Adding a line on the day writes an open task', /^- \[ \] Call the printer( #\w+)? \^[a-z0-9]{6}$/m.test(f), lineOf(f, 'Call the printer'));
  check('The new line shows on the Day page', await row(p, 'Call the printer').count() === 1);
  await row(p, 'Call the printer').locator('button').first().click(); await p.waitForTimeout(500);
  f = await file(p, DAY);
  check('Ticking it writes it done, with the time', /^- \[x\] Call the printer.*@14\.20/m.test(f), lineOf(f, 'Call the printer'));
  const undo = p.getByRole('button', { name: /^Undo$/ }).first();
  check('A toast offers Undo after ticking', await undo.count() === 1, (await p.locator('[role="status"]').allInnerTexts().catch(() => [])).join(' | '));
  await undo.click().catch(() => {}); await p.waitForTimeout(500);
  f = await file(p, DAY);
  check('Undo puts it back to open', /^- \[ \] Call the printer/m.test(f), lineOf(f, 'Call the printer'));
  // ---------- A routine ----------
  await ribbon(p, 'Routines');
  const tick = p.locator(`.book-page button[aria-label="Water the plants · ${T}"]`);
  const before = await tick.getAttribute('aria-pressed');
  await tick.click(); await p.waitForTimeout(500);
  f = await file(p, DAY);
  check('Ticking a routine for today writes it under ## Routines on the day', /## Routines\n(?:(?!## ).*\n)*?- \[x\] Water the plants.*\^r-water/.test(f), (f.match(/## Routines[\s\S]*?(?=\n## |$)/) || ['(no ## Routines)'])[0].replace(/\n/g, ' / '));
  check('The routine shows ticked for today', before === 'false' && (await tick.getAttribute('aria-pressed')) === 'true', `${before} → ${await tick.getAttribute('aria-pressed')}`);
  // ---------- The month: focus and a target ----------
  await ribbon(p, 'Month');
  await p.locator('.book-page button').filter({ hasText: /^Pick one$/ }).click(); await p.waitForTimeout(400);
  const choice = p.locator('[role="dialog"] button').filter({ hasText: /Be actionable/ }).first();
  await choice.click(); await p.waitForTimeout(500);
  let m = await file(p, MONTH);
  check('Picking the month\'s focus writes focus: in the month file', /^focus: Be actionable/m.test(m), lineOf(m, '^focus:'));
  check('The Month page shows the focus', /Be actionable/.test(await p.locator('.book-page').first().innerText()));
  await p.locator('.book-page button').filter({ hasText: /^Add a target$/ }).click(); await p.waitForTimeout(300);
  const target = p.locator('.book-page input[placeholder^="a milestone"]');
  await target.fill('Launch the shop page'); await target.press('Enter'); await p.waitForTimeout(500);
  m = await file(p, MONTH);
  check('Adding a target writes it under ## Targets in the month file', /## Targets\n(?:(?!## ).*\n)*?- \[ \] Launch the shop page/.test(m), (m.match(/## Targets[\s\S]*?(?=\n## |$)/) || ['(no ## Targets)'])[0].replace(/\n/g, ' / '));
  check('No errors on the page (day, routine, month)', errors.length === 0, errors.slice(0, 2).join(' / '));
  await b.close();

  // ---------- Close the day with a mood ----------
  ({ b, p, errors } = await open(`${T}T21:40:00`));
  await book(p, 'Day');
  await p.locator('.close-key button').click(); await p.waitForTimeout(900);
  const moods = p.locator('.moods button, .moods [role="radio"]');
  const mood = ((await moods.nth(3).getAttribute('aria-label')) || (await moods.nth(3).innerText())).trim();
  await moods.nth(3).click(); await p.waitForTimeout(200);
  await p.locator('.keys .close button').click(); await p.waitForTimeout(1200);
  f = await file(p, DAY);
  check('Close the day writes closed: and the picked mood', /^closed: 2026-11-20T21\.4/m.test(f) && new RegExp(`^mood: ${mood.toLowerCase()}$`, 'm').test(f), `${lineOf(f, '^mood:')} · picked "${mood}" · ${lineOf(f, '^closed:')}`);
  check('No errors on the page (Close the day)', errors.length === 0, errors.slice(0, 2).join(' / '));
  await p.screenshot({ path: `${OUT}/everyday-closed.png` });
  await b.close();

  fs.writeFileSync(`${OUT}/everyday-results.json`, JSON.stringify(results, null, 1));
  console.log(`\neveryday: ${results.filter((r) => r.ok).length}/${results.length} passed`);
  process.exitCode = results.every((r) => r.ok) ? 0 : 1;
})();
