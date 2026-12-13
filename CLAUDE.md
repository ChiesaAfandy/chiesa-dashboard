# Chiesa Dashboard

A Tauri 2 + Svelte 5 + TypeScript desktop app (Rust backend) for Chiesa's bullet journal, kept as plain Markdown files.
The rules are in `docs/00-compass.md`, the state and the one list in `docs/07-status-and-next.md`: read both first.
Git is the record of what's built; when a memory, summary or old chat disagrees, git wins.

## Where things are
- **Repo:** github.com/ChiesaAfandy/chiesa-dashboard (private). On the PC: `D:\Project\Personal Dashboard\app`.
- **Chiesa's data (never edit what he wrote):** `D:\Dashboard\` holds `App` (installed), `Journal` (the vault), `Backups` (synced to Google Drive), `Reports` (`REPORTS.md`, the open reports).
- **Outside git:** `D:\Project\Personal Dashboard\` keeps `design`, `references` and `archive` (big or private files).

## How a change ships
1. **Branch from an up-to-date `main`:** `git fetch origin && git switch -c <fix|feature|docs|tools>/<short-name> origin/main`.
2. **Build and check:** `npm run check` (types + tests) and `npm run flows` (click-through checks; `-- <word>` for one file). `npm run check:all` when layout or Rust changed, `npm run visual -- --only <scenes>` for anything visible.
3. **Write it up** (compass §12): `CHANGELOG.md`, `docs/BUILD-LOG.md`, the docs the change touches, and `07`.
4. **Version** (only when the built app changes): `npm run version -- <patch|minor|major>`, which bumps all five version files. Docs, tools and flow checks get no number.
5. **Push the branch and open a pull request.** Never push to `main`: the pre-push hook refuses, and GitHub Free can't protect a private branch, so the hook is the guard.
6. **CI runs on every pull request:** Linux (check + flows) and Windows (check, cargo test, installer). Both must be green. Chiesa reviews and merges; Claude never merges.
7. **Release:** after the merge, Chiesa runs GitHub → Actions → Release → Run workflow on `main`. It checks the versions, builds the installer and publishes it with the CHANGELOG notes on GitHub Releases.

## Gotchas
- Modules import only `core/`, `ui/`, `kit/` and their own folder; `ctx.view` is read-only (verbs only).
- Tokens and Phosphor icons only; nothing under 12 px; no instruction text on screens.
- A trigger that toggles a sheet carries `data-module`, so light dismiss doesn't close it first.
- Line endings are LF except `*.cmd`, `*.bat`, `*.ps1` and `tests/fixtures/*.md` (see `.gitattributes`).
- The steps for a chat (start, sizing S/M/L, specs, end) are in the "dashboard" skill; a copy is `tools/pc/dashboard-skill.md`.
