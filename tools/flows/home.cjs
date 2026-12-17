// The hover list (1.16.0, foundation D16, spec docs/specs/2026-12-17-hover-list.md): a count on Home shows what it
// is. The clock's clash at once, This week's days after the tooltip's delay (at once on keyboard focus); any key
// or press hides it; a click still opens what it opened. Sample day: Fri 20 Nov 2026, 13.10.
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
const list = (p) => p.locator('.hover-list').innerText({ timeout: 200 }).catch(() => '');
const away = async (p) => { await p.mouse.move(960, 520); await p.waitForTimeout(150); };
const state = (p) => p.evaluate(() => [...document.querySelectorAll('[data-surface]')].map((n) => n.getAttribute('data-surface'))
  .filter((s) => s !== 'menu shelf' && s !== 'adding').join('|') || '-');

(async () => {
  const b = await chromium.launch();
  const { p, errors } = await open(b, '2026-11-20T13:10:00');

  // The clock: a clash group shows its list beside the clock at once; the date stays under the time.
  await p.locator('.clock line.hit[data-tip-list]').first().hover({ force: true }); await p.waitForTimeout(120);
  let seen = await list(p);
  check('Clock clash: the list shows at once with all three names', /1\.30 PM · 3 planned/.test(seen) && ['Fitting with Rina', 'Call with the florist', 'Design review with FXMedia'].every((t) => seen.includes(t)), seen.replace(/\s+/g, ' '));
  check('Clock clash: the outside event names its calendar', /Design review with FXMedia\s*· Work/.test(seen), seen.replace(/\s+/g, ' '));
  const date = await p.locator('.clock .date').innerText();
  check('Clock clash: the date stays under the time', /20 \/ 11/.test(date), date);
  const box = await p.locator('.hover-list').boundingBox().catch(() => null), clock = await p.locator('button.clock').boundingBox();
  check('Clock clash: the list sits beside the clock, inside the screen', box && clock && box.x >= clock.x + clock.width && box.x + box.width <= 1920 && box.y >= 0 && box.y + box.height <= 1080, JSON.stringify(box));
  // One clash group is one target: moving to another of its lines keeps the same list (no blink, review 1).
  await p.evaluate(() => { document.querySelector('.hover-list').dataset.seen = 'yes'; });
  const lines = p.locator('.clock line.hit[data-tip-list]');
  await lines.nth((await lines.count()) - 1).hover({ force: true }); await p.waitForTimeout(120);
  check('Clock clash: moving along the group keeps the same list', (await p.evaluate(() => document.querySelector('.hover-list')?.dataset.seen)) === 'yes');
  // The pointer leaving the window hides it (review 2).
  await p.evaluate(() => document.querySelector('.clock line.hit[data-tip-list]').dispatchEvent(new PointerEvent('pointerout', { bubbles: true, relatedTarget: null })));
  await p.waitForTimeout(80);
  check('Clock: the list hides when the pointer leaves the window', !(await list(p)));
  await away(p);
  check('Clock: the list hides when the pointer leaves', !(await list(p)));

  // A single thing on the clock keeps its name under the time, as before.
  const singles = p.locator('.clock line.hit:not([data-tip-list])');
  if (await singles.count()) {
    await singles.first().hover({ force: true }); await p.waitForTimeout(120);
    const named = await p.locator('.clock .date').innerText();
    check('Clock single: named under the time, no list', !(await list(p)) && /\d\.\d\d (AM|PM) /.test(named), named);
    await away(p);
  }

  // This week: after the tooltip's delay; the day's own items, 5 rows, then "+N more".
  const fri = p.locator('.col').nth(4);
  // The delay runs from entering the day, not from the last part crossed (review 3).
  const fb = await fri.boundingBox();
  await p.mouse.move(fb.x + fb.width / 2, fb.y + 8); await p.waitForTimeout(300);
  await p.mouse.move(fb.x + fb.width / 2, fb.y + fb.height - 6, { steps: 4 }); await p.waitForTimeout(300);
  check('This week: the delay runs from entering the day', /Fri 20 Nov/.test(await list(p)));
  await away(p);
  await fri.hover(); await p.waitForTimeout(200);
  const early = await list(p);
  await p.waitForTimeout(600);
  seen = await list(p);
  check('This week: no list before the delay, then the day\'s list', !early && /Fri 20 Nov · 11 planned/.test(seen) && /\+6 more/.test(seen), `${early ? 'early!' : 'waited'} · ${seen.replace(/\s+/g, ' ')}`);
  check('This week: timed first in time order, outside events left out', /11\.00 AM\s+Send the venue the guest count\s+1\.30 PM\s+Fitting with Rina\s+2\.00 PM\s+Call with the florist/.test(seen) && !/FXMedia/.test(seen), seen.replace(/\s+/g, ' '));
  check('This week: the day keeps "Open Fri 20 Nov" as its spoken name', (await fri.getAttribute('aria-label')) === 'Open Fri 20 Nov' && !(await fri.getAttribute('title')));
  await p.screenshot({ path: `${OUT}/home-hover-week.png` });
  await away(p);

  // A day with one to-do: "1 planned" and "to do …".
  await p.mouse.click(960, 700); await p.keyboard.type('Buy stamps tmr', { delay: 20 }); await p.waitForTimeout(300);
  await p.keyboard.press('Enter'); await p.waitForTimeout(1200); await away(p);
  await p.locator('.col').nth(5).hover(); await p.waitForTimeout(800);
  seen = await list(p);
  check('A day with one to-do shows "1 planned" and "to do Buy stamps"', /Sat 21 Nov · 1 planned/.test(seen) && /to do\s+Buy stamps/.test(seen), seen.replace(/\s+/g, ' '));
  await away(p);

  // The keyboard: a day that gets focus shows its list at once; any key hides it.
  await p.keyboard.press('Shift');
  await fri.focus(); await p.waitForTimeout(80);
  seen = await list(p);
  check('Keyboard focus on a day: the list shows at once', /Fri 20 Nov · 11 planned/.test(seen), seen.replace(/\s+/g, ' ').slice(0, 60));
  await p.keyboard.press('Shift'); await p.waitForTimeout(80);
  check('Any key hides it', !(await list(p)));
  await p.keyboard.press('ArrowRight'); await p.waitForTimeout(80);
  seen = await list(p);
  check('← → move to the next day and show its list', /Sat 21 Nov · 1 planned/.test(seen), seen.replace(/\s+/g, ' ').slice(0, 60));
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);

  // A click still opens what it opened: the day, the Calendar.
  await away(p);
  await fri.click(); await p.waitForTimeout(600);
  let s = await state(p);
  check('A click on a day still opens the Calendar on that day (and hides the list)', /peek:right/.test(s) && !(await list(p)), s);
  await p.keyboard.press('Escape'); await p.waitForTimeout(400); await away(p);
  await p.locator('.clock line.hit[data-tip-list]').first().click({ force: true }); await p.waitForTimeout(600);
  s = await state(p);
  check('A click on the clock\'s clash still opens the Calendar (and hides the list)', s !== '-' && !(await list(p)), s);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);

  check('No page errors', errors.length === 0, errors.slice(0, 2).join(' / '));
  await b.close();
  const passed = results.filter((r) => r.ok).length;
  console.log(`home: ${passed}/${results.length} passed`);
  process.exitCode = passed === results.length ? 0 : 1;
})();
