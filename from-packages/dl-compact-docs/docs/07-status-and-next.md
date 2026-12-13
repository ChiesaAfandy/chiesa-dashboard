# 07 · Status and next (26 Nov 2026)

## Where it stands
- **In use since 26 Nov** (trial run, on the main monitor while filling in old days). **1.1.1 is tagged**; **1.1.2** (12 fixes from the first evening) is committed, not yet tagged. What changed: `app/CHANGELOG.md`.
- **Open reports (4):** an Intentions page · a report manager in the app · the Settings look · "fighting the interactions" (waits on more use). List: `feedback/REPORTS.md`; finished ones are in `feedback/done/`.
- **Not tested on Windows yet:** the flicker fix, the taskbar fit, Ctrl+Alt+M, Delete all data (`08-release-check.md`).
- **Going back:** tags `v1.0`, `v1.1.0`, `v1.1.1`, `checkpoint-*` in `app/`; the snapshot `tools/snapshots/2026-11-21-release-1.1.0.tgz` (older ones in `archive/snapshots/`).
- **Pocket Journal** (a stop-gap until sync): a claude.ai phone page, https://claude.ai/artifact/UwCaCtex9Tha2CBV8GzQDu, writing lines in the dashboard's format to its own database (`lines`, only Chiesa). "Import my pocket journal" → Claude merges them into `D:\Dashboard data` and clears what was imported.

## Next, in order
1. **Chiesa:** `git push`, `npm run tauri build`, install, keep using it; Ctrl+Alt+/ for every annoyance.
2. **The Intentions page** (Figma first): a list of intentions you keep refining, bullet-journal style; the Today card shows one.
3. **Report fixes in small batches** (3–5 per chat), then tag 1.1.2.
4. **Report manager, Settings look** (Figma first).
5. **Sync with the home server.** Leaning (23 Nov): **Git built into the dashboard** (commits pushed over Tailscale to a copy on the server; line merges, full history, one sync chip) over Syncthing; phone capture as a page on the server. Decide after the trial run, research write-up and Figma first.
6. **Then one new module** (Calendar feeds or Notes add the most).

## Parked (internal, nothing you'd see; do when something needs it)
- The Focus engine into its own module (A2/A3): when another module needs a timer.
- One "open a day" offer (A4): the Calendar opens days through the Journal directly.
- Moving the data folder from Settings.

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
A game layer (XP, levels, a scene that reacts to the day, designed from real use) · a gacha dailies tracker (only if you play again) · ambience or music · PARA as a menu section · a Focus session lighting up its task in the Journal · a year review ritual · inspiration and explore marks (! and 👁).

## Open questions from the start
- The "gameplay" of a productivity app (after real use).
- Which email calendars to bring in.
- Whether Chill with You's hide-UI also hides its pomodoro.

**Figma:** "Chiesa Dashboard Design". Page 3 holds every decided screen, page 4 only open questions (none right now), page 9 the archive with reasons.
