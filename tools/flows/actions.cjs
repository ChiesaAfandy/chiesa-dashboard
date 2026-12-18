// G3 · Actions (spec 2026-12-18-actions): the right-click menu on every journal line and on an outside event is the
// same as 1.16.0's (tests/fixtures/right-click-1.16.0.json, taken before the change); its items work; Ctrl+K acts on
// the selected line; Help shows one group per module; and with the Calendar or Focus off, their actions are gone.
// Run alone: npm run flows -- actions.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const URL = process.env.FLOWS_URL || 'http://localhost:5199';
const BEFORE = JSON.parse(fs.readFileSync(path.join(__dirname, '../../tests/fixtures/right-click-1.16.0.json'), 'utf8'));
const results = [];
const check = (name, ok, seen = '') => { results.push({ name, ok: !!ok, seen }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${seen ? `  · ${String(seen).slice(0, 200)}` : ''}`); };

async function open(b, off = '') {
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.clock.install({ time: new Date('2026-11-20T14:20:00') });
  await p.addInitScript(() => { localStorage.setItem('welcomed', 'yes'); localStorage.setItem('device', JSON.stringify({ theme: 'light' })); });
  await p.goto(URL + (off ? `/?off=${off}` : '/')); await p.waitForTimeout(1500);
  await p.getByText('Got it').click({ timeout: 400 }).catch(() => {});
  return { p, errors };
}
const menu = (p) => p.evaluate(() => [...(document.querySelector('[role="menu"]')?.children ?? [])]
  .map((n) => (n.tagName === 'HR' ? '---' : `${n.querySelector('.label')?.textContent}${n.querySelector('kbd') ? ` [${n.querySelector('kbd').textContent}]` : ''}`)));
const file = (p) => p.evaluate(() => window.__files.get('Days/2026/2026-11-20.md'));
const text = (p) => p.locator('body').innerText();
async function fullPage(p) {
  await p.locator('.column:not(.right)').getByText('Open ›').first().click(); await p.waitForTimeout(400);
  await p.locator('[data-surface="peek:left"] button[data-tip="Expand"], [data-surface="peek:left"] button[title="Expand"]').first().click(); await p.waitForTimeout(400);
  await p.getByText('Full page ›').first().click(); await p.waitForTimeout(900);
}
const ribbon = (p, t) => p.locator('.ribbons button').filter({ hasText: new RegExp(`^${t}$`) }).click();
const row = (p, t) => p.locator('.book-page [data-row]').filter({ hasText: t }).first();
const rightClick = async (p, locator) => { await locator.click({ button: 'right', position: { x: 30, y: 8 } }); await p.waitForTimeout(150); };
const pick = async (p, label) => { await p.locator('[role="menu"] button').filter({ hasText: label }).first().click(); await p.waitForTimeout(500); };

(async () => {
  const b = await chromium.launch();
  {
    // 1 · Every line's right-click menu, as 1.16.0 (the same pages and changes the snapshot was taken with).
    const { p, errors } = await open(b);
    await fullPage(p);
    const seen = {};
    async function page(name, before) {
      await before(); await p.waitForTimeout(800);
      const rows = p.locator('.book-page [data-row]');
      for (let i = 0, n = await rows.count(); i < n; i++) {
        const t = (await rows.nth(i).locator('.text').first().innerText().catch(() => '')).trim().slice(0, 40) || `row${i}`;
        await rightClick(p, rows.nth(i));
        seen[`${name} · ${t}`] = await menu(p);
        await p.keyboard.press('Escape'); await p.waitForTimeout(100);
      }
    }
    await page('Day', () => ribbon(p, 'Day'));
    await rightClick(p, row(p, 'Buy vitamins')); await pick(p, 'Cancel');
    await rightClick(p, row(p, 'Phaser fits')); await pick(p, 'Put under the line above');
    await page('Day after changes', async () => {});
    await page('Yesterday', () => p.locator('.book-page nav[aria-label="Before and after"] button').first().click());
    for (const t of ['Month', 'Future', 'Someday']) await page(t, () => ribbon(p, t));
    const diff = Object.keys(BEFORE).filter((k) => k !== 'outside event' && k !== 'empty space' && JSON.stringify(seen[k]) !== JSON.stringify(BEFORE[k]));
    check('Right-click on every journal line (open, Top 3, done, moved, cancelled, nested, Someday, Future, Month) is the same as 1.16.0',
      diff.length === 0 && Object.keys(seen).length === Object.keys(BEFORE).length - 2, diff.length ? `${diff[0]}: ${(seen[diff[0]] || []).join(' / ')}` : `${Object.keys(seen).length} menus`);
    // 2 · The items work.
    await ribbon(p, 'Day'); await p.waitForTimeout(600);
    await rightClick(p, row(p, 'Room cleanup')); await pick(p, 'Done');
    check('Right-click → Done ticks the line', /- \[x\] Room cleanup/.test(await file(p)), ((await file(p)).match(/.*Room cleanup.*/) || [''])[0]);
    const dialogs = () => p.locator('[role="dialog"]').count();
    const none = (await dialogs()) === 0;
    await rightClick(p, row(p, 'Request reimbursement')); await pick(p, 'Move to…');
    check('Right-click → Move to… opens the move picker in the row', none && (await dialogs()) > 0);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    const closedAgain = (await dialogs()) === 0;
    await rightClick(p, row(p, 'Request reimbursement')); await pick(p, 'Tag…');
    check('Right-click → Tag… opens the tag picker in the row', closedAgain && (await dialogs()) > 0);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    const editing = () => p.locator('.book-page input[aria-label="Edit line"]').inputValue({ timeout: 500 }).catch(() => '');
    const before = await editing();
    await rightClick(p, row(p, 'Request reimbursement')); await pick(p, 'Edit');
    const after = await editing();
    check('Right-click → Edit opens the line for editing', !before && /Request reimbursement/.test(after), after);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    // 3 · Empty space: Report this… and the quick menu only.
    await p.mouse.click(5, 1070, { button: 'right' }); await p.waitForTimeout(150);
    check('Right-click on empty space: Report this… and the quick menu, as 1.16.0', JSON.stringify(await menu(p)) === JSON.stringify(BEFORE['empty space']));
    await p.keyboard.press('Escape');
    check('No errors (the right-click menus)', errors.length === 0, errors.join(' | '));
    await p.close();
  }
  {
    // 4 · An outside event: Write in today's log, as 1.16.0, and it writes.
    const { p, errors } = await open(b);
    await p.locator('.column.right').getByText('Open ›').first().click(); await p.waitForTimeout(400);
    await p.locator('[data-surface="peek:right"] button[title="Expand"], [data-surface="peek:right"] button[data-tip="Expand"]').first().click(); await p.waitForTimeout(600);
    await p.getByRole('tab', { name: 'Month', exact: true }).first().click(); await p.waitForTimeout(400);
    await p.locator('.strip [data-outside]').first().click({ button: 'right' }); await p.waitForTimeout(200);
    check('Right-click on an outside event is the same as 1.16.0 (Write in today\'s log)', JSON.stringify(await menu(p)) === JSON.stringify(BEFORE['outside event']), (await menu(p)).join(' / '));
    await pick(p, "Write in today's log");
    check('…and it writes your own line in today\'s log', /- \(o\) 09\.00–09\.30 Team standup/.test(await file(p)));
    check('No errors (outside event)', errors.length === 0, errors.join(' | '));
    await p.close();
  }
  {
    // 5 · Ctrl+K with a line selected, and Help's groups.
    const { p, errors } = await open(b);
    await p.locator('.column:not(.right)').getByText('Open ›').first().click(); await p.waitForTimeout(400);
    await p.locator('[data-surface="peek:left"] button[data-tip="Expand"], [data-surface="peek:left"] button[title="Expand"]').first().click(); await p.waitForTimeout(500);
    await p.getByRole('tab', { name: 'Day', exact: true }).first().click(); await p.waitForTimeout(500);
    await p.keyboard.press('Control+k'); await p.waitForTimeout(400);
    check('Ctrl+K with no line selected lists no line actions', !/The selected line/.test(await text(p)));
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    await p.locator('[data-row]').filter({ hasText: 'Buy vitamins' }).first().click({ position: { x: 60, y: 10 } }); await p.waitForTimeout(300);
    await p.keyboard.press('Control+k'); await p.waitForTimeout(400);
    const search = await p.locator('.body').first().innerText();
    check('Ctrl+K with a line selected: "The selected line" and its actions first', /^The selected line\s+Done\s+Space\s+Make it a priority\s+T\s+Move to…\s+M/.test(search), search.slice(0, 120).replace(/\n/g, ' | '));
    await p.keyboard.press('Control+k'); await p.waitForTimeout(400);
    check('A second Ctrl+K closes Search (B6.6; report 18 Dec)', !/The selected line/.test(await text(p)));
    await p.keyboard.press('Control+k'); await p.waitForTimeout(400);
    check('…and Ctrl+K opens it again, the selected line still first', /^The selected line/.test(await p.locator('.body').first().innerText()));
    await p.locator('.body').getByText('Done', { exact: true }).first().click(); await p.waitForTimeout(700);
    check('…and Done ticks that line (a click in Search lets go of the selection; the copy still acts)', /- \[x\] Buy vitamins/.test(await file(p)));
    await p.keyboard.press('Escape'); await p.waitForTimeout(300); await p.mouse.click(960, 700); await p.waitForTimeout(300);
    await p.keyboard.press('Shift+Slash'); await p.waitForTimeout(500);
    const help = await text(p);
    check('Help: the core groups, then Journal, Calendar and Focus, with "On a line" and "On an outside event"',
      /From any app[\s\S]*On the dashboard[\s\S]*Journal\s+Close the day[\s\S]*On a line\s+Space\s+Done[\s\S]*Calendar\s+Outside calendars…[\s\S]*On an outside event\s+Write in today's log[\s\S]*Focus\s+Focus/.test(help), help.slice(0, 160).replace(/\n/g, ' | '));
    check('Help: "Between lines" replaces the old "On a line" reference group', /Between lines\s+↑ ↓\s+Move between lines\s+Double-click\s+Edit/.test(help) && !/Top 3 · move · tag/.test(help));
    check('No errors (Ctrl+K and Help)', errors.length === 0, errors.join(' | '));
    await p.close();
  }
  for (const off of ['calendar', 'focus']) {
    // 6 · A module switched off takes its actions with it (C1.4).
    const { p, errors } = await open(b, off);
    await p.keyboard.press('Shift+Slash'); await p.waitForTimeout(500);
    const help = await text(p);
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    await p.mouse.click(5, 1070, { button: 'right' }); await p.waitForTimeout(150);
    const quick = await menu(p); await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    await p.keyboard.press('Control+k'); await p.waitForTimeout(300); await p.keyboard.type(off === 'calendar' ? 'outside cal' : 'pomodoro'); await p.waitForTimeout(400);
    const found = await text(p);
    if (off === 'calendar') check('Calendar off: no Calendar group in Help, no outside-calendar actions in Ctrl+K', !/On an outside event/.test(help) && !/Outside calendars…/.test(help) && !/Outside calendars…/.test(found) && /Journal\s+Close the day/.test(help));
    else check('Focus off: no Focus in the quick menu, Help or Ctrl+K', !quick.includes('Focus') && !/Focus\s+Focus/.test(help) && !/Hide the Focus card/.test(found) && quick.includes('Search [Ctrl+K]'), quick.join(' / '));
    check(`${off} off: no errors`, errors.length === 0, errors.join(' | '));
    await p.close();
  }
  await b.close();
  const passed = results.filter((r) => r.ok).length;
  console.log(`actions: ${passed}/${results.length} passed`);
  process.exitCode = passed === results.length ? 0 : 1;
})();
