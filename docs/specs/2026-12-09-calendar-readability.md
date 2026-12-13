# Calendar readable · one system (spec for 1.9.0)

_9 Dec 2026 · M (a rethink of the Calendar's type and containers) · built in a fresh chat and checked against this page. Figma page 3: sections "Calendar readability · A–D", "Calendar containers · E–H", "Calendar · one system". Phone boards: the chat of 9 Dec (7-readable.png is the target)._

## The problem (Chiesa's words)
"Really a lot of things get unreadable" (15.58); "still overlapped / getting hidden and cutted of text" (16.11); "is there anything we can do to the container or shape of the module itself" (16.37); "a better proper synergize … content and the container … check previous decision" (16.47); "this right now i still feels like the readablity of the content is really bad" (16.52). 1.8.1 fixed the cut-offs; this fixes the reading.

## Why (research, 9 Dec)
Comfortable reading needs characters 16–22 arc-minutes tall (FAA/HFE guidance; 10 is the bare minimum). The Calendar lives on the 1080p 27" side monitor (0.31 mm per px), looked at from ~85 cm and at an angle: 12 px is ~10 arc-minutes. 16 px ≈ 14–16, 14 px ≈ 12–13. Dark mode costs a little more (small grey text loses structure). Calendars that stay readable pair an overview with a detail view (progressive disclosure: overview first, details on demand); dense views that try to show everything get cut and unreadable.

## The rules
1. **Type by job (Calendar module; nothing under 13 px):**
   - **Read 16 px** (500): the lines you read: the picked day (full page panel, the day under the expanded Month), Agenda, the sheet's Week list items (15 px allowed there), Activity sentences. Time chips 14 px, tags 13 px, rows ≥ 36 px tall.
   - **Scan 14 px** (600): the overview: Month cell titles, hour-grid blocks, week cards.
   - **Label 13 px** (700): weekday names, hour labels, "n done", "+n more", outside letters, date numbers in marks (`max(13px, …)`).
   - Tokens for these in `tokens.css` (`--type-read`, `--type-scan`, `--type-label`); the design test forbids raw font sizes in `modules/calendar/` other than titles.
2. **Overview + day.** Every Calendar view is a quiet overview plus the picked day written out in full. Cells and blocks only signal; times and whole titles live in the day. A click in the overview picks the day (it doesn't leave the page). Where there's no room for the day (the expanded Week), a click opens the Month with that day picked (1.8.0).
3. **The parts:**
   - **A · A crowded hour is one block:** overlapping things (`core/rules/overlap.ts`; back to back isn't a clash) become one block from the first start to the last end, neutral fill, "3 planned · 1.30–3.30 PM" (the span only in the wide column; wording Chiesa 9 Dec 20.32), then the titles as far as they fit. Replaces lanes, "+n", `.narrow`.
   - **Hour blocks:** title first; the time only when the block is wide enough (≥ 150 px) — the place in the grid says the time. Half-hour blocks one line (1.8.1).
   - **B · Month cells:** titles only (no times), 14 px; tasks keep ◇, rituals purple; the bottom row (holiday · +n more · n done) from 1.8.1.
   - **C · The sheet's Week list:** a day shows up to 3 things, one per line, then "+n more"; an empty day is one row.
   - **D · A Journal chip** first among the calendar chips, filled sky; hides the journal's own items on the Calendar's pages (overview and day), struck through when off, remembered in device prefs; never on Home (This week, pill, clock ring), never the ✓, "n done", holidays or Activity. Journal and every calendar off → "Everything is hidden · show the Journal".
   - **E · Full page right column = the picked day**, full height (top of the table to just above the dock, ~725 px), date number 64 px, the "Next" line from the This week card at its foot, then "Open … in the Journal". The duplicate This week widget goes from the Calendar's full pages (supersedes "one widget per page" for the Calendar: the picked day is its widget).
   - **F · The picked day's column is wide** in the hour grid (2fr; today until another day is picked), sheet and full page.
   - **G · The small sheet grows with its content**, up to just above the dock (no fixed 339 px; nothing on Home sits there).
   - **H · A month is as tall as its weeks** (5 rows for a 5-week month; rows share the height).
   - **J · The expanded Month:** rows of one 14 px title each (~58 px), so the day under the table gets the rest of the height and shows the whole day (scrolling with `--scroll-fade`), not 4 things.

## Screens it touches
`WeekHours`, `WeekView`, `WeekColumns`, `MonthTable`, `MonthView`, `full/MonthFull`, `full/WeekFull`, `full/AgendaFull`, `full/SideDay`, `full/FullHead`, `AgendaDays`, `ItemLine`/`ListRow` use in the Calendar, `ActivityLog`, `home/CalendarPeek` (+ sheet height), `outside/CalendarChips`, `items.ts` (the journal filter), `ui/tokens.css`, Help/commands ("Show or hide the Journal on the Calendar"), `02` §6, `03` (type roles), `06`.

## Out of scope
The Journal module, Home cards other than the Calendar sheet's height, the clock, outside calendars' own rules.

## How it's checked
Unit: crowded-hour grouping (2, 3, back-to-back, chains), the journal filter (pages yes, Home no), month row count (5/6 weeks). Flows: a crowded hour is one block and picks the day; the Journal chip hides/brings back and is remembered after reload; full-page Month/Week click picks the day in the panel. `npm run visual -- --only calendar-*,home --audit` light and dark at 1920×1080 and 1536×864: no new findings; compared with `7-readable.png` and the Figma sections; a type-size probe: no text under 13 px inside `[data-module="calendar"]`.

## Decisions
| Date | Decision |
|---|---|
| 9 Dec 16.11 | A one block per crowded hour; C one thing per line; D a Journal chip (Chiesa's picture) |
| 9 Dec 16.47 | B revised: no times in Month cells (the day has them); F revised: the picked day is wide; A: a click picks the day; E: the picked day is the full page's widget |
| 9 Dec 16.52 | Type by job: read 16 · scan 14 · label 13 px, nothing under 13 in the Calendar (research: 16–22 arc-minutes on the side monitor) |
| 9 Dec 16.56 | Saved as the plan for 1.9.0 (Chiesa: "a good checkpoint") |
