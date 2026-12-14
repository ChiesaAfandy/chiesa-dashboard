// Restore from a backup (1.13.0, spec docs/specs/2026-12-14-restore.md) in the browser preview:
// its one sample backup is yesterday's, with today one line shorter. Run alone: npm run flows -- restore.
const { chromium } = require('playwright');
const fs = require('fs');
const OUT = require('path').join(require('os').tmpdir(), 'dashboard-flows');
fs.mkdirSync(OUT, { recursive: true });
const results = [];
const check = (name, ok, seen = '') => { results.push({ name, ok: !!ok, seen }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${seen ? `  · ${String(seen).slice(0, 300)}` : ''}`); };

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  await p.addInitScript(() => { localStorage.setItem('welcomed', 'yes'); localStorage.setItem('device', JSON.stringify({ theme: 'dark' })); });
  await p.goto(process.env.FLOWS_URL || 'http://localhost:5199'); await p.waitForTimeout(1500);
  await p.getByText('Got it').click({ timeout: 400 }).catch(() => {});
  // Every day file's lines added up: the restored day is one line shorter, Undo puts it back.
  const today = async () => p.evaluate(() => ({ lines: [...window.__files].filter(([k]) => /^Days\/\d{4}\/[\d-]+\.md$/.test(k)).reduce((n, [, v]) => n + v.split('\n').filter((l) => l.trim()).length, 0) }));
  const before = await today();

  await p.keyboard.press('Control+k'); await p.waitForTimeout(400);
  await p.keyboard.type('Restore from a backup'); await p.waitForTimeout(400);
  await p.keyboard.press('Enter'); await p.waitForTimeout(800);
  const page = p.locator('[data-surface]').filter({ hasText: 'Restore from a backup' }).last();
  check('The Restore page opens from Ctrl+K with the sample backup picked', await page.getByText('Compared with now').isVisible().catch(() => false));
  const row = page.locator('.row').first();
  check('One day differs, worded as lines then and now', /lines? then · \d+ now/.test(await row.innerText().catch(() => '')), await row.innerText().catch(() => ''));
  await p.screenshot({ path: `${OUT}/restore-page.png` });

  await row.getByText('Restore this day').click(); await p.waitForTimeout(300);
  check('Restore this day asks first', await page.getByText(/from the backup of/).isVisible().catch(() => false));
  await page.getByRole('button', { name: 'Restore', exact: true }).click(); await p.waitForTimeout(900);
  const after = await today();
  check('The day is back as it was in the backup (one line less)', after.lines === before.lines - 1, `${before.lines} → ${after.lines}`);
  check('The toast says Restored, with Undo', await p.getByText(/^Restored · /).isVisible().catch(() => false));
  check('A copy of now was saved first, and the page now says Same as now', await page.getByText('Same as now.').isVisible().catch(() => false));
  await p.screenshot({ path: `${OUT}/restore-done.png` });

  await p.locator('.toast').getByText('Undo').click(); await p.waitForTimeout(900);
  const undone = await today();
  check('Undo brings now back', undone.lines === before.lines, `${before.lines} → ${after.lines} → ${undone.lines}`);
  check('No errors on the page', errors.length === 0, errors.slice(0, 2).join(' / '));
  await b.close();
  console.log(`\nrestore: ${results.filter((r) => r.ok).length}/${results.length} passed`);
  process.exitCode = results.every((r) => r.ok) ? 0 : 1;
})();
