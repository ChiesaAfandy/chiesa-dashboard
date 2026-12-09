// Visual pass: screenshots of every main screen, so a change is looked at
// before it is delivered (compass §1 step 6). Run with the dev server up:
//   npx vite --port 5199   then   npm run visual [-- --only home,search] [-- --theme dark] [-- --css draft.css --out dir]
// Writes visual-pass/<scene>.png and visual-pass/index.html (a contact sheet
// to open in the browser). Look at every picture that a change touches.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const URL = process.env.URL ?? 'http://localhost:5199/';
const arg = (k) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : null);
const out = path.resolve(arg('--out') ?? 'visual-pass');
const only = arg('--only')?.split(',');
const theme = arg('--theme'); // Settings → Theme for every scene: light, dark, daynight (default by the scene's time)
const css = arg('--css') ? fs.readFileSync(arg('--css'), 'utf8') : null; // a draft stylesheet to try (theme options)
const bgFile = path.join(__dirname, 'fixtures', 'overlay-bg.jpg');
const bg = fs.existsSync(bgFile)
  ? `url(data:image/jpeg;base64,${fs.readFileSync(bgFile).toString('base64')}) center/cover`
  : 'linear-gradient(135deg, #2b3a55, #c75d4a 40%, #f4d35e 60%, #3d7a5a)';

// Steps. Each scene starts on a fresh Home.
const openSheet = (side) => (p) => p.locator(side === 'left' ? '.column:not(.right)' : '.column.right').getByText('Open ›').first().click();
const expand = (side) => (p) => p.locator(`[data-surface="peek:${side}"] button[data-tip="Expand"], [data-surface="peek:${side}"] button[title="Expand"]`).first().click();
const fullPage = (p) => p.getByText('Full page ›').first().click();
const tab = (name) => (p) => p.getByRole('tab', { name, exact: true }).first().click();
const focusCard = (p) => p.getByText('Focus', { exact: true }).last().click();
const key = (k) => (p) => p.keyboard.press(k);
const type = (t) => (p) => p.keyboard.type(t);

