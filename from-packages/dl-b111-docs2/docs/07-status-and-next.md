# 07 · Status and next (26 Nov 2026)

## Where it stands
- **Version 1.1.1 is ready to build** (26 Nov): the bug round from the first reports, + opens Today's log, mouse actions on lines, Delete all data, and the main-monitor key. Then the trial run.
- **Version 1.1.0 is tagged** (`v1.1.0`, `checkpoint-2026-11-21`; what changed: `app/CHANGELOG.md`). The restructure R0–R6, dark mode and a run-through are done. 137 tests, the layout check, the type check and the Rust check are green.
- **Snapshot:** `tools/snapshots/2026-11-21-release-1.1.0.tgz` (everything except build folders, `references/`, `experiments/`). Older ones: 19 Nov (v2), 20 Nov (v3). To go back: `git checkout <tag>` in `app/`, or unpack a snapshot.
- **Not tested on Windows yet:** the installed build, the tray, Ctrl+Alt+H, Alt+F4, overlay click-through (with the ribbon fix), scaling. That's `08-release-check.md`.

## Next, in order
1. **Chiesa:** `git push` and `git push --tags`; `npm run tauri build`; install `Chiesa Dashboard_1.1.1_x64-setup.exe`; run `08-release-check.md`; then the trial run.
2. **A week of real use. Fixes only.** Ctrl+Alt+/ for every annoyance, however small (it saves a line and a screenshot to `feedback/REPORTS.md`).
3. **1.1.1** from those reports, in small batches: one change, Chiesa uses it, the next.
4. **Sync with the home server.** Leaning (23 Nov): **Git built into the dashboard** (commits pushed over Tailscale to a copy on the server; line-level merges, full history, one sync chip) over Syncthing; phone capture as a page on the server. To decide after the trial run, with a research write-up and Figma first. Today the journal lives on one PC with a daily backup zip next to it.
5. **Then one new module**, chosen after the week of use (Calendar feeds or Notes add the most to daily use).

## Parked (internal, nothing you'd see; do when something needs it)
- The Focus engine into its own module (A2/A3): when another module needs a timer.
- One "open a day" offer (A4): the Calendar opens days through the Journal directly.
- Moving the data folder from Settings.
- ~~"New slate"~~ **done 22 Nov as "Delete all data"** (Chiesa: "reset the whole data"), with one safety zip and the settings reset; see 02 §10.
- Small clean-up: code comments that point at old doc names.

## Parking lot: modules (after the week of use, roughly in order)
| # | Module | First small version |
|---|---|---|
| 1 | Calendar feeds | one read-only email calendar on the clock ring and in the Calendar |
| 2 | Notes | a notes list and a plain editor in `Notes/`, linked to days with `[[date]]`, found by Search |
| 3 | Phone capture (Android) | capture only, into today's file (needs sync) |
| 4 | Collection | what you watch, read and play: one list with status chips |
| 5 | Finance | spending, instalments, debts; due dates on the calendar |
| 6 | AI companion | "what's on today?", "add this to tomorrow" through the command list, every action undoable; a local model |
| 7 | Look | your own wallpaper (dark mode is done) |

## Ideas kept
A game layer (XP, levels, a scene that reacts to the day, designed from real use) · a gacha dailies tracker (only if you play again) · ambience or music · PARA as a menu section · an intention page (all eight) · a Focus session lighting up its task in the Journal · a year review ritual · inspiration and explore marks (! and 👁).

## Open questions from the start
- The "gameplay" of a productivity app (after real use).
- Which email calendars to bring in.
- Whether Chill with You's hide-UI also hides its pomodoro.

**Figma:** "Chiesa Dashboard Design". Page 3 holds every decided screen, page 4 only open questions (none right now), page 9 the archive with reasons.
