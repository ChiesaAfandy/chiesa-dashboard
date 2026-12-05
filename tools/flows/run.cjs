// npm run flows: click-through checks in the browser preview, the way Chiesa uses the app.
// Starts the dev server on 5199 if it isn't running, runs every flow file, prints one summary line,
// exits 1 if anything failed. Screenshots and results: <temp>/dashboard-flows/.
//   npm run flows                 all files
//   npm run flows -- interactions only the files whose name contains a given word
const { spawn, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const http = require('http');

const dir = __dirname;
const app = path.resolve(dir, '../..');
const only = process.argv.slice(2);
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.cjs') && f !== 'run.cjs' && (!only.length || only.some((w) => f.includes(w))));
const up = () => new Promise((ok) => http.get('http://localhost:5199', (r) => { r.resume(); ok(true); }).on('error', () => ok(false)));

(async () => {
  let server = null;
  if (!(await up())) {
    server = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['vite', '--port', '5199', '--strictPort'], { cwd: app, stdio: 'ignore' });
    for (let i = 0; i < 60 && !(await up()); i++) await new Promise((r) => setTimeout(r, 500));
    if (!(await up())) { console.error('The dev server did not start on 5199.'); server.kill(); process.exit(1); }
  }
  const summary = [];
  for (const f of files) {
    const r = spawnSync(process.execPath, [path.join(dir, f)], { cwd: app, encoding: 'utf8', timeout: 600000 });
    const out = `${r.stdout || ''}${r.stderr || ''}`;
    const fails = out.split('\n').filter((l) => l.startsWith('FAIL'));
    const line = (out.match(/^[a-z-]+: \d+\/\d+ passed$/m) || [`${f}: crashed (exit ${r.status})`])[0];
    summary.push({ f, ok: r.status === 0, line, fails, tail: r.status === 0 ? '' : out.split('\n').slice(-8).join('\n') });
  }
  if (server) server.kill();
  for (const s of summary) {
    console.log(`${s.ok ? '✓' : '✗'} ${s.line}`);
    for (const l of s.fails) console.log(`    ${l}`);
    if (!s.ok && !s.fails.length) console.log(s.tail.replace(/^/gm, '    '));
  }
  const ok = summary.every((s) => s.ok);
  console.log(ok ? 'All flows pass.' : 'Some flows failed.');
  process.exitCode = ok ? 0 : 1;
})();
