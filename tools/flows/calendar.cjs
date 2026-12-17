// Click-through checks for 1.7.0 outside calendars (R12): the browser preview's two sample
// calendars (Work, Holidays; outside/sample.ts) on the Calendar's pages, the chips that hide
// one, Show on Home, the pill, Settings → Calendar, and right-click → Write in today's log.
const { chromium } = require('playwright');
const URL = process.env.FLOWS_URL || 'http://localhost:5199';
const results = [];
const check = (name, ok, seen = '') => { results.push({ name, ok: !!ok, seen }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${seen ? `  · ${String(seen).slice(0, 160)}` : ''}`); };

async function open(b, time) {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.clock.install({ time: new Date(time) });
  await p.addInitScript(() => { localStorage.setItem('welcomed', 'yes'); localStorage.setItem('device', JSON.stringify({ theme: 'light' })); });
  await p.goto(URL); await p.waitForTimeout(1500);
  await p.getByText('Got it').click({ timeout: 400 }).catch(() => {});
  return { p, errors };
}
const file = (p, path) => p.evaluate((f) => window.__files.get(f) ?? null, path).catch(() => null);

(async () => {
  const b = await chromium.launch();
  // Friday 20 Nov 14.20, in work hours: the Work calendar shows on Home.
  let { p, errors } = await open(b, '2026-11-20T14:20:00');

  const pill = await p.locator('.chip.label-m').first().innerText();
  check('Pill: the next outside event, with its calendar ("· Work")', /Design review with FXMedia/.test(pill) && /Work/.test(pill), pill.replace(/\s+/g, ' '));

  await p.locator('.column.right').getByText('Open ›').first().click(); await p.waitForTimeout(400);
  await p.locator('[data-surface="peek:right"] button[title="Expand"], [data-surface="peek:right"] button[data-tip="Expand"]').first().click(); await p.waitForTimeout(600);
  const marks = await p.locator('.table .om').count();
  check('Month: timed outside events are a letter beside the date (not a chip per event)', marks >= 10, `${marks} marks`);
  check('Month: an all-day outside event (a holiday) says its name', (await p.locator('.table .oc').filter({ hasText: 'Public holiday' }).count()) === 1);
  const planned = await p.locator('.strip .head span').first().innerText();
  check('"n planned" counts only the journal', /11 planned/.test(planned), planned);

  await p.locator('.chips .chip').filter({ hasText: 'Work' }).click(); await p.waitForTimeout(500);
  const hidden = await p.locator('.table .om').count();
  check('The Work chip hides Work on the Calendar', hidden === 0, `${hidden} marks left`);
  await p.locator('.chips .chip').filter({ hasText: 'Work' }).click(); await p.waitForTimeout(500);
  check('A second click shows it again', (await p.locator('.table .om').count()) === marks);

  await p.getByRole('tab', { name: 'Week', exact: true }).first().click(); await p.waitForTimeout(400);
  await p.getByText('Show hours').first().click(); await p.waitForTimeout(400);
  const outsideBlocks = await p.locator('.hours .block.outside').count();
  check('Week hours: outside events are outlined blocks', outsideBlocks >= 5, `${outsideBlocks}`);
  const group = p.locator('.hours .day.today .block.group');
  const groupText = await group.first().innerText().catch(() => '');
  check('1.9.0 A: things at the same time are one block ("3 planned · 1.30–3.30 PM" and their titles)', (await group.count()) === 1 && /3 planned\s*·\s*1\.30–3\.30 PM/.test(groupText) && /Fitting with Rina/.test(groupText), groupText.replace(/\s+/g, ' '));
  const widths = await p.locator('.hours .day').evaluateAll((ds) => ds.map((d) => Math.round(d.getBoundingClientRect().width)));
  const ti = await p.locator('.hours .day').evaluateAll((ds) => ds.findIndex((d) => d.classList.contains('today')));
  check('1.9.0 F: today\'s column is the wide one', widths[ti] > 1.6 * Math.min(...widths), widths.join(','));
  // The crowded block opens the day's list (Month on that day)
  await group.first().click(); await p.waitForTimeout(500);
  check('1.8.0: a crowded block opens that day\'s list', (await p.getByRole('tab', { name: 'Month', exact: true }).first().getAttribute('aria-selected')) === 'true');
  await p.getByRole('tab', { name: 'Week', exact: true }).first().click(); await p.waitForTimeout(300);

  // Right-click an outside event → Write in today's log → a normal line in today's file.
  await p.getByRole('tab', { name: 'Month', exact: true }).first().click(); await p.waitForTimeout(400);
  const row = p.locator('.strip [data-outside]').first();
  await row.click({ button: 'right' }); await p.waitForTimeout(300);
  const offer = p.getByText("Write in today's log");
  check('Right-click on an outside event offers "Write in today\'s log"', (await offer.count()) > 0);
  await offer.first().click().catch(() => {}); await p.waitForTimeout(800);
  const f = (await file(p, 'Days/2026/2026-11-20.md')) || '';
  check('It becomes your own normal journal line in today\'s log', /- \(o\) 09\.00–09\.30 Team standup/.test(f), (f.match(/.*Team standup.*/) || ['(none)'])[0]);
  // The journal copy and the outside event now share a title and a time: every list must still draw (review 9 Dec).
  await p.getByRole('tab', { name: 'Week', exact: true }).first().click(); await p.waitForTimeout(400);
  await p.getByText('Show hours').first().click().catch(() => {}); await p.waitForTimeout(400);
  await p.getByRole('tab', { name: 'Agenda', exact: true }).first().click(); await p.waitForTimeout(400);
  await p.getByRole('tab', { name: 'Month', exact: true }).first().click(); await p.waitForTimeout(400);
  check('Same title and time in the journal and a calendar: every page still draws, no errors', errors.length === 0, errors.join(' | '));
  await p.waitForTimeout(400); const strip = await p.locator('.strip').first().innerText().catch((e) => 'ERR ' + e.message.slice(0, 80));
  check('1.8.0: after writing it in, the day shows the standup once (the journal\'s line)', (strip.match(/Team standup/g) || []).length === 1, strip.replace(/\s+/g, ' ').slice(0, 160));

  // Saturday: Work (work hours only) leaves Home; Holidays (always) stays.
  await p.close();
  ({ p, errors } = await open(b, '2026-11-21T10:00:00'));
  const pill2 = await p.locator('.chip.label-m').first().innerText();
  check('Out of work hours, Work events leave the pill', !/· Work/.test(pill2), pill2.replace(/\s+/g, ' '));

  // Settings → Calendar
  await p.getByRole('button', { name: 'Settings', exact: true }).last().click(); await p.waitForTimeout(400);
  await p.locator('.rail button').filter({ hasText: 'Calendar' }).first().click(); await p.waitForTimeout(300);
  const card = await p.locator('[data-group="Calendar"], .card').filter({ hasText: 'Outside calendars' }).first().innerText();
  check('Settings → Calendar lists Work and Holidays with Updated …', /Work/.test(card) && /Holidays/.test(card) && /Updated/.test(card), card.replace(/\s+/g, ' ').slice(0, 160));
  // 1.7.1: the app's own list (report 09.50), Esc closes only the list, one Tab stop per group (item 4)
  await p.locator('.feed .select').first().click(); await p.waitForTimeout(200);
  check('Show on Home opens the app\'s own list (three choices)', (await p.locator('.list[role="listbox"] [role="option"]').count()) === 3);
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  check('Esc closes the list, Settings stays open', (await p.locator('.list[role="listbox"]').count()) === 0 && (await p.locator('.settings').count()) === 1);
  await p.locator('.feed .select').first().click(); await p.waitForTimeout(200);
  await p.locator('.list [role="option"]').filter({ hasText: 'Never' }).click(); await p.waitForTimeout(300);
  check('Picking "Never" sets it', /Never/.test(await p.locator('.feed .select').first().innerText()) && (await p.locator('.settings').count()) === 1);
  const stops = await p.locator('.feed').first().locator('.colours button[tabindex="0"]').count();
  check('The colours are one Tab stop (arrows inside)', stops === 1, `${stops}`);
  check('1.8.0: Remind me (outside events) is there, Off by default', /Remind me/.test(await p.locator('.settings').innerText()) && (await p.getByRole('button', { name: /Remind me before outside events: Off/ }).count()) === 1);
  await p.locator('.feed').first().locator('.colours button[tabindex="0"]').focus();
  await p.keyboard.press('ArrowRight');
  const moved = await p.evaluate(() => document.activeElement?.getAttribute('aria-label'));
  check('→ moves to the next colour', moved === 'Indigo', String(moved));
  await p.getByText('+ Add a calendar').click(); await p.waitForTimeout(200);
  await p.locator('.add input').first().fill('Family');
  await p.locator('.add input[type="password"]').fill('not a link');
  await p.locator('.add .btn.main').click(); await p.waitForTimeout(300);
  check('A wrong link says what to do, in plain words', /should start with https:\/\/ or webcal:\/\//.test(await p.locator('.add .error').innerText().catch(() => '')));

  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  await p.keyboard.press('Control+k'); await p.waitForTimeout(300);
  await p.keyboard.type('outside'); await p.waitForTimeout(300);
  const found0 = await p.locator('body').innerText();
  await p.keyboard.press('Control+a'); await p.keyboard.type('design review'); await p.waitForTimeout(700);
  const found1 = await p.locator('body').innerText();
  check('1.8.0: Ctrl+K finds an outside event under "Outside · Work"', /Outside · Work/i.test(found1) && /Design review with FXMedia/.test(found1));
  await p.keyboard.press('Control+a'); await p.keyboard.type('outside'); await p.waitForTimeout(300);
  const found = await p.locator('body').innerText();
  check('Ctrl+K finds "Refresh outside calendars" and "Outside calendars…" (item 3)', /Refresh outside calendars/.test(found) && /Outside calendars…/.test(found));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);

  // 1.9.0 D + E on a fresh page: the full page Month, its day panel, and the Journal chip
  {
    const { p: q, errors: e2 } = await open(b, '2026-11-20T14:20:00');
    await q.locator('.column.right').getByText('Open ›').first().click(); await q.waitForTimeout(400);
    await q.locator('[data-surface="peek:right"] button[title="Expand"]').first().click(); await q.waitForTimeout(400);
    await q.getByText('Full page ›').first().click(); await q.waitForTimeout(700);
    check('1.9.0 E: the full page has no second This week card; the day runs the full height', (await q.locator('.widget').count()) === 0 && (await q.locator('.picked .lines').evaluate((e) => e.getBoundingClientRect().height)) > 450);
    check('1.9.0 E: "Next" sits at the foot of the day', /Next/.test(await q.locator('.picked .next').innerText().catch(() => '')));
    check('1.9.0 B: Month cells show titles without times', !(await q.locator('.table .cell .line b').count()) && (await q.locator('.table .cell .line').count()) > 3);
    const before = await q.locator('.table .cell .line').count();
    await q.locator('.chip.journal').first().click(); await q.waitForTimeout(500);
    const after = await q.locator('.table .cell .line').count();
    check('1.9.0 D: the Journal chip hides the journal\'s lines on the Calendar', before > 0 && after === 0, `${before} → ${after}`);
    for (let k = 0; k < 3; k++) { await q.keyboard.press('Escape'); await q.waitForTimeout(400); }
    const home = await q.locator('.column.right').first().innerText().catch(() => '');
    check('1.9.0 D: Home keeps the journal (This week still counts it)', /12 planned/.test(home), home.replace(/\s+/g, ' ').slice(0, 120));
    // G3 (spec 2026-12-18-actions, pick 5): the Journal chip's action waits for the Calendar to be open.
    await q.keyboard.press('Control+k'); await q.waitForTimeout(300); await q.keyboard.type('show the journal'); await q.waitForTimeout(400);
    check('G3: with the Calendar closed, Ctrl+K has no "Show the Journal on the Calendar"', !/Show the Journal on the Calendar/.test(await q.locator('body').innerText()));
    await q.keyboard.press('Escape'); await q.waitForTimeout(300);
    await q.locator('.column.right').getByText('Open ›').first().click(); await q.waitForTimeout(500);
    await q.keyboard.press('Control+k'); await q.waitForTimeout(300); await q.keyboard.type('show the journal'); await q.waitForTimeout(400);
    check('1.9.0 D: with the Calendar open, Ctrl+K has "Show the Journal on the Calendar"', /Show the Journal on the Calendar/.test(await q.locator('body').innerText()));
    check('1.9.0: no errors on the full page', e2.length === 0, e2.join(' | '));
    await q.close();
  }
  check('No errors on the page', errors.length === 0, errors.join(' | '));
  await b.close();
  const passed = results.filter((r) => r.ok).length;
  console.log(`calendar: ${passed}/${results.length} passed`);
  process.exitCode = passed === results.length ? 0 : 1;
})();
