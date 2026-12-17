// The version number (compass §10.4): node tools/version.cjs <patch|minor|major>
// Bumps all five version files together. Refuses until CHANGELOG.md has a "## <new version>" heading and the newest
// BUILD-LOG entry names it, so a number never ships without being written up. Docs and tools changes get no number.
const fs = require('fs');
const path = require('path');

const app = path.resolve(__dirname, '..');
const kind = process.argv[2];
const stop = (why) => { console.error(`✗ Version not changed: ${why}`); process.exit(1); };
if (!['patch', 'minor', 'major'].includes(kind)) stop('usage: node tools/version.cjs <patch|minor|major>');

const read = (f) => fs.readFileSync(path.join(app, f), 'utf8');
const old = JSON.parse(read('package.json')).version;
const [a, b, c] = old.split('.').map(Number);
const version = kind === 'major' ? `${a + 1}.0.0` : kind === 'minor' ? `${a}.${b + 1}.0` : `${a}.${b}.${c + 1}`;
const esc = (v) => v.replace(/\./g, '\\.');

if (!new RegExp(`^## ${esc(version)}\\b`, 'm').test(read('CHANGELOG.md'))) stop(`CHANGELOG.md has no "## ${version}" heading yet.`);
const first = (read('docs/BUILD-LOG.md').match(/^## .*$/m) || [''])[0];
if (!first.includes(version)) stop(`the newest BUILD-LOG entry ("${first.slice(3, 70)}") doesn't name ${version}.`);

const edits = [
  ['package.json', `"version": "${old}"`, 1],
  ['package-lock.json', new RegExp(`"version": "${esc(old)}"`, 'g'), 2],
  ['src-tauri/tauri.conf.json', `"version": "${old}"`, 1],
  ['src-tauri/Cargo.toml', new RegExp(`^version = "${esc(old)}"`, 'm'), 1],
  ['src-tauri/Cargo.lock', new RegExp(`name = "chiesa-dashboard"\\nversion = "${esc(old)}"`), 1],
];
const out = edits.map(([file, from, count]) => {
  let n = 0;
  const s = read(file).replace(from, (m) => (n++ < count ? m.replace(old, version) : m));
  if (n < count) stop(`couldn't find ${old} in ${file}.`);
  return [file, s];
});
for (const [file, s] of out) fs.writeFileSync(path.join(app, file), s); // only after every file was found
console.log(`✓ ${old} → ${version} in package.json, package-lock.json, tauri.conf.json, Cargo.toml, Cargo.lock`);
