// The delivery checksum, shared by deliver (cloud) and land (PC) so both sides compute it the same way:
// every file under src/ and tests/ (sorted), then src-tauri/src/*.rs, CHANGELOG.md, docs/BUILD-LOG.md, package.json.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else out.push(p);
  }
  return out;
}

module.exports = function deliverySum(app) {
  const rel = (p) => path.relative(app, p).split(path.sep).join('/');
  const code = [...walk(path.join(app, 'src')), ...walk(path.join(app, 'tests'))].map(rel).sort();
  const rust = walk(path.join(app, 'src-tauri', 'src')).map(rel).filter((p) => p.endsWith('.rs')).sort();
  const h = crypto.createHash('md5');
  for (const f of [...code, ...rust, 'CHANGELOG.md', 'docs/BUILD-LOG.md', 'package.json']) h.update(fs.readFileSync(path.join(app, f)));
  return h.digest('hex');
};
