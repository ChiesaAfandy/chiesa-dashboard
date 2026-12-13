# 07 · Status and next

_Matches app 1.5.7 (4 Dec 2026). Only the present: history goes to `06`, versions to `app/CHANGELOG.md`._

## Where it stands
- **App at 1.5.7** (4 Dec), tested on Windows by Chiesa. Every change: `app/CHANGELOG.md` (what you'd notice) and `app/docs/BUILD-LOG.md` (how it was built and checked). Every delivery gets its own number (compass §10.7).
- **The Journal core is feature complete:** Day, Timeline, Month (as a record), Future, Someday, Routines, Close the day, Close the week, repeating tasks. Plus the Calendar, Focus, Full · Compact · Hidden, overlay mode, click effects and toggles.
- **Open reports: none.** Every report in `feedback/REPORTS.md` is ticked; "fighting the interactions" closed 4 Dec and moved to `feedback/done/`.
- **Not tested on Windows yet:** Ctrl+Alt+M, Delete all data (`08-release-check.md`).
- **Going back:** tags `v1.0`, `v1.1.0`–`v1.1.2`, `v1.5.7` and `checkpoint-*` in `app/`; the latest snapshot `tools/snapshots/2026-12-04-checkpoint-1.5.7.tgz`, older ones in `archive/snapshots/`.
- **Pocket Journal** (a stop-gap until sync): https://claude.ai/artifact/UwCaCtex9Tha2CBV8GzQDu, lines in the dashboard's format in its own database. "Import my pocket journal" → Claude merges them into `D:\Dashboard data` and clears what was imported.

## Next (decided 5 Dec, R10 §6)
1. **Next chat: streamline how we work** (housekeeping, no app change): the click-through checks into the repo (`npm run flows`), `deliver` (cloud) and `land` (PC) scripts with a dry run, a list that sends only changed docs to the project, a "dashboard" skill with the procedure, work sizes S / M / L in the compass, CLAUDE.md as a short pointer.
2. **The chat after: the open report** "a task written a bit late doesn't show on the Timeline" (5 Dec), as an S fix: the first real use of the new way.
3. **Then Calendar feeds (1.6.0)**, in its own chats; which calendar and how is replanned then. Reminder times on the Calendar are decided inside that module. Before it: a checkpoint (the full Windows release check `08` can wait until Chiesa wants it).
- **How chats run (5 Dec):** one chat per batch or feature; each chat ends by updating this page, so the next one starts here.
- **Meanwhile:** use it daily; reports through Ctrl+Alt+/.
- **Parked by Chiesa:** sync with the home server (Batch D, 30 Nov; the Pocket Journal covers the phone until then). **Dropped:** see-through Compact and Lock in Compact (4 Dec), linking a task to a month target (5 Dec; Targets themselves exist since 1.2.6, ticked on the Month page and checked in Close the week and Start the month). **Later:** Finance (when there's a moment).
- **Not now:** a bigger set of journal signs (! inspiration, 👁 explore; 5 Dec: nice, not now), ⇉ moved outside, Collections (wait for notebook pages 1–9).

## Parked (internal, nothing you'd see; do when something needs it)
- The Focus engine into its own module (A2/A3): when another module needs a timer.
- One "open a day" offer (A4): the Calendar opens days through the Journal directly.
- Moving the data folder from Settings.

## Parking lot: modules (in order; R10 §4 proposes the order and the first small versions)
| # | Module | First small version |
|---|---|---|
| 1 | Calendar feeds | one read-only email calendar on the clock ring and in the Calendar |
| 2 | Notes | a notes list and a plain editor in `Notes/`, linked to days with `[[date]]`, found by Search |
| 3 | Phone capture (Android) | capture only, into today's file (needs sync) |
| 4 | Collection | what you watch, read and play: one list with status chips |
| 5 | Finance | spending, instalments, debts; due dates on the calendar. Later, when there's a moment (Chiesa, 4 Dec); three owners (project instructions) |
| 6 | AI companion | "what's on today?", "add this to tomorrow" through the command list, every action undoable; a local model |
| 7 | Look | your own wallpaper (dark mode is done) |

## Ideas kept
A game layer (XP, levels, a scene that reacts to the day, designed from real use) · a gacha dailies tracker (only if you play again) · ambience or music · PARA as a menu section · a Focus session lighting up its task in the Journal · a year review ritual · inspiration and explore marks (! and 👁).

## Open questions from the start
- The "gameplay" of a productivity app (after real use).
- Which email calendars to bring in.
- Whether Chill with You's hide-UI also hides its pomodoro.

**Figma:** "Chiesa Dashboard Design". Page 3 holds every decided screen, page 4 only open questions (none right now), page 9 the archive with reasons.