// time: the clock for the scene (default a weekday afternoon). size: [w, h]. overlay: game behind.
const AFTERNOON = '2026-11-20T14:20:00';
const SCENES = {
  'home': {},
  'home-evening': { time: '2026-11-20T21:40:00' },
  'home-125pct': { size: [1536, 864] },
  'compact': { steps: [(p) => p.locator('.strip button[title^="Compact"]').click()] },
  'compact-row': { steps: [(p) => p.locator('.strip button[title^="Compact"]').click(), (p) => p.locator('.strip button[aria-expanded]').click()] },
  'home-menu': { steps: [(p) => p.locator('nav.dock [data-hit="diamond"][title="Home"], nav.dock [aria-label="Home"]').first().click()] },
  'journal-sheet': { steps: [openSheet('left')] },
  'calendar-sheet': { steps: [openSheet('right')] },
  'calendar-sheet-week': { steps: [openSheet('right'), tab('Week')] },
  'journal-expanded': { steps: [openSheet('left'), expand('left')] },
  'calendar-expanded': { steps: [openSheet('right'), expand('right')] },
  'journal-full': { steps: [openSheet('left'), expand('left'), fullPage] },
  'journal-full-late': { time: '2026-11-28T00:07:59', size: [2560, 1440], steps: [openSheet('left'), expand('left'), fullPage] },
  'row-bar': { steps: [openSheet('left'), expand('left'), fullPage, (p) => p.locator('[data-row] .text').nth(0).click(), (p) => p.locator('.bar .word').filter({ hasText: 'Priority' }).first().click()] },
  'row-when': { steps: [openSheet('left'), expand('left'), fullPage, (p) => p.locator('[data-row]').filter({ hasText: 'Buy vitamins' }).locator('.text').first().click(), (p) => p.locator('.bar .word').filter({ hasText: 'When' }).first().click(), (p) => p.locator('.list button').nth(36).click()] },
  'add-when': { steps: [openSheet('left'), expand('left'), fullPage, (p) => p.locator('.when-key').last().click(), (p) => p.locator('.list button').nth(40).click(), (p) => p.locator('.list button').nth(6).click()] },
  'journal-full-evening': { time: '2026-11-20T21:40:00', steps: [openSheet('left'), expand('left'), fullPage] },
  'timeline-panel': { time: '2026-11-20T19:40:00', steps: [openSheet('left'), expand('left'), (p) => p.locator('[role="tab"]').filter({ hasText: 'Timeline' }).first().click()] },
  'timeline-full': { time: '2026-11-20T19:40:00', steps: [openSheet('left'), expand('left'), (p) => p.locator('[role="tab"]').filter({ hasText: 'Timeline' }).first().click(), (p) => p.getByText('Full page ›').first().click()] },
  'journal-full-month': { steps: [openSheet('left'), expand('left'), fullPage, (p) => p.getByRole('button', { name: 'Month' }).first().click()] },
  'calendar-full': { steps: [openSheet('right'), expand('right'), fullPage] },
  'calendar-week-hours': { steps: [openSheet('right'), expand('right'), tab('Week'), (p) => p.getByText('Show hours').first().click()] },
  'home-clash': { time: '2026-11-20T13:10:00' },
  'calendar-full-activity': { steps: [openSheet('right'), expand('right'), fullPage, tab('Activity')] },
  'calendar-full-agenda': { steps: [openSheet('right'), expand('right'), fullPage, tab('Agenda')] },
  'calendar-full-week': { steps: [openSheet('right'), expand('right'), fullPage, tab('Week')] },
  'calendar-activity': { steps: [openSheet('right'), expand('right'), tab('Activity')] },
  'calendar-agenda': { steps: [openSheet('right'), expand('right'), tab('Agenda')] },
  'settings-calendar-select': { steps: [(p) => p.getByRole('button', { name: 'Settings', exact: true }).last().click(), (p) => p.locator('.rail button').filter({ hasText: 'Calendar' }).first().click(), (p) => p.locator('.feed .select').last().scrollIntoViewIfNeeded(), (p) => p.waitForTimeout(500), (p) => p.locator('.feed .select').last().click()] },
  'add-line': { steps: [(p) => p.locator('.add button').first().click(), type('Call the venue tmr 15.00 #work')] },
  'search': { steps: [key('Control+k'), type('w')] },
  'search-outside': { steps: [key('Control+k'), type('design')] },
  'palette': { steps: [key('Control+k'), type('mon')] },
  'type-to-capture': { steps: [(p) => p.mouse.click(960, 700), type('Call the venue tmr 15.00')] },
  'settings': { steps: [(p) => p.getByRole('button', { name: 'Settings', exact: true }).last().click()] },
  'settings-calendar': { steps: [(p) => p.getByRole('button', { name: 'Settings', exact: true }).last().click(), (p) => p.locator('.rail button').filter({ hasText: 'Calendar' }).first().click()] },
  'settings-calendar-add': { steps: [(p) => p.getByRole('button', { name: 'Settings', exact: true }).last().click(), (p) => p.locator('.rail button').filter({ hasText: 'Calendar' }).first().click(), (p) => p.getByText('+ Add a calendar').click()] },
  'help': { steps: [(p) => p.mouse.click(960, 700), key('Shift+Slash')] },
  'focus-card': { steps: [focusCard] },
  'focus-running': { steps: [focusCard, (p) => p.locator('.by-clock').getByText('Start', { exact: true }).first().click()] },
  'close-the-day': { time: '2026-11-20T21:40:00', steps: [(p) => p.locator('.dock .slot.reminder button').first().click()] },
  'context-menu': { steps: [(p) => p.locator('.column .rows').first().click({ button: 'right' })] },
  'monitor-main': { steps: [(p) => p.locator('.strip button[title^="Move to the main"]').click()] },
  'overlay': { overlay: true },
  'overlay-hidden': { overlay: true, steps: [(p) => p.locator('.strip button[title^="Hide"]').click()] },
  'error-card': { steps: [(p) => p.evaluate(() => window.dispatchEvent(new PromiseRejectionEvent('unhandledrejection', { promise: Promise.resolve(), reason: new Error('Example error for the visual pass') })))] },
};

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch();
  const done = [];
  for (const [name, s] of Object.entries(SCENES)) {
    if (only && !only.includes(name)) continue;
    const [w, h] = s.size ?? [1920, 1080];
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.clock.install({ time: new Date(s.time ?? AFTERNOON) });
    await page.addInitScript(({ overlay, theme }) => {
      localStorage.setItem('welcomed', 'yes');
      const d = {};
      if (overlay) d.overlay = true;
      if (theme) d.theme = theme; // daynight · system · light · dark (Settings → Theme)
      localStorage.setItem('device', JSON.stringify(d));
    }, { overlay: !!s.overlay, theme });
    await page.goto(URL);
    await page.waitForTimeout(1200);
    await page.getByText('Got it').click({ timeout: 400 }).catch(() => {});
    if (css) await page.addStyleTag({ content: css });
    if (s.overlay) await page.addStyleTag({ content: `html,body{background:${bg} !important}` });
    let failed = '';
    for (const step of s.steps ?? []) {
      try { await step(page); } catch (e) { failed = String(e.message).split('\n')[0]; break; }
      await page.waitForTimeout(450);
    }
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(out, `${name}.png`) });
    console.log(`${failed || errors.length ? '■' : '✓'} ${name}${failed ? `  (could not set up: ${failed})` : ''}${errors.map((e) => `\n   error: ${e}`).join('')}`);
    done.push(name);
    await page.close();
  }
  await browser.close();
  const cards = done.map((n) => `<figure><a href="${n}.png"><img src="${n}.png" loading="lazy"></a><figcaption>${n}</figcaption></figure>`).join('\n');
  fs.writeFileSync(path.join(out, 'index.html'), `<!doctype html><meta charset="utf-8"><title>Visual pass</title>
<style>body{font:14px system-ui;margin:16px;background:#eee}main{display:grid;grid-template-columns:repeat(auto-fill,minmax(460px,1fr));gap:16px}
figure{margin:0;background:#fff;padding:8px;border-radius:6px}img{width:100%;display:block}figcaption{padding-top:6px}</style>
<h1>Visual pass · ${new Date().toLocaleString()}${theme ? ` · ${theme}` : ''}</h1><main>${cards}</main>`);
  console.log(`\n${done.length} screens → ${path.join(out, 'index.html')}`);
})();
