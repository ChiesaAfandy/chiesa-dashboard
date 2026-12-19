# G7 · Dates and logs (spec for 1.19.0)

_19 Dec 2026 · M · built from this page and checked against it. Figma: none (nothing new to look at; one new phrase, below)._

## The problem (Chiesa's words)
- 17 Dec (decision 0019): G7 comes before G4 and the Focus rebuild, so that the second usage report counts **per page** and **only his own use**.
- 18 Dec: for a technical pick, "say what it means for me first, draw it, and take the technical calls yourself only after explaining them, writing them down in the spec."
- 19 Dec, the interview: all four picks below.

What the code does today (checked 19 Dec):
1. The action log (`.dashboard/history/`) keeps the words: what was typed (`params.text`) and the line's words (`log.item`, "Room cleanup"). The Calendar's Activity page shows those words. Foundation B2.9 says the log never keeps them.
2. The view log (`.dashboard/usage/`) and the action log have two shapes. Neither says **how** something was done (click, key, right-click, Ctrl+K, pill) or **where** (card, sheet, half page, full page, tool), or which **tab** of a sheet.
3. "Today" is worked out in several places, and two get it wrong. The Capture box uses the world (UTC) date (`kit/CaptureBox.svelte`), so between 04:00 and 07:00 in Jakarta it reads "tomorrow" from yesterday. This week's highlighted day uses the clock date (`modules/calendar/home/WeekWidget.svelte`), so it moves at 00:00 instead of at the 04:00 day turn. "The week starts on Monday" is written about 30 times, and dates are formatted in 48 places.
4. Nothing marks a test. On 14 Dec, Claude's Restore tries were counted as Chiesa's clicks.

