// seed (the PC side): packs what a fresh Claude workspace needs, so a new session can rebuild its copies.
//   node tools/seed.cjs          → _to_delete/seed/project.tgz (README, docs, tools, open reports)
//   node tools/seed.cjs --app    → also _to_delete/seed/app.tgz (app/ with git, without node_modules and builds)
// Claude then stages these files, unpacks project.tgz into ~/pd and app.tgz into ~/app, and runs npm ci there.
const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const out = path.join(root, '_to_delete', 'seed');
fs.mkdirSync(out, { recursive: true });
execSync(`tar czf "${path.join(out, 'project.tgz')}" README.md docs tools/doc-check.cjs tools/land.cjs tools/seed.cjs tools/dashboard-skill.md feedback/REPORTS.md`, { cwd: root });
console.log(`✓ ${path.join(out, 'project.tgz')}`);
if (process.argv.includes('--app')) {
  execSync(`tar czf "${path.join(out, 'app.tgz')}" --exclude=./node_modules --exclude=./dist --exclude=./src-tauri/target .`, { cwd: path.join(root, 'app') });
  console.log(`✓ ${path.join(out, 'app.tgz')}`);
}
