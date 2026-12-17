// Home layout audit: opens Home in many combinations (peeks, panels, the Focus
// card, tools, rituals, moved widgets) and reports every box that overlaps
// another, or leaves the 1920 × 1080 screen. Run with the dev server up:
//   node tools/layout-audit.cjs (starts the dev server if none is running) [--shots dir]
// A "box" is a top-level [data-hit] surface (what overlay mode lets you click).
// Overlaps that are part of the design are listed in ALLOWED.
const { chromium } = require('playwright');
const URL = process.env.URL ?? 'http://localhost:5199/';
const shots = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;

// Designed overlaps (names as reported below).
const ALLOWED = [
  ['clock', 'diamond:Focus'], // the Focus diamond sits on the clock's corner
  ['clock', 'chip'], // the chip starts under the clock's right corner
  ['section.tool', 'section.panel'], ['section.tool', 'section.calendar'], ['section.tool', 'section.settings'], // a centre tool floats over a panel that borrows the centre
  ['section.card', 'div.drawer'], ['section.card', 'button.drawer'], // the Journal's drawer (Close the day, the add line) tucks 12 px under the Today card
];

async function boxes(page) {
  return page.evaluate(() => {
    const out = [];
    const name = (el) => {
      const label = el.getAttribute('aria-label') || el.getAttribute('title') || '';
      const cls = typeof el.className === 'string' ? el.className.split(' ').filter((c) => !c.startsWith('svelte-'))[0] : '';
      if (el.closest('.clock') && !el.closest('.clock').parentElement.closest('[data-hit]')) return 'clock';
      if (el.classList.contains('chip')) return 'chip';
      if (el.dataset.hit === 'diamond') return `diamond:${label || cls}`;
      return `${el.tagName.toLowerCase()}.${cls}${label ? `[${label}]` : ''}`;
    };
    for (const el of document.querySelectorAll('[data-hit]')) {
      if (el.parentElement?.closest('[data-hit]')) continue; // only top-level surfaces
      if (!el.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
      const r = el.getBoundingClientRect();
      if (r.width < 2 || r.height < 2) continue;
      out.push({ name: name(el), x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height) });
    }
    return out;
  });
}

function problems(list) {
  const found = [];
  const allowed = (a, b) => ALLOWED.some(([p, q]) => (a.startsWith(p) && b.startsWith(q)) || (a.startsWith(q) && b.startsWith(p)));
  for (let i = 0; i < list.length; i++) {
    const a = list[i];
    if (a.x < 0 || a.y < 0 || a.x + a.w > 1920 || a.y + a.h > 1080) found.push(`off screen: ${a.name} (${a.x},${a.y} ${a.w}×${a.h})`);
    for (let j = i + 1; j < list.length; j++) {
      const b = list[j];
      const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
      const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
      if (w > 2 && h > 2 && !allowed(a.name, b.name)) found.push(`overlap ${w}×${h}: ${a.name} (${a.x},${a.y} ${a.w}×${a.h}) ⟷ ${b.name} (${b.x},${b.y} ${b.w}×${b.h})`);
    }
  }
  return found;
}

