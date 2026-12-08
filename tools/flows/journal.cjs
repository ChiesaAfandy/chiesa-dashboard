// Click-through checks in the browser preview (moved from Claude's workspace on 5 Dec). Run all: npm run flows.
// End-to-end audit of the browser preview: each check prints PASS / FAIL with what it saw.
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = require('path').join(require('os').tmpdir(), 'dashboard-flows');
fs.mkdirSync(OUT, { recursive: true });
const VERSION = require('../../package.json').version;
fs.mkdirSync(OUT, { recursive: true });
const results = [];
const check = (name, ok, seen = '') => { results.push({ name, ok: !!ok, seen }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${seen ? `  · ${seen}` : ''}`); };

async function open(time, theme = 'dark', size = [1920, 1080]) {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: size[0], height: size[1] } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await p.clock.install({ time: new Date(time) });
  await p.addInitScript((theme) => { localStorage.setItem('welcomed', 'yes'); localStorage.setItem('device', JSON.stringify({ theme })); }, theme);
  await p.goto((process.env.FLOWS_URL || 'http://localhost:5199'));
  await p.waitForTimeout(1500);
  await p.getByText('Got it').click({ timeout: 400 }).catch(() => {});
  return { b, p, errors };
}
const file = (p, path) => p.evaluate((path) => window.__files.get(path) ?? null, path);
const day = (d) => `Days/${d.slice(0, 4)}/${d}.md`;
async function full(p) {
  await p.locator('.column:not(.right)').getByText('Open ›').first().click(); await p.waitForTimeout(400);
  await p.locator('[data-surface="peek:left"] button[data-tip="Expand"], [data-surface="peek:left"] button[title="Expand"]').first().click(); await p.waitForTimeout(400);
  await p.getByText('Full page ›').first().click(); await p.waitForTimeout(900);
  await p.locator('.ribbons button').filter({ hasText: /^Day$/ }).click(); await p.waitForTimeout(700);
}
const row = (p, text) => p.locator('.book-page [data-row]').filter({ hasText: text }).first();
async function pick(p, text) {
  for (let i = 0; i < 3; i++) {
    if (await row(p, text).locator('.bar').count()) return;
    await row(p, text).locator('.text').first().click(); await p.waitForTimeout(350);
  }
}
const shot = (p, name) => p.screenshot({ path: `${OUT}/${name}.png` });

(async () => {
  // ---------- A day on 20 Nov, afternoon ----------
  let { b, p, errors } = await open('2026-11-20T14:20:00');
  const T = '2026-11-20';
  // Home: Top 3 card by rank, Me hidden
  const cardRows = await p.locator('.card .rows .text, .card .rows [class*="text"]').allInnerTexts().catch(() => []);
  check('Home Today card shows the open priorities', cardRows.join('|').includes('Prepare MoE'), cardRows.slice(0, 3).join(' | '));
  check('No "Me" chip on Home rows', !(await p.locator('.card .rows').innerText()).match(/\bMe\b/));
  await full(p);
  await shot(p, '01-day');
  check('Day page: Close diamond present (today)', await p.locator('.close-key').count() === 1, await p.locator('.close-key').innerText().catch(() => ''));
  check('Day page: Me tag hidden on rows, other tags shown', !(await row(p, 'Room cleanup').innerText()).includes('Me') && (await row(p, 'Prepare MoE').innerText()).includes('FX'));

  // Add line: typed range keeps a task
  const add = p.locator('.book-page .line input').last();
  await add.fill('7-9 Japanese class'); await p.waitForTimeout(250);
  check('Typed "7-9" shows a time chip before adding', (await p.locator('.book-page .line .chip').allInnerTexts()).join(' ').includes('7.00'), (await p.locator('.book-page .line .chip').allInnerTexts()).join(' '));
  await add.press('Enter'); await p.waitForTimeout(500);
  let f = await file(p, day(T));
  check('"7-9 Japanese class" is written as a timed task 07.00–09.00', /- \[ \] 07\.00–09\.00 Japanese class/.test(f), (f.match(/.*Japanese class.*/) || [''])[0]);
  check('Timed task shows in the Schedule', (await p.locator('.schedule').innerText()).includes('Japanese class'));

  // Row bar words
  await pick(p, 'Japanese class');
  const bar = await p.locator('.bar').first().innerText();
  const names = await p.locator('.bar .act').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label') || e.textContent.trim()).join(' | '));
  check('Line bar (rule R-clear): words on Priority, When, Move to, Month, Task; icon-only Done, Tag, Edit, Up, Down, Cancel are named', ['Priority', 'Task', 'Move to', 'Month'].every((w) => bar.includes(w)) && /7\.00/.test(bar) && ['Done', 'Tag', 'Edit', 'Move up', 'Move down', 'Cancel'].every((w) => names.includes(w)), names);
  await shot(p, '02-bar');
  // When: change end via picker
  await p.locator('.bar .act').filter({ hasText: /7\.00/ }).first().click(); await p.waitForTimeout(300);
  check('When picker has Starts/Ends and Remind me', (await p.locator('[role="dialog"]').innerText()).match(/Starts[\s\S]*Ends[\s\S]*Remind me/) != null);
  await p.getByRole('tab', { name: /Ends/ }).click(); await p.waitForTimeout(200);
  await p.locator('.list button').filter({ hasText: /^10\.00 AM/ }).first().click(); await p.waitForTimeout(150);
  await p.locator('[role="dialog"] .remind button').filter({ hasText: '15 min' }).click();
  await shot(p, '03-when');
  await p.locator('[role="dialog"] .btn.main').click(); await p.waitForTimeout(500);
  f = await file(p, day(T));
  check('When changes the range and reminder of a line', /07\.00–10\.00 Japanese class .*remind:15m/.test(f), (f.match(/.*Japanese class.*/) || [''])[0]);
  // Kind → Event and back keeps time
  await pick(p, 'Japanese class');
  await row(p, 'Japanese class').locator('.bar .act').filter({ hasText: 'Task' }).first().click(); await p.waitForTimeout(200);
  await p.locator('[role="dialog"] .option').filter({ hasText: 'Event' }).click(); await p.waitForTimeout(500);
  f = await file(p, day(T));
  check('Kind button turns it into an event, time kept', /- \(o\) 07\.00–10\.00 Japanese class/.test(f), (f.match(/.*Japanese class.*/) || [''])[0]);
  // tick the event
  await row(p, 'Japanese class').locator('button').first().click(); await p.waitForTimeout(400);
  f = await file(p, day(T));
  check('An event can be ticked (x)', /- \(x\) 07\.00–10\.00 Japanese class/.test(f), (f.match(/.*Japanese class.*/) || [''])[0]);

  // Priority rank menu
  await pick(p, 'Buy vitamins');
  await p.locator('.bar .act').filter({ hasText: 'Priority' }).first().click(); await p.waitForTimeout(200);
  await p.locator('.rank-key').filter({ hasText: '1' }).first().click(); await p.waitForTimeout(500);
  f = await file(p, day(T));
  check('Priority 1 puts the line first, others shift (*1 *2 *3 *4)', /\*1 Buy vitamins/.test(f) && /\*2 Prepare MoE/.test(f), ['Buy vitamins', 'Prepare MoE', 'WO closing', 'Room cleanup'].map((t) => (f.match(new RegExp(`\\*\\d ${t}`)) || ['-'])[0]).join(' | '));

  // Done vs cancelled look
  await pick(p, 'Room cleanup');
  await p.locator('.bar button[aria-label="Cancel"]').click(); await p.waitForTimeout(400);
  const deco = await p.evaluate(() => {
    const get = (t) => [...document.querySelectorAll('.book-page [data-row]')].find((r) => r.textContent.includes(t))?.querySelector('.text');
    const s = (el) => el ? getComputedStyle(el).textDecorationLine : 'none';
    return { done: s(get('Pay the venue deposit')), cancelled: s(get('Room cleanup')) };
  });
  check('Done keeps its words (not struck); cancelled is struck', deco.done === 'none' && deco.cancelled.includes('line-through'), JSON.stringify(deco));

  // Still worth it on the 3rd move
  await pick(p, 'Request reimbursement');
  await p.locator('.bar .act').filter({ hasText: 'Move to' }).first().click(); await p.waitForTimeout(300);
  check('From the 3rd move, Move to asks "Still worth it?"', (await p.locator('[role="dialog"]').innerText()).includes('Still worth it?'));
  await shot(p, '04-worth');
  await p.keyboard.press('Escape');

  check('No errors on the page (day flows, before Reports)', errors.length === 0, errors.slice(0, 2).join(' / '));
  await b.close();
  ({ b, p, errors } = await open('2026-11-20T14:20:00'));
  // Reports list with two reports in one minute (from Home)
  await p.keyboard.press('Control+k'); await p.keyboard.type('See reports'); await p.keyboard.press('Enter'); await p.waitForTimeout(700);
  await p.getByText(/^Done · /).first().click(); await p.waitForTimeout(400);
  check('Reports › Done opens without a crash', errors.filter((e) => /each_key/.test(e)).length === 0 && (await p.locator('text=A second report in the same minute').count()) === 1);
  check('No errors on the page (day flows)', errors.length === 0, errors.slice(0, 2).join(' / '));
  await b.close();

  // ---------- Close the day, 20 Nov 21:40 ----------
  ({ b, p, errors } = await open('2026-11-20T21:40:00'));
  await full(p);
  await p.locator('.close-key button').click(); await p.waitForTimeout(900);
  await shot(p, '05-close');
  const left = await p.locator('.book-page .left').first().innerText().catch(() => '');
  const all = await p.locator('.spread').innerText();
  check('Close the day: Today split into Done / Happened / Noted and felt', /Done · 1/.test(all) && /Happened · 2/.test(all) /* the sample's two events at 13.30 and 14.00 (9 Dec: a clash to look at) */ && /Noted and felt/.test(all));
  check('Close the day: no intention field', !/Your intention/.test(all));
  check('Close the day: Still open has Tomorrow · Next month · Someday · Drop buttons', (await p.locator('.seg').first().innerText()).replace(/\s+/g, ' ').includes('Tomorrow Next month Someday Drop'));
  check('"When you close" card beside the book', (await p.locator('section.card[aria-label="When you close"]').count()) === 1, (await p.locator('section.card').innerText().catch(() => '')).split('\n').slice(0, 3).join(' | '));
  // Buy vitamins → Drop, Room cleanup → Someday
  const seg = (t) => p.locator('.open').filter({ hasText: t }).locator('.seg button');
  await seg('Buy vitamins').filter({ hasText: 'Drop' }).click();
  await seg('Room cleanup').filter({ hasText: 'Someday' }).click(); await p.waitForTimeout(200);
  const card = await p.locator('section.card').innerText();
  check('"When you close" follows the choices (dropped, later)', /1 line dropped/.test(card) && /goes to later/.test(card), card.replace(/\s+/g, ' ').slice(0, 220));
  // add a line for tomorrow with a time, via typed range
  const tadd = p.locator('.right .line input').first();
  await tadd.fill('8-10 Wedding event #wo'); await tadd.press('Enter'); await p.waitForTimeout(600);
  let tf = await file(p, day('2026-11-21'));
  check('Tomorrow add line writes into tomorrow (timed, tagged)', /08\.00–10\.00 Wedding event #wo/.test(tf || ''), ((tf || '').match(/.*Wedding event.*/) || ['(none)'])[0]);
  check('Tomorrow list shows it, timed first', (await p.locator('.tomorrow .tl').first().innerText()).includes('Wedding event'));
  // priority on tomorrow list
  await p.locator('.tomorrow .tl').filter({ hasText: 'Wedding event' }).locator('.pbtn').click();
  await p.locator('.rank-key').filter({ hasText: '1' }).first().click(); await p.waitForTimeout(200);
  await p.locator('textarea').first().fill('but good end'); await p.locator('.felt-in').fill('long day');
  await p.locator('.moods button, .moods [role="radio"]').nth(3).click().catch(() => {});
  await shot(p, '06-close-filled');
  await p.locator('.keys .close button').click(); await p.waitForTimeout(1200);
  f = await file(p, day(T)); tf = await file(p, day('2026-11-21'));
  check('Closing writes closed:, the = line, the Journal as text, Drop → [-], Someday → [<]', /closed: 2026-11-20T21\.4/.test(f) && /- = long day/.test(f) && /## On my mind\nbut good end/.test(f) && /- \[-\] Buy vitamins/.test(f) && /- \[<\] Room cleanup/.test(f));
  check('Tomorrow gets the ranks: Wedding event *1', /- \[ \] \*1 08\.00–10\.00 Wedding event/.test(tf || ''), ((tf || '').match(/.*\*\d.*/g) || []).join(' | '));
  check('After closing, Day page diamond says Closed', /Closed/.test(await p.locator('.close-key').innerText().catch(() => '')), await p.locator('.close-key').innerText().catch(() => '(none)'));
  await shot(p, '07-after-close');
  check('No errors (close the day)', errors.length === 0, errors.slice(0, 2).join(' / '));
  await b.close();

  // ---------- Midnight rule ----------
  ({ b, p, errors } = await open('2026-11-21T00:30:00'));
  await full(p);
  let head = await p.locator('.book-page h1').first().innerText();
  check('00.30 with yesterday open: still on yesterday (Friday 20)', /Friday 20/.test(head), head);
  await p.locator('.close-key button').click(); await p.waitForTimeout(900);
  await p.locator('.keys .close button').click(); await p.waitForTimeout(2500);
  await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
  await p.clock.runFor(2000); await p.waitForTimeout(800);
  await full(p).catch(() => {});
  head = await p.locator('.book-page h1').first().innerText().catch(() => '');
  check('After closing at 00.30 the app moves to the new date (Saturday 21)', /Saturday 21/.test(head), head);
  check('No errors (midnight)', errors.length === 0, errors.slice(0, 2).join(' / '));
  await shot(p, '08-midnight');
  await b.close();

  fs.writeFileSync(`${OUT}/journal-results.json`, JSON.stringify(results, null, 1));
  console.log(`
journal: ${results.filter((r) => r.ok).length}/${results.length} passed`);
  process.exitCode = results.every((r) => r.ok) ? 0 : 1;
})();
