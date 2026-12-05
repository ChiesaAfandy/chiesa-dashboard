// Click-through checks in the browser preview (moved from Claude's workspace on 5 Dec). Run all: npm run flows.
// Older instructions (19–27 Nov), checked in the browser preview.
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = require('path').join(require('os').tmpdir(), 'dashboard-flows');
fs.mkdirSync(OUT, { recursive: true });
const VERSION = require('../../package.json').version;
const results = [];
const check = (name, ok, seen = '') => { results.push({ name, ok: !!ok, seen }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${seen ? `  · ${String(seen).slice(0, 200)}` : ''}`); };
async function open(time, opts = {}) {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: opts.w ?? 1920, height: opts.h ?? 1080 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.clock.install({ time: new Date(time) });
  await p.addInitScript((theme) => { localStorage.setItem('welcomed', 'yes'); localStorage.setItem('device', JSON.stringify({ theme })); }, opts.theme ?? 'dark');
  await p.goto((process.env.FLOWS_URL || 'http://localhost:5199')); await p.waitForTimeout(1500);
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
async function pick(p, text) { for (let i = 0; i < 3; i++) { if (await row(p, text).locator('.bar').count()) return; await row(p, text).locator('.text').first().click(); await p.waitForTimeout(350); } }

(async () => {
  let { b, p, errors } = await open('2026-11-20T14:20:00');
  // Dock / menu (19 Nov): Search on the dock, Settings in the strip, the menu holds modules only
  check('Search key on the dock', await p.locator('nav.dock').getByText('Search').count() > 0);
  check('Settings key in the system strip', await p.locator('.strip button[title^="Settings"], .strip [aria-label^="Settings"]').count() > 0);
  await p.locator('.strip button[title^="Settings"]').hover(); await p.waitForTimeout(400);
  check('Hide and Overlay appear on Settings (2 Dec)', await p.locator('.strip').getByText('Hide').count() > 0 && await p.locator('.strip').getByText('Overlay').count() > 0);
  await p.mouse.move(900, 400); await p.waitForTimeout(800);
  await p.locator('nav.dock [aria-label="Home"], nav.dock [title="Home"]').first().click(); await p.waitForTimeout(500);
  const menu = await p.locator('nav.dock').innerText();
  check('Home menu holds modules (no Settings/Search inside the shelf)', !/Settings/.test(menu.replace('Search', '')), menu.replace(/\s+/g, ' '));
  await p.screenshot({ path: `${OUT}/10-menu.png` });
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // Peek closes on a click outside (19 Nov)
  await p.locator('.column:not(.right)').getByText('Open ›').first().click(); await p.waitForTimeout(500);
  const before = await p.locator('[data-surface^="peek:"]').count();
  await p.mouse.click(960, 600); await p.waitForTimeout(500);
  check('A click outside a peek closes it', before > 0 && await p.locator('[data-surface^="peek:"]').count() === 0, `${before} → ${await p.locator('[data-surface^="peek:"]').count()}`);
  // Settings: rail, Intentions row, Delete all data, version, reports folder, theme
  await p.locator('.strip button[title^="Settings"], .strip [aria-label^="Settings"]').first().click(); await p.waitForTimeout(700);
  const settings = await p.locator('body').innerText();
  check('Settings: a rail of sections', ['Look', 'Overlay', 'Journal', 'Files and safety', 'Start over'].every((w) => settings.includes(w)));
  check('Settings: Intentions (like reminders, 26 Nov)', /Intentions/.test(settings));
  check('Settings: Delete all data (19 Nov)', /Delete all data/.test(settings));
  check('Settings: Theme / dark mode (19 Nov)', /Theme/.test(settings) && /Dark|dark/.test(settings));
  check('Settings: where reports go is shown (19 Nov)', /Reports/.test(settings));
  await p.screenshot({ path: `${OUT}/11-settings.png` });
  await p.keyboard.press('Escape'); await p.waitForTimeout(400);
  // Help with shortcuts (19 Nov)
  await p.keyboard.press('?'); await p.waitForTimeout(600);
  const help = await p.locator('body').innerText();
  check('Help lists the shortcuts (19 Nov)', /Ctrl\+Alt|Ctrl\+K/.test(help));
  check('Help shows the version (in the preview: "dev")', help.includes(`Chiesa Dashboard ${VERSION}`) || help.includes('Chiesa Dashboard dev'), (help.match(/Chiesa Dashboard \S+/) || ['(none)'])[0]);
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);

  // Day page: week ‹ ›, day ‹ ›
  await full(p);
  check('Day page: ‹ › day chips and week arrows (26 Nov)', await p.locator('.book-page nav[aria-label="Before and after"] button').count() >= 2 && await p.locator('.weeknav button').count() === 2);
  // Right-click on a line: words incl. "Make it an event"
  await row(p, 'Buy vitamins').click({ button: 'right' }); await p.waitForTimeout(400);
  const ctxm = await p.locator('[role="menu"]').innerText().catch(() => '');
  check('Right-click a line: Done · Priority · Move to · Tag · Edit · Make it an event…', ['Done', 'priority', 'Move to', 'Tag', 'Edit', 'Make it an event', 'Archive'].every((w) => ctxm.includes(w)), ctxm.replace(/\s+/g, ' '));
  await p.keyboard.press('Escape'); await p.waitForTimeout(300);
  // Drag handle visible on a picked line (26 Nov)
  await pick(p, 'Buy vitamins');
  check('A picked line has a drag grip', await row(p, 'Buy vitamins').locator('.grip').count() === 1);
  // Move from a past day: Next day = the day after the line's day (26 Nov 22.21/22.22)
  await p.locator('.book-page nav[aria-label="Before and after"] button').first().click(); await p.waitForTimeout(700);
  const pastHead = await p.locator('.book-page h1').first().innerText();
  const pastRows = await p.locator('.book-page [data-row]').count();
  check('Previous day opens (Thursday 19)', /Thursday 19/.test(pastHead), pastHead);
  // add a line on the past day and move it
  await p.locator('.book-page .line input').last().fill('Test move line'); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
  await pick(p, 'Test move line');
  await row(p, 'Test move line').locator('.bar .act').filter({ hasText: 'Move to' }).click(); await p.waitForTimeout(300);
  const mv = await p.locator('[role="dialog"]').innerText();
  check('Move to on a past day starts from that day ("Next day" = Fri 20)', /Next day\s*Fri 20/.test(mv) || /Tomorrow\s*Fri 20/.test(mv) || /Today\s*Fri 20/.test(mv), mv.replace(/\s+/g, ' ').slice(0, 120));
  await p.locator('[role="dialog"] .option').nth(1).click(); await p.waitForTimeout(600);
  let f19 = await file(p, day('2026-11-19'));
  check('The moved line shows → its new day in the file', /\[>\] Test move line .*→ \[\[2026-11-2\d\]\]/.test(f19 || ''), ((f19 || '').match(/.*Test move line.*/) || [''])[0]);
  await pick(p, 'Test move line');
  const barMoved = await row(p, 'Test move line').locator('.bar').innerText().catch(() => '');
  check('A moved line offers Bring back and Change date (26 Nov 22.12)', /Bring back/.test(barMoved) && /Change date/.test(barMoved), barMoved.replace(/\s+/g, ' '));
  await row(p, 'Test move line').locator('.bar .act').filter({ hasText: 'Bring back' }).click(); await p.waitForTimeout(600);
  f19 = await file(p, day('2026-11-19'));
  check('Bring back reopens it here', /- \[ \] Test move line/.test(f19 || ''), ((f19 || '').match(/.*Test move line.*/) || [''])[0]);
  // Day words on another day stay words (27 Nov 02.38)
  await p.locator('.book-page .line input').last().fill('Prepare untuk WO besok'); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
  f19 = await file(p, day('2026-11-19'));
  check('On a past day, "besok" stays a word on that day', /Prepare untuk WO besok/.test(f19 || ''));
  // Month ‹ ›, Future quarter ‹ › Now
  await p.locator('.ribbons button').filter({ hasText: 'Month' }).click(); await p.waitForTimeout(700);
  const monthNav = await p.locator('.book-page nav[aria-label="Before and after"]').innerText().catch(() => '');
  check('Month page: ‹ Oct · Dec › always there (26 Nov)', /Oct/.test(monthNav) && /Dec/.test(monthNav), monthNav.replace(/\s+/g, ' '));
  await p.locator('.ribbons button').filter({ hasText: 'Future' }).click(); await p.waitForTimeout(700);
  const fut = await p.locator('.spread').innerText();
  check('Future page: walks a quarter (‹ ›)', await p.locator('.book-page nav[aria-label="Before and after"] button').count() >= 2, fut.split('\n').slice(0, 4).join(' | '));
  await p.screenshot({ path: `${OUT}/12-future.png` });
  check('No page errors (older flows)', errors.length === 0, errors.slice(0, 2).join(' / '));
  await b.close();

  // Any monitor shape (26 Nov 21.13): 2560×1080 ultrawide and 1920×1200
  for (const [w, h] of [[2560, 1080], [1920, 1200], [2560, 1440]]) {
    ({ b, p, errors } = await open('2026-11-20T14:20:00', { w, h }));
    const box = await p.evaluate(() => { const s = document.querySelector('.strip')?.getBoundingClientRect(); const c = document.querySelector('.column.right')?.getBoundingClientRect(); return { strip: s && Math.round(s.right), col: c && Math.round(c.right), w: innerWidth, sw: document.documentElement.scrollWidth }; });
    check(`Fills a ${w}×${h} screen: right parts at the right edge, no sideways scroll`, box.sw <= w && box.strip > w - 120 && box.col > w - 140, JSON.stringify(box));
    await p.screenshot({ path: `${OUT}/13-screen-${w}x${h}.png` });
    await b.close();
  }

  // Light theme: Close the day and the Day page
  ({ b, p, errors } = await open('2026-11-20T21:40:00', { theme: 'light' }));
  await full(p);
  await p.screenshot({ path: `${OUT}/14-day-light.png` });
  await p.locator('.close-key button').click(); await p.waitForTimeout(900);
  await p.screenshot({ path: `${OUT}/15-close-light.png` });
  check('Light theme renders Close the day without errors', errors.length === 0, errors.join(' / '));
  await b.close();

  fs.writeFileSync(`${OUT}/older-results.json`, JSON.stringify(results, null, 1));
  console.log(`
older: ${results.filter((r) => r.ok).length}/${results.length} passed`);
  process.exitCode = results.every((r) => r.ok) ? 0 : 1;
})();
