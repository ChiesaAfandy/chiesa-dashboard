# 07 · Status and next

_Matches app 1.5.7 (4 Dec 2026). Only the present: history goes to `06`, versions to `app/CHANGELOG.md`._

## Where it stands
- **App at 1.5.7** (4 Dec), tested on Windows by Chiesa. Every change: `app/CHANGELOG.md` (what you'd notice) and `app/docs/BUILD-LOG.md` (how it was built and checked). Every delivery gets its own number (compass §10.7).
- **The Journal core is feature complete:** Day, Timeline, Month (as a record), Future, Someday, Routines, Close the day, Close the week, repeating tasks. Plus the Calendar, Focus, Full · Compact · Hidden, overlay mode, click effects and toggles.
- **Open reports: none.** Every report in `feedback/REPORTS.md` is ticked; "fighting the interactions" closed 4 Dec and moved to `feedback/done/`.
- **Not tested on Windows yet:** Ctrl+Alt+M, Delete all data (`08-release-check.md`).
- **Going back:** tags `v1.0`, `v1.1.0`–`v1.1.2`, `v1.5.7` and `checkpoint-*` in `app/`; the latest snapshot `tools/snapshots/2026-12-04-checkpoint-1.5.7.tgz`, older ones in `archive/snapshots/`.
- **Pocket Journal** (a stop-gap until sync): https://claude.ai/artifact/UwCaCtex9Tha2CBV8GzQDu, lines in the dashboard's format in its own database. "Import my pocket journal" → Claude merges them into `D:\Dashboard data` and clears what was imported.

## Next
1. **Now: decide R10** (`reviews/R10-checkpoint.md` §5): the order of the parking lot, which calendar comes in first, R9's leftovers, a full Windows release check. Each question has a pick.
2. **Then the first new module, Calendar feeds (1.6.0)**, if R10 §5 keeps the order: discussion → Figma → build. A checkpoint before each new module.
3. **Meanwhile:** use it daily; reports through Ctrl+Alt+/.
- **Done (4 Dec):** using it, Chiesa's reorganisation of the Journal, the "fighting the interactions" report, the checkpoint and the docs reorganisation.
- **Parked by Chiesa:** sync with the home server (Batch D, 30 Nov; the Pocket Journal covers the phone until then). **Dropped 4 Dec:** see-through Compact and Lock in Compact. **Later:** Finance (when there's a moment).
- **Not now:** ⇉ moved outside, ! and 👁, Collections (wait for notebook pages 1–9).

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
