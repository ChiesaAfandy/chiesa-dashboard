// Push and build (the PC side, run by "Push and build.cmd" in the project folder; 10 Dec: so a delivery never waits
// for Claude to reach the PC). In order, stopping at the first problem:
//   1. lands every package in _to_delete\deliveries that isn't in landed.txt yet, oldest first (tools/land.cjs)
//   2. git push   3. npm install, only when app\ needs it (tools/npm-state.cjs)   4. npm run tauri build
//   5. opens the folder with the installer
// The .cmd only starts this file, so a delivery can update this file safely while nothing is running it.
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Lives in app/tools/pc since 13 Dec (the project went into one repo): app = the repo, root = the project folder.
const app = path.resolve(__dirname, '..', '..');
const root = path.resolve(app, '..');
const win = process.platform === 'win32';
const step = (n, what) => console.log(`\n=== ${n}  ${what} ===`);
const run = (cmd, args, cwd = app) => spawnSync(cmd, args, { cwd, stdio: 'inherit', shell: win }).status === 0;
const stop = (why) => { console.error(`\n✗ Stopped: ${why}`); process.exit(1); };

// 1. Waiting deliveries
const dir = path.join(root, '_to_delete', 'deliveries');
const landedFile = path.join(dir, 'landed.txt');
const landed = new Set(fs.existsSync(landedFile) ? fs.readFileSync(landedFile, 'utf8').split(/\r?\n/).filter(Boolean) : []);
const waiting = (fs.existsSync(dir) ? fs.readdirSync(dir) : []).filter((f) => f.endsWith('.tgz') && !landed.has(f))
  .sort((a, b) => fs.statSync(path.join(dir, a)).mtimeMs - fs.statSync(path.join(dir, b)).mtimeMs);
step('1/4', waiting.length ? `land ${waiting.join(', ')}` : 'land (nothing waiting)');
for (const f of waiting) if (!run(process.execPath, [path.join(__dirname, 'land.cjs'), `_to_delete/deliveries/${f}`], root)) stop(`${f} didn't land (the line above says why). Tell Claude.`);

step('2/4', 'git push (every branch and tag)');
// 13 Dec: tags and side branches (checkpoints, project-history) used to stay on this PC only; push them all.
if (!run('git', ['push', '--all', 'origin'])) stop('git push failed. Fix it and run me again.');
if (!run('git', ['push', '--tags', 'origin'])) stop('git push of the tags failed. Fix it and run me again.');

const install = require('./npm-state.cjs')(app);
step('3/4', install ? 'npm install' : 'npm install (not needed, skipped)');
if (install && !run('npm', ['install'])) stop('npm install failed.');

step('4/4', 'npm run tauri build (a few minutes)');
if (!run('npm', ['run', 'tauri', 'build'])) stop('the build failed. Scroll up for the reason.');

const nsis = path.join(app, 'src-tauri', 'target', 'release', 'bundle', 'nsis');
console.log(`\n✓ Done. The installer is in ${nsis}`);
if (win) spawnSync('explorer', [nsis]);