## The rules
1. **One dates front door: `core/dates`** (B2.7). It is the only place that knows:
   - what today is (the journal day, which turns at the day clock's `dayStartsAt`, 04:00 by default);
   - where the week starts (Monday, written once);
   - how dates and times are written (short, long, month name, and 12 h or 24 h from Settings).
   
   It also holds the date spine (today's `core/dates.ts`, "what is on these dates?"). Every module and screen asks it. `core/rules/time.ts` and `showtime` move in, and `core/rules` stops exporting them. A guard test fails on any new `new Date().toISOString().slice(0, 10)`, `(getDay() + 6) % 7`, `toLocale…String` or `Intl.DateTimeFormat` outside `core/dates`, and its allow-list only shrinks. **Nothing looks different**, except that the two bugs in point 3 are fixed.
2. **One event log** (B2.9, B4.6), in `.dashboard/events/<yyyy-mm>.<device>.jsonl`, one JSON line per event:
   `{ at, session, event, action?, module?, page?, tab?, where?, how?, result?, ref?, detail? }`
   - `event`: `start` · `shown` · `hidden` · `view` · `open` · `ran` · `error`.
   - `action`: the command or action name (`entry.done`, `day.close`).
   - `module`, `page`, `tab`: code names only (the same safe-name rule as the view log; anything else becomes `other`). The Focus card counts as `page: "card"`.
   - `where`: `home` · `card` · `sheet` · `half` · `full` · `tool` · `ritual`.
   - `how`: `click` · `key` · `right-click` · `ctrl-k` · `pill` · `drag` · `auto` (the app did it itself, for example a routine or a repeat).
   - `result`: `ok` · `refused` · `undone` · `error`.
   - `ref`: which line, as `{ place, id }` (the line's `^id` and its page code, such as `2026-12-19` or `someday`). Never its words.
   - `detail`: only fixed values: a date it moved to, a mood from the fixed list, a tag from Settings' list, minutes, a mark kind. Never text that was typed, a title, a note or an amount.
3. **Every action is logged when it runs** (B4.6): the registry writes `ran` (or `error`) for every command and every `ctx.log` action. Right-click and the palette (Ctrl+K) pass their `how`; keys are `key`. A plain button press is `click`, and so is Help's "Try it". `pill` is kept for actions started from the pill (none yet). `where` is read from what is open on screen.
4. **Activity reads words from the journal, not the log.** For a new event, the Calendar's Activity page finds the line by `ref` in its page, or in `Archive/` when it was archived, and shows the line's **current** words. If the line was deleted by hand, it shows **"a removed line"**. Old months (before this version) are read as they are today.
5. **Old logs stay as they are.** Nothing of Chiesa's is rewritten. From this version, `history/` and `usage/` are no longer written, but Activity and the usage report still read them. The words in the old files stay where they are.
6. **Test sessions are marked.** If `.dashboard/test-until` exists in the journal folder and holds a time that hasn't passed yet (for example `2026-12-19T15:30`), every event is marked `session: "test"`. The app checks at start and before each write, which happens at most every 30 s. Claude writes the file through the PC bridge before trying anything in the installed app. Nothing has to be deleted afterwards, because the time runs out by itself. The browser preview and dev runs are marked `session: "dev"` automatically. Everything else is `session: "own"`.
7. **The usage report reads the new log** (`tools/pc/usage-report.cjs`). It counts only `own` sessions (`--all` adds test and dev). It adds **"Opened, per page and tab"**, and a **"How"** line (clicks · keys · right-click · Ctrl+K · pill). The old logs are still read for the months before.
8. **Small and safe:** a failed write never shows anything and never stops a command (as the view log works today). No new role or slot. guards.test's lists only shrink, and code that moves keeps its look-alike counts (G6).

## Words on screen
| Where | Words | Why these |
| --- | --- | --- |
| Calendar · Activity, a line that can't be found | "a removed line" | the only new phrase: a line deleted by hand outside the app; plain, no blame |

## Technical calls (explained, Claude's, 19 Dec)
- **The test file's place:** in the journal's hidden `.dashboard` folder, not `D:\Dashboard\App` (as said in the interview), so that the app reads it with the storage it already has, with no new Windows permission (B2.4, F1).
- **Minor, not major:** the journal files don't change. The log is the app's own record, and the old one is still read, so nothing is lost or migrated (compass §10.4: a major is a change in how *your data* is stored).
- **Activity shows the line's current words.** After an edit, the line reads as it is now, not as it was then. That's the price of not keeping words, and it matches "the files stay the truth" (B2.11).
- **A tag from Settings' list is kept** in `detail`: it is a category that Chiesa chose once, not something he wrote in a line. Activity's "what matters" filter uses it.

Found during the build (19 Dec, Claude's, explained here):
- **A routine's ID starts with a word from its text** ("r-japanese-k3f9"), so the log keeps only its random end ("r-*-k3f9"), and Activity finds it by that end. Other line IDs are the app's six random letters. A hand-made block ID is left out.
- **A sheet moving to another tab** is a `view` event with the tab, not a new `open`, so a sheet's opens keep counting as before (the view-log spec's rule) and the report still sees each tab.
- **How an action was asked for** comes from the window's last key or press (within 2 s; nothing recent means the app did it itself, `auto`), and from the door when one says so (right-click, the palette). The palette counts as `ctrl-k`, whether it was opened by the key or the Search diamond.
- **An action from the action list that runs a command is two `ran` lines** (the action, then the command). The report counts commands for changes, and the action ids for what was asked for.
- **A mood's note and "on your mind"** aren't a line with an ID, so Activity shows "Felt okay" and "Wrote on your mind" without the words (they're on the day's page). Rituals name themselves in the app's words ("Closed the week").
- **A door's `how` holds until the action starts:** an action that waits on something before it runs its command would log `click` or `key` instead (none does today).
- **Undo is logged** as the same action with `result: "undone"`; Activity leaves those out, as before.
- **The Capture box is a shared part (`kit/`):** it takes `today` from the page that shows it (Home's journal day; the Capture window gets it from the dashboard).

## Screens it touches
- Calendar · Activity (rule 4; the one new phrase).
- Home · This week (the highlighted day turns at 04:00).
- The Capture box (both the Home one and the Ctrl+Alt+. window: today is the journal day).
- Everything else is unchanged: `npm run visual` on `main` and on the branch, in the same folder, compared pixel by pixel. A second git worktree serves the fonts differently (found in G6).

## Out of scope
- Six months in full, then monthly summaries (B2.9). Nothing is that old yet, so it gets a row in `07` (Later, first needed in May 2027).
- A week-start setting (Sunday or Monday).
- Removing the words from the old logs.
- Showing errors from the log anywhere on screen.

## How it's checked
- Tests:
  - `dates.test` (new): today at 03:59 and 04:00; the week start; every format against the strings shown today. The Capture box's date at 05:00 in Jakarta.
  - `events.test` (new): the shape, the safe names, no `text` or `item` ever written (a fuzz over every registered command's params); test and dev sessions; the `test-until` file past, future and missing.
  - `activity.test`: the lookup by `ref`, archived lines, "a removed line", old months unchanged.
  - `guards.test`: the dates guard.
  - `usage.test` moves to the new shape.
- Flows: the everyday loop, Activity, Capture. An action from the palette writes a `ran` with `ctrl-k` and `tool` (flows `usage`); right-click's `how` is set in `ContextMenu` the same way.
- The usage report runs on the sample journal and on a copy of the 14 Dec log, and prints the per-page table.
- Visual pass: `npm run visual -- --audit` on `main` and on the branch, pixel compare. Only Activity's sample may differ.
- `08`: on Windows, a day of ordinary use writes `own` events. Claude's `test-until` run writes `test`. The Capture box's "tomorrow" is right at 05:00.

## Decisions
- 19 Dec (Chiesa, interview): (1) the log keeps the line's ID and Activity looks up the words; (2) old logs stay as they are and the new log starts fresh; (3) a test file with an end time; (4) one front door, with everything moved.
- 19 Dec (Claude, explained above): the test file's place, minor, current words, tags kept.
