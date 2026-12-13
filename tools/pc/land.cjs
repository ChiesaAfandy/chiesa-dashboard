// land (the PC side): unpacks a delivery made by app/tools/deliver.cjs and finishes it in one command.
//   node tools/land.cjs _to_delete/deliveries/<name>.tgz
// Run from the project folder. It refuses when files it would overwrite have your own unsaved changes. Then it:
// copies app/… into app/ and docs into the project folder, removes deleted files, compares the checksum with the
// cloud copy, moves git's stale lock files aside, commits only the delivered app paths (as chiesaafandy), and
// runs the doc check. It prints one line at the end: landed, or exactly what is wrong.
const { execSync, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

// Lives in app/tools/pc since 13 Dec; retired in step 6 of the cleanup (branches and pull requests replace it).
const app = path.resolve(__dirname, '..', '..');
const root = path.resolve(app, '..');
const pkgPath = process.argv[2];
const stop = (why) => { console.error(`✗ Not landed: ${why}`); process.exit(1); };
if (!pkgPath || !fs.existsSync(path.resolve(root, pkgPath))) stop('usage: node tools/land.cjs _to_delete/deliveries/<name>.tgz');

const git = (args) => spawnSync('git', args, { cwd: app, encoding: 'utf8' });
// Git here can't delete its own lock files (no delete permission), so they are moved aside, never deleted.
const locksAside = () => {
  for (const dir of ['.git', '.git/objects', '.git/refs/heads']) {
    const d = path.join(app, dir);
    if (!fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d)) if (f.endsWith('.lock')) fs.renameSync(path.join(d, f), path.join(app, '.git', `stale-${f}-${Date.now()}`));
  }
};

// 1. Unpack into a temp folder
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'land-'));
execSync(`tar xzf "${path.resolve(root, pkgPath)}" -C "${work}"`);
const m = JSON.parse(fs.readFileSync(path.join(work, 'delivery.json'), 'utf8'));

// 2. Don't overwrite your own unsaved edits
locksAside();
const dirty = git(['status', '--porcelain']).stdout.split('\n').filter(Boolean).map((l) => l.slice(3));
// A changed file that already equals the package (an earlier land that stopped halfway) isn't your edit.
const same = (f) => fs.existsSync(path.join(app, f)) && fs.existsSync(path.join(work, 'app', f)) && fs.readFileSync(path.join(app, f)).equals(fs.readFileSync(path.join(work, 'app', f)));
const clash = dirty.filter((f) => (m.app.includes(f) && !same(f)) || m.deleted.includes(f));
if (clash.length) stop(`these files have changes on the PC that aren't committed: ${clash.join(', ')}. Commit or undo them, then run land again.`);

// 3. Copy in, remove what was deleted
for (const f of m.app) { fs.mkdirSync(path.dirname(path.join(app, f)), { recursive: true }); fs.copyFileSync(path.join(work, 'app', f), path.join(app, f)); }
for (const f of m.deleted) if (fs.existsSync(path.join(app, f))) fs.renameSync(path.join(app, f), path.join(root, '_to_delete', `${path.basename(f)}-${Date.now()}`));
// A doc open in another program (Windows locks it, 9 Dec: R12 in an editor) is skipped and named, not fatal.
const locked = [];
for (const f of m.docs) {
  try { fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true }); fs.copyFileSync(path.join(work, f), path.join(root, f)); }
  catch (e) { if (e.code === 'EACCES' || e.code === 'EPERM' || e.code === 'EBUSY') locked.push(f); else throw e; }
}

// 4. Same files on both sides?
const sum = require(path.join(app, 'tools', 'delivery-sum.cjs'))(app);
if (sum !== m.sum) stop(`checksum differs (PC ${sum}, cloud ${m.sum}): the PC's app/ isn't the same as Claude's copy. Nothing was committed.`);

// 5. Commit only the delivered paths
if (m.app.length || m.deleted.length) {
  if (m.deleted.length) git(['rm', '-q', '--cached', '--ignore-unmatch', ...m.deleted]);
  git(['add', '--', ...m.app]);
  const msgFile = path.join(work, 'msg.txt');
  fs.writeFileSync(msgFile, `${m.message}\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\n`);
  const r = git(['-c', 'user.name=chiesaafandy', '-c', 'user.email=chiesaafandy@users.noreply.github.com', 'commit', '-q', '-F', msgFile]);
  locksAside();
  if (r.status !== 0 && !/nothing to commit/.test(r.stdout + r.stderr)) stop(`git commit failed: ${(r.stderr || r.stdout).trim()}`);
}
const head = git(['log', '--oneline', '-1']).stdout.trim();

// 6. Docs up to date?
const dc = spawnSync(process.execPath, [path.join(__dirname, 'doc-check.cjs')], { cwd: app, encoding: 'utf8' });
const docs = dc.status === 0 ? 'docs match' : `DOCS BEHIND:\n${dc.stdout.split('\n').filter((l) => l.startsWith('  -')).join('\n')}`;
if (locked.length) console.log(`⚠ Couldn't write (open in another program?): ${locked.join(', ')}. Close it and land the same package again.`);
if (require('./npm-state.cjs')(app)) console.log('⚠ app\\ needs `npm install` before `npm run tauri build` (Push and build does it).');
// Landed packages are listed, so Push and build lands only the ones still waiting.
fs.appendFileSync(path.join(root, '_to_delete', 'deliveries', 'landed.txt'), `${path.basename(pkgPath)}\n`);
console.log(`${dc.status === 0 ? '✓' : '✗'} ${m.name} landed · ${m.app.length} app file(s), ${m.docs.length} doc(s) · checksum matches · ${head} · ${docs}`);
if (dc.status !== 0) process.exitCode = 1;
