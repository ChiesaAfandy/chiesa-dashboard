// deliver (Claude's side, in the cloud copy): one command that makes a delivery package for the PC.
//   node tools/deliver.cjs <patch|minor|major|none> -m "1.5.8: what changed"   [--dry] [--skip-checks]
// patch/minor/major bump the version in all five files (compass §10.7); "none" is for changes that don't change the
// built app (docs, dev scripts, flow checks). It refuses when:
//   - the CHANGELOG has no "## <version>" heading or the BUILD-LOG's newest entry doesn't name the version,
//   - files outside the known app folders are new (a stray screenshot once got committed),
//   - npm run check or npm run flows fails.
// Then it commits, packs every file changed since the last delivery (app files as app/…, plus changed docs from the
// project mirror ../pd as docs/…), adds a manifest with the checksum, and prints what to send.
// The PC side is tools/land.cjs in the project folder.
const { execSync, spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const deliverySum = require('./delivery-sum.cjs');

const app = path.resolve(__dirname, '..');
const mirror = path.resolve(app, '../pd'); // Claude's copy of the project folder's docs (README.md, docs/, tools/)
const args = process.argv.slice(2);
const kind = args[0];
const message = args[args.indexOf('-m') + 1];
const dry = args.includes('--dry');
const skipChecks = args.includes('--skip-checks');
const sh = (c) => execSync(c, { cwd: app, encoding: 'utf8' }).trim();
const stop = (why) => { console.error(`✗ Not delivered: ${why}`); process.exit(1); };

if (!['patch', 'minor', 'major', 'none'].includes(kind) || !args.includes('-m') || !message) {
  stop('usage: node tools/deliver.cjs <patch|minor|major|none> -m "<commit message>" [--dry] [--skip-checks]');
}

// 1. The version
const pkg = JSON.parse(fs.readFileSync(path.join(app, 'package.json'), 'utf8'));
const old = pkg.version;
let version = old;
if (kind !== 'none') {
  const [a, b, c] = old.split('.').map(Number);
  version = kind === 'major' ? `${a + 1}.0.0` : kind === 'minor' ? `${a}.${b + 1}.0` : `${a}.${b}.${c + 1}`;
}

// 2. Written up where versions are kept (only for a new number)
if (version !== old) {
  const changelog = fs.readFileSync(path.join(app, 'CHANGELOG.md'), 'utf8');
  if (!new RegExp(`^## ${version.replace(/\./g, '\\.')}\\b`, 'm').test(changelog)) stop(`CHANGELOG.md has no "## ${version}" heading yet.`);
  const first = (fs.readFileSync(path.join(app, 'docs/BUILD-LOG.md'), 'utf8').match(/^## .*$/m) || [''])[0];
  if (!first.includes(version)) stop(`the newest BUILD-LOG entry ("${first.slice(3, 70)}") doesn't name ${version}.`);
}

// 2b. New libraries (9 Dec: 1.7.0 added ical.js and the build failed on the PC until `npm install`):
// when package.json's dependencies or Cargo.toml (besides its version) changed since the last delivery,
// the BUILD-LOG entry must say "npm install", and the package tells land to print it.
const newLibraries = (() => {
  try {
    const b = sh('git rev-parse --verify -q refs/delivered');
    const was = JSON.parse(sh(`git show ${b}:package.json`));
    const deps = (p) => JSON.stringify([p.dependencies ?? {}, p.devDependencies ?? {}]);
    const cargo = (t) => t.replace(/^version\s*=.*$/m, '');
    return deps(was) !== deps(pkg) || cargo(sh(`git show ${b}:src-tauri/Cargo.toml`)) !== cargo(fs.readFileSync(path.join(app, 'src-tauri/Cargo.toml'), 'utf8'));
  } catch { return false; }
})();
if (newLibraries) {
  const log = fs.readFileSync(path.join(app, 'docs/BUILD-LOG.md'), 'utf8');
  const entry = log.slice(log.indexOf('\n## ') + 1).split(/\n## /)[0];
  if (!/npm install/.test(entry)) stop('new libraries since the last delivery: the newest BUILD-LOG entry must tell Chiesa to run `npm install` before building.');
}

// 3. Nothing stray: new files only in the app's own folders
const allowed = /^(src|tests|tools|docs|public|vault-template|src-tauri\/(src|capabilities|icons))\/|^[^/]+\.(md|json|ts|js|cjs|html)$|^src-tauri\/[^/]+\.(json|toml|lock)$/;
const untracked = sh('git ls-files --others --exclude-standard').split('\n').filter(Boolean);
const stray = untracked.filter((f) => !allowed.test(f) || /\.(png|jpe?g|mp4|webm|gif)$/i.test(f) && !f.startsWith('public/') && !f.startsWith('src-tauri/icons/'));
if (stray.length) stop(`new files outside the app's folders (delete them or say why they belong):\n  ${stray.join('\n  ')}`);

// 4. Bump all five files together
const bump = (file, from, to, count = 1) => {
  const p = path.join(app, file); let s = fs.readFileSync(p, 'utf8'); let n = 0;
  s = s.replace(from, (m) => (n++ < count ? to(m) : m));
  if (n < count) stop(`couldn't find the version in ${file}.`);
  if (!dry) fs.writeFileSync(p, s);
};
if (version !== old) {
  const v = (s) => s.replace(old, version);
  bump('package.json', `"version": "${old}"`, v);
  bump('package-lock.json', new RegExp(`"version": "${old.replace(/\./g, '\\.')}"`, 'g'), v, 2);
  bump('src-tauri/tauri.conf.json', `"version": "${old}"`, v);
  bump('src-tauri/Cargo.toml', new RegExp(`^version = "${old.replace(/\./g, '\\.')}"`, 'm'), v);
  bump('src-tauri/Cargo.lock', new RegExp(`name = "chiesa-dashboard"\\nversion = "${old.replace(/\./g, '\\.')}"`), v);
}

// 5. Checks (types + tests, then the click-through flows)
if (!skipChecks) {
  for (const [name, cmd] of [['check', ['run', 'check']], ['flows', ['run', 'flows']]]) {
    const r = spawnSync(process.platform === 'win32' ? 'npm.cmd' : 'npm', cmd, { cwd: app, encoding: 'utf8' });
    const out = `${r.stdout}${r.stderr}`;
    if (r.status !== 0) stop(`npm run ${name} failed:\n${out.split('\n').filter((l) => /FAIL|Error|error|✗/.test(l)).slice(0, 15).join('\n')}`);
    console.log(`✓ npm run ${name}${name === 'check' ? ` (${(out.match(/Tests\s+(\d+) passed/) || [])[1] || '?'} tests)` : ''}`);
  }
}

// 6. Commit (Claude's copy) and find what changed since the last delivery
const base = (() => { try { return sh('git rev-parse --verify -q refs/delivered'); } catch { return ''; } })();
if (!base) stop('no refs/delivered marker yet (set it once with: git update-ref refs/delivered HEAD, at a commit both sides have).');
if (!dry) {
  sh('git add -A');
  const staged = sh('git diff --cached --name-only');
  if (staged) {
    const msg = `${message}\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`;
    fs.writeFileSync(path.join(os.tmpdir(), 'deliver-msg.txt'), msg);
    execSync(`git -c user.name=claude -c user.email=claude@local commit -q -F "${path.join(os.tmpdir(), 'deliver-msg.txt')}"`, { cwd: app });
  }
}
const changes = sh(`git diff --name-status ${base} ${dry ? '' : 'HEAD'}`).split('\n').filter(Boolean).map((l) => l.split('\t'));
const appFiles = []; const appDeleted = [];
for (const [st, a, b] of changes) {
  if (st.startsWith('R')) { appDeleted.push(a); appFiles.push(b); } else if (st === 'D') appDeleted.push(a); else appFiles.push(a);
}

// 7. Changed docs in the project mirror (compared with what was last delivered)
const docState = path.join(mirror, '.delivered.json');
const lastDocs = fs.existsSync(docState) ? JSON.parse(fs.readFileSync(docState, 'utf8')) : {};
const docFiles = [];
const md5 = (p) => crypto.createHash('md5').update(fs.readFileSync(p)).digest('hex');
const nowDocs = {};
if (fs.existsSync(mirror)) {
  const list = ['README.md', ...fs.readdirSync(path.join(mirror, 'docs')).filter((f) => f.endsWith('.md')).map((f) => `docs/${f}`),
    ...fs.readdirSync(path.join(mirror, 'docs/reviews')).map((f) => `docs/reviews/${f}`),
    ...fs.readdirSync(path.join(mirror, 'tools')).filter((f) => /\.(cjs|md)$/.test(f)).map((f) => `tools/${f}`)];
  for (const f of list) { nowDocs[f] = md5(path.join(mirror, f)); if (nowDocs[f] !== lastDocs[f]) docFiles.push(f); }
}
if (!appFiles.length && !appDeleted.length && !docFiles.length) stop('nothing changed since the last delivery.');

// 8. Pack
const stamp = new Date().toISOString().slice(5, 16).replace(/[-:T]/g, '');
const name = `${version !== old ? `v${version}` : 'tools'}-${stamp}`;
const work = fs.mkdtempSync(path.join(os.tmpdir(), 'deliver-'));
for (const f of appFiles) { fs.mkdirSync(path.dirname(path.join(work, 'app', f)), { recursive: true }); fs.copyFileSync(path.join(app, f), path.join(work, 'app', f)); }
for (const f of docFiles) { fs.mkdirSync(path.dirname(path.join(work, f)), { recursive: true }); fs.copyFileSync(path.join(mirror, f), path.join(work, f)); }
const manifest = { name, version, from: old, message, base, head: dry ? null : sh('git rev-parse HEAD'), sum: deliverySum(app), app: appFiles, deleted: appDeleted, docs: docFiles, install: newLibraries };
fs.writeFileSync(path.join(work, 'delivery.json'), JSON.stringify(manifest, null, 1));
const outDir = fs.existsSync('/mnt/user-data/outputs') ? '/mnt/user-data/outputs' : os.tmpdir();
const out = path.join(outDir, `${name}.tgz`);
execSync(`tar czf "${out}" -C "${work}" .`);

console.log(`${dry ? '(dry run, nothing committed) ' : ''}✓ ${name}: ${appFiles.length} app file(s), ${appDeleted.length} removed, ${docFiles.length} doc(s) · checksum ${manifest.sum}`);
console.log(`  package: ${out}`);
if (newLibraries) console.log('  ⚠ new libraries: tell Chiesa to run `npm install` in app\\ before `npm run tauri build`');
if (docFiles.some((f) => /00-compass|07-status/.test(f))) console.log(`  for the Claude project (only these two, compass §12): ${docFiles.filter((f) => /00-compass|07-status/.test(f)).join(', ')}`);
if (!dry) {
  sh('git update-ref refs/delivered HEAD');
  fs.writeFileSync(docState, JSON.stringify(nowDocs, null, 1));
  console.log(`  next: send it to _to_delete\\deliveries\\ on the PC, then: node tools/land.cjs _to_delete/deliveries/${name}.tgz`);
}
