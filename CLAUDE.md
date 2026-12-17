# Chiesa Dashboard

A Tauri 2 + Svelte 5 + TypeScript desktop app (Rust backend) for Chiesa's bullet journal, kept as plain Markdown files.
The rules are in `docs/00-compass.md`, the state and the one list in `docs/07-status-and-next.md`: read both first.
Git is the record of what's built; when a memory, summary or old chat disagrees, git wins.

## Where things are
- **Repo:** github.com/ChiesaAfandy/chiesa-dashboard (private). On the PC: `D:\Project\Personal Dashboard\app`.
- **Chiesa's data (never edit what he wrote):** `D:\Dashboard\` holds `App` (installed), `Journal` (the vault), `Backups` (synced to Google Drive), `Reports` (`REPORTS.md`, the open reports).
- **Reaching the PC:** a cloud session reaches `D:\` only through the PC bridge (in its shell, `D:\Project\Personal Dashboard` is `$HOME/mnt/Personal Dashboard`); otherwise work in the clone and leave PC steps to Chiesa.
- **Reports:** open ones are in `D:\Dashboard\Reports\REPORTS.md`. A fixed one is ticked with its version and moved to `done\<yyyy-mm>.md` beside it.
- **Outside git:** `D:\Project\Personal Dashboard\` keeps `design`, `references` and `archive` (big or private files).

## How a change ships
1. **Branch from an up-to-date `main`:** `git fetch origin && git switch -c <fix|feature|docs|tools>/<short-name> origin/main`.
2. **Build and check:** `npm run check` (types + tests) and `npm run flows` (click-through checks; `-- <word>` for one file). `npm run check:all` when layout or Rust changed, `npm run visual -- --only <scenes>` for anything visible.
3. **Write it up** (compass §12): `CHANGELOG.md`, `docs/BUILD-LOG.md`, the docs the change touches, and `07`.
4. **Version** (only when the built app changes): `npm run version -- <patch|minor|major>`, which bumps all five version files. Fix or polish: patch; new behaviour: minor; data format or big rethink: major (compass §10.4). Docs, tools and flow checks get no number.
5. **Push the branch and open a pull request** whose body uses the five headings of `.github/pull_request_template.md` (through the API the template isn't filled in for you). Never push to `main`: the pre-push hook refuses, and GitHub Free can't protect a private branch, so the hook is the guard. `npm install` / `npm ci` switches it on (`prepare` script).
6. **CI runs on every pull request:** Linux (check + flows) and Windows (check, cargo test, installer). Both must be green; a red job is fixed on the branch, never skipped.
   **An independent review on every pull request:** before asking Chiesa to merge, the session starts a fresh subagent that never saw the work, gives it only the diff (`git diff origin/main...`), `CLAUDE.md`, the `.claude/rules/` files for the folders the diff touches (or `docs/foundation.md`) and the spec if there is one, and asks for gaps that affect correctness (skip style). Its findings go in the pull request's "Independent review" section (`.github/pull_request_template.md`), each fixed or answered. A pull request without that section filled in isn't ready. Chiesa reads the findings and merges; Claude never merges.
7. **Release:** after the merge, Chiesa runs GitHub → Actions → Release → Run workflow on `main`. It checks the versions, builds the installer and publishes it with the CHANGELOG notes on GitHub Releases. Chiesa downloads the installer from there and runs it over the installed app.

## Gotchas
- The app's rules are in `docs/foundation.md`; the ones for the folder you touch load by themselves from `.claude/rules/` (modules, look, core, Rust, docs, tests).
- Modules import only `core/`, `ui/`, `kit/` and their own folder; nothing new under 13 px (foundation C1.2, D3).
- Line endings are LF except `*.cmd`, `*.bat`, `*.ps1` and `tests/fixtures/*.md` (see `.gitattributes`).
- Sizing (S/M/L) and what each needs: compass §2. Which doc each change touches: compass §12. A decision is a new file in `docs/decisions/` plus a row in `06`.
- The steps for a chat (start, specs, pull request, end) are in the "dashboard" skill; its copy `tools/pc/dashboard-skill.md` is kept identical. If they differ, the compass wins.
