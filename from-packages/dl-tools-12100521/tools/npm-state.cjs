// Does app\ need `npm install` before building? (10 Dec: the old check compared against the last delivery and
// warned "new libraries" when there were none.) The truth is on the PC: npm keeps what it installed in
// node_modules/.package-lock.json; this compares that with what package-lock.json asks for.
const fs = require('fs');
const path = require('path');

module.exports = function needsInstall(app) {
  const read = (f) => { try { return JSON.parse(fs.readFileSync(path.join(app, f), 'utf8')).packages ?? {}; } catch { return null; } };
  const want = read('package-lock.json'), have = read('node_modules/.package-lock.json');
  if (!want) return false;          // no lock file: nothing to compare
  if (!have) return true;           // never installed
  // Optional packages for other systems (the Linux or Mac builds of a tool) are never installed: only a missing
  // required one, or any installed one at another version, means install.
  return Object.entries(want).some(([k, v]) => k.startsWith('node_modules/') && (have[k] ? have[k].version !== v.version : !v.optional));
};

if (require.main === module) console.log(module.exports(path.resolve(__dirname, '..', 'app')) ? 'npm install needed' : 'up to date');
