// The dev server on 5199, started when it isn't running (10 Dec: it kept dying between checks, and every check
// needed it started by hand first). Used by flows, visual and audit:layout:
//   const stop = await require('./dev-server.cjs')();   …   stop();   // stop() only stops a server it started
//   npm run dev:bg                                     // start one and leave it running
const { spawn } = require('child_process');
const http = require('http');
const path = require('path');

const PORT = 5199;
const { spawnSync } = require('child_process');
// npx starts vite as a child, so stop the whole tree (killing npx alone left vite running)
const killTree = (p) => { try { if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(p.pid), '/T', '/F']); else process.kill(-p.pid); } catch {} };
const app = path.resolve(__dirname, '..');
const up = () => new Promise((ok) => http.get(`http://localhost:${PORT}`, (r) => { r.resume(); ok(true); }).on('error', () => ok(false)));

module.exports = async function ensure({ keep = false } = {}) {
  if (await up()) return () => {};
  const server = spawn(process.platform === 'win32' ? 'npx.cmd' : 'npx', ['vite', '--port', String(PORT), '--strictPort'],
    { cwd: app, stdio: 'ignore', detached: process.platform !== 'win32' || keep, shell: process.platform === 'win32' });
  if (keep) server.unref();
  for (let i = 0; i < 60 && !(await up()); i++) await new Promise((r) => setTimeout(r, 500));
  if (!(await up())) { console.error(`The dev server did not start on ${PORT}.`); killTree(server); process.exit(1); }
  return keep ? () => {} : () => killTree(server);
};

if (require.main === module) module.exports({ keep: true }).then(() => console.log(`✓ dev server on http://localhost:${PORT}`));
