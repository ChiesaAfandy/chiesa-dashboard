// Roles (foundation B3, spec 2026-12-17-roles): with any one module switched off (`?off=` in the browser preview),
// the clock, the pill, Settings and the Calendar's day link still work, with no errors; and the clock opens the
// calendar view and a second click closes it. Run alone: npm run flows -- roles.
const { chromium } = require('playwright');
const results = [];
const check = (name, ok, seen = '') => { results.push({ name, ok: !!ok, seen }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${seen ? `  · ${seen}` : ''}`); };

async function open(off) {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await p.clock.install({ time: new Date('2026-11-20T10:00:00') });
  await p.addInitScript(() => { localStorage.setItem('welcomed', 'yes'); localStorage.setItem('device', JSON.stringify({ theme: 'light' })); });
  await p.goto((process.env.FLOWS_URL || 'http://localhost:5199') + (off ? `/?off=${off}` : '/'));
  await p.waitForTimeout(1800);
  await p.getByText('Got it').click({ timeout: 400 }).catch(() => {});
  return { b, p, errors };
}
const clock = (p) => p.locator('div.clock button.clock').click().then(() => p.waitForTimeout(600));
const text = (p) => p.locator('body').innerText();
const pill = async (p) => (await p.locator('.next .chip').count()) === 1;
const settings = (p) => p.getByRole('button', { name: 'Settings', exact: true }).last().click().then(() => p.waitForTimeout(600));

(async () => {
  {
    const { b, p, errors } = await open('');
    const before = /Open in the Journal ›/.test(await text(p));
    await clock(p); const one = /Open in the Journal ›/.test(await text(p));
    await clock(p); const two = /Open in the Journal ›/.test(await text(p));
    check('All on: the clock opens the calendar view, whose day link names the day page; a second click closes it', !before && one && !two, `before ${before}, one ${one}, two ${two}`);
    check('All on: the pill shows', await pill(p));
    await settings(p); const t = await text(p);
    check('All on: Settings lists the three modules with their own notes, and no "Used for" row', /Day, Month, Future, Someday/.test(t) && /and the clock opens it/.test(t) && /Pomodoro, Timer and Stopwatch/.test(t) && !/Used for/.test(t));
    check('All on: no errors', errors.length === 0, errors.slice(0, 2).join(' / '));
    await b.close();
  }
  {
    const { b, p, errors } = await open('calendar');
    await clock(p);
    check('Calendar off: the clock click does nothing and the pill still shows', await pill(p) && !/Open in the Journal ›/.test(await text(p)));
    await settings(p);
    check('Calendar off: Settings still lists the Calendar', /and the clock opens it/.test(await text(p)));
    check('Calendar off: no errors', errors.length === 0, errors.slice(0, 2).join(' / '));
    await b.close();
  }
  {
    const { b, p, errors } = await open('focus');
    check('Focus off: no Focus key by the clock', (await p.locator('.focus').count()) === 0);
    await clock(p);
    check('Focus off: the clock still opens the calendar view', /Open in the Journal ›/.test(await text(p)));
    check('Focus off: no errors', errors.length === 0, errors.slice(0, 2).join(' / '));
    await b.close();
  }
  {
    const { b, p, errors } = await open('journal');
    await clock(p); const t = await text(p);
    check('Journal off: the clock opens the calendar view, whose link says "full page"', /Open full page ›/.test(t) && !/in the Journal|in the undefined/.test(t), (t.match(/Open [^\n›]*›/g) || []).join(' / '));
    check('Journal off: the pill still shows', await pill(p));
    check('Journal off: no errors', errors.length === 0, errors.slice(0, 2).join(' / '));
    await b.close();
  }
  console.log(`\nroles: ${results.filter((r) => r.ok).length}/${results.length} passed`);
  process.exitCode = results.every((r) => r.ok) ? 0 : 1;
})();
