# 07 · Status and next

_Matches app 1.5.7 (4 Dec 2026). Only the present: history goes to `06`, versions to `app/CHANGELOG.md`._

## Where it stands
- **App at 1.5.7** (4 Dec), tested on Windows by Chiesa. Every change: `app/CHANGELOG.md` (what you'd notice) and `app/docs/BUILD-LOG.md` (how it was built and checked). Every delivery gets its own number (compass §10.7).
- **The Journal core is feature complete:** Day, Timeline, Month (as a record), Future, Someday, Routines, Close the day, Close the week, repeating tasks. Plus the Calendar, Focus, Full · Compact · Hidden, overlay mode, click effects and toggles.
- **Open reports: none.** Every report in `feedback/REPORTS.md` is ticked; "fighting the interactions" closed 4 Dec and moved to `feedback/done/`.
- **Not tested on Windows yet:** Ctrl+Alt+M, Delete all data (`08-release-check.md`).
- **Going back:** tags `v1.0`, `v1.1.0`, `v1.1.1`, `checkpoint-*` in `app/`; snapshots in `tools/snapshots/` and `archive/snapshots/`.
- **Pocket Journal** (a stop-gap until sync): https://claude.ai/artifact/UwCaCtex9Tha2CBV8GzQDu, lines in the dashboard's format in its own database. "Import my pocket journal" → Claude merges them into `D:\Dashboard data` and clears what was imported.

## Next (rewritten 4 Dec; the old step list was out of date)
1. **Done (Chiesa, 4 Dec):** using it daily, and his reorganisation of the Journal module.
2. **Next: the module parking lot below**, in order (Calendar feeds first). Finance: later, when there's a moment (Chiesa, 4 Dec).
- **Parked by Chiesa:** sync with the home server (Batch D, 30 Nov; the Pocket Journal covers the phone until then); see-through Compact and Lock in Compact (dropped 4 Dec, no need found).
- **Not now:** ⇉ moved outside, ! and 👁, Collections (wait for notebook pages 1–9).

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
