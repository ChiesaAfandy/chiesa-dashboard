// seed (the PC side): packs the repo for a fresh Claude workspace. Since 13 Dec the docs, tools and skill live in
// the repo, so one package is enough. Retired in step 6 of the cleanup (Claude clones from GitHub instead).
//   node app/tools/pc/seed.cjs   → _to_delete/seed/app.tgz (the repo with git, without node_modules and builds)
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const app = path.resolve(__dirname, '..', '..');
const out = path.join(app, '..', '_to_delete', 'seed');
fs.mkdirSync(out, { recursive: true });
execSync(`tar czf "${path.join(out, 'app.tgz')}" --exclude=./node_modules --exclude=./dist --exclude=./src-tauri/target .`, { cwd: app });
console.log(`✓ ${path.join(out, 'app.tgz')}`);
