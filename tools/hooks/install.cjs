// Runs on `npm install` / `npm ci` (the "prepare" script): points git at tools/hooks, so the pre-push hook that
// refuses pushes to main is active on every clone. Never fails the install (e.g. outside a git checkout).
const { execSync } = require('child_process');
try { execSync('git config core.hooksPath tools/hooks', { cwd: require('path').resolve(__dirname, '../..'), stdio: 'ignore' }); } catch {}