const click = (p, sel, text) => (text ? p.locator(sel).getByText(text, { exact: true }).first() : p.locator(sel).first()).click();
const peekOf = (p, sel) => p.locator(sel).getByText('Open ›').first().click();
const S = {
  'home': async () => {},
  'focus card': async (p) => p.getByText('Focus', { exact: true }).last().click(),
  'focus card + its peek': async (p) => { await S['focus card'](p); await peekOf(p, '.by-clock'); },
  'journal peek': async (p) => peekOf(p, '.column:not(.right)'),
  'focus card + journal peek': async (p) => { await S['focus card'](p); await peekOf(p, '.column:not(.right)'); },
  'calendar peek': async (p) => peekOf(p, '.column.right'),
  'journal + calendar peeks': async (p) => { await peekOf(p, '.column:not(.right)'); await peekOf(p, '.column.right'); },
  'focus card + journal + calendar peeks': async (p) => { await S['focus card'](p); await S['journal + calendar peeks'](p); },
  'journal panel': async (p) => { await peekOf(p, '.column:not(.right)'); await click(p, '[data-surface="peek:left"] button[title="Expand"], [data-surface="peek:left"] button[data-tip="Expand"]'); },
  'journal panel + calendar peek': async (p) => { await S['journal panel'](p); await peekOf(p, '.column.right'); },
  'calendar panel': async (p) => { await peekOf(p, '.column.right'); await click(p, '[data-surface="peek:right"] button[title="Expand"], [data-surface="peek:right"] button[data-tip="Expand"]'); },
  'journal panel + calendar panel': async (p) => { await S['journal panel'](p); await S['calendar panel'](p); },
  'focus card + calendar panel': async (p) => { await S['focus card'](p); await S['calendar panel'](p); },
  'focus panel + calendar peek': async (p) => { await S['focus card'](p); await peekOf(p, '.by-clock'); await click(p, '[data-surface="peek:left"] button[title="Expand"], [data-surface="peek:left"] button[data-tip="Expand"]'); await peekOf(p, '.column.right'); },
  // Full pages keep the system strip bottom right: nothing may run under it (foundation B5.2).
  'journal full page': async (p) => { await S['journal panel'](p); await p.getByText('Full page ›').first().click(); },
  'calendar full page': async (p) => { await S['calendar panel'](p); await p.getByText('Full page ›').first().click(); },
  'calendar full page · activity': async (p) => { await S['calendar full page'](p); await p.getByRole('tab', { name: 'Activity' }).first().click(); },
  'home menu': async (p) => click(p, 'nav.dock [data-hit="diamond"][title="Home"], nav.dock [aria-label="Home"]'),
  'compact': async (p) => { await click(p, '.strip button[title^="Compact"]'); await p.waitForTimeout(300); },
  'compact row': async (p) => { await S['compact'](p); await click(p, '.strip > button, .strip > * > button[aria-expanded]'); await p.waitForTimeout(300); },
  'compact + focus card': async (p) => { await S['compact'](p); await click(p, 'div.focus button'); },
  'compact from a panel': async (p) => { await S['journal panel'](p); await S['compact'](p); },
  'search': async (p) => { await p.keyboard.press('Control+k'); },
  'search + journal peek': async (p) => { await S['journal peek'](p); await p.keyboard.press('Control+k'); },
  'search + both peeks (they stay)': async (p) => { await S['journal + calendar peeks'](p); await p.keyboard.press('Control+k'); },
  'search + journal panel': async (p) => { await S['journal panel'](p); await p.keyboard.press('Control+k'); },
  'settings': async (p) => { await p.keyboard.press('Control+k'); await p.getByRole('button', { name: 'Settings' }).first().click(); },
  'add line': async (p) => click(p, '.add button'),
  'add line + calendar peek': async (p) => { await click(p, '.add button'); await peekOf(p, '.column.right'); },
  'close the day': async (p) => click(p, '.chip'),
  'focus running': async (p) => { await S['focus card'](p); await p.locator('.by-clock').getByText('Start', { exact: true }).first().click(); },
  'toast (ticked a task)': async (p) => { await p.locator('.column .rows .mark, .column .rows button').first().click(); },
};
const MOVED = { 'journal.today': 'right', 'calendar.week': 'left' };

(async () => {
  const stopServer = await require('./dev-server.cjs')(); // starts one on 5199 if none is running
  const browser = await chromium.launch();
  let total = 0;
  for (const moved of [false, true]) {
    for (const [scene, act] of Object.entries(S)) {
      const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.clock.install({ time: new Date(2026, 10, 17, 21, 50) });
      await page.addInitScript((m) => {
        localStorage.setItem('welcomed', 'yes');
        if (m) { const k = 'device'; const d = JSON.parse(localStorage.getItem(k) ?? '{}'); d.widgetSides = m; localStorage.setItem(k, JSON.stringify(d)); }
      }, moved ? MOVED : null);
      await page.goto(URL);
      await page.waitForTimeout(1800);
      await page.getByText('Got it').click({ timeout: 500 }).catch(() => {});
      let failed = '';
      try { await act(page); } catch (e) { failed = String(e.message).split('\n')[0]; }
      await page.waitForTimeout(700);
      const list = await boxes(page);
      const found = problems(list);
      const title = `${moved ? '[widgets swapped] ' : ''}${scene}`;
      if (found.length || failed || errors.length) {
        console.log(`\n■ ${title}${failed ? `  (could not set up: ${failed})` : ''}`);
        for (const f of found) console.log('   ' + f);
        for (const e of errors) console.log('   error: ' + e);
      } else console.log(`✓ ${title}`);
      total += found.length;
      if (shots) await page.screenshot({ path: `${shots}/${title.replace(/[^\w]+/g, '_')}.png` });
      await page.close();
    }
  }
  console.log(`\n${total} problem(s)`);
  await browser.close();
  stopServer();
})();
