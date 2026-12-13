# Build log

Newest first, from 1.1.1 on. Each entry: what was built, how it was checked, what Chiesa tests on Windows. Older entries (v1.0 to 1.1.0): `build-log/2026-11-16-to-21.md`.



## 13 Dec 2026 · 1.10.0 (Chiesa 20.06: "Next from 07: step 8 of the workflow cleanup (H3 + M5)")
- **Before building on Windows: nothing new to install.**
- **Built:** `src-tauri/build.rs` names all 42 app commands (`AppManifest::commands`), so each needs `allow-<command>` in a window's capability: `main.json` 36, `report.json` 3 (`report_save`, `report_recent_recording`, `report_discard`), `capture.json` none; `main` lost `dialog:allow-open` (Rust runs the folder picker). New `places.rs`: the journal, backups and reports folders kept in `places.json` in the app's config folder, set only by `place_pick` (the picker, in Rust) or once by `places_adopt` (takes over `vaultPath` and the device prefs' `reportsFolder` / `backupFolder` on the first 1.10.0 start); `places_get`; `open_place` replaces `open_folder` and `report_shot` (vault, backups, reports, logs, REPORTS.md, a shot by name with a picture or video type). `files.rs` takes paths inside the journal folder only (`inside`: plain names, no `..`, root or drive). `safety.rs` backup, delete-all and last backup take no paths (a checked zip name). `report.rs`: no `PROJECT_FOLDER`; reports default to `Reports` next to the journal; `report_undo` takes only the head; `is_our_shot` (only `chiesa-report-<digits>.png` directly in temp may be deleted: `starts_with(temp)` let `temp\..\x` through); attachments pictures and videos only. `calendars.rs` reads the answer in chunks and stops at 15 MB (and before reading when the stated size is over). Front end: `platform/vault.ts` (`places`, `pickPlace`), `storage.tauri.ts` relative paths, `native.ts`, `reports.ts`, `safety.svelte.ts`, `boot.svelte.ts`, `ReportWindow.svelte` (pictures and videos only), Settings and Reports panels; `DevicePrefs` lost `backupFolder` and `reportsFolder`. Tests: `tests/capabilities.test.ts` (build.rs = lib.rs; each window's grants = the commands its page reaches through imports; the folder picker only where used); Rust tests `inside` (also Windows trailing dots and spaces, `:`), `beside`, `shot_type`, `is_our_shot`, `checked_name`. After the independent review: `report_save` checks the report name, `report_undo` deletes only pictures and videos inside `shots/`, `places_adopt` closes even when the write fails.
- **Checked:** `npm run check` → Tests 249 passed (249); `npm run flows` → calendar 33/33, interactions 10/10, journal 32/32, older 28/28, "All flows pass."; `cargo test --locked` (Linux) → 10 passed; `cargo clippy` no new warnings in the touched code. No screen changed, so no screenshots.
- **Test on Windows:** `08` → Places and permissions (1.10.0).

## 13 Dec 2026 · 1.9.2 (move Dashboard data and backups into one folder, 09.46)
- Built: `platform/vault.ts` `folderExists` (the `modified` command on the folder); `boot.svelte.ts` checks the saved folder at start-up and shows Choose folder with `vaultCheck.missing` instead of starting on a missing path, and `prefs.changeVault` (pick, then reload); `core/modules.ts` PrefsApi `changeVault`; `SettingsPanel.svelte` Change… on the Journal folder row; `ChooseVault.svelte` the missing-folder wording; `defaultBackupFolder` → `Backups`.
- Checked: svelte-check 0 errors (6 old warnings); vitest 245 passed, 2 failed only on Linux (the known line-ending fixtures, audit H2); Settings → Files and safety screenshot in the browser preview.
- Test on Windows: Settings → Journal folder shows Change…; close the app, move the folder, open it: "Your journal folder isn't there" with the old path; Choose folder → the journal is back; Back up now writes to `<parent>\Backups`.

## 10 Dec · 1.9.1 tools only, no new version (Chiesa 12.14: "Lets please optimize all of the workflows")
- **Built:** `tools/dev-server.cjs` (starts vite on 5199 when none is running and stops the whole process tree after; `npm run dev:bg` leaves one running), used by `tools/flows/run.cjs`, `tools/visual-pass.cjs` and `tools/layout-audit.cjs`; the visual audit's E (text under 13 px) covers the whole app, listed after A–D; `tools/deliver.cjs` no longer demands "npm install" in the BUILD-LOG (the PC decides) and now packs `docs/specs/` and the project's `.cmd` files. Project side: `tools/push-and-build.cjs` + a three-line `Push and build.cmd`, `tools/npm-state.cjs`, `land.cjs` (npm check from the PC, `landed.txt`), `doc-check.cjs` (Words on screen in new specs, read-only docs), `docs/specs/_template.md`, the skill copy.
- **Checked:** `npm run check` → Tests 247 passed (247); `npm run visual -- --only journal-full,calendar-sheet,home --audit` started and stopped its own server, 72 findings (all E: the Journal and shared parts at 12 px, the next item in 07); `npm run dev:bg` → "✓ dev server on http://localhost:5199".
- **Test on Windows:** double-click `Push and build.cmd`: step 1 says "nothing waiting", step 3 says "not needed, skipped" when nothing changed, and the build ends with the installer folder open.

## 9 Dec · 1.9.1 (Chiesa 20.32: "Are we really going to use '3 things'… why not a better more professional naming?" → "Use planned")
- **Before building on Windows: nothing new to install** (no new libraries since 1.7.0; if 1.7.0's `npm install` wasn't run yet, run it first).
- **Built:** `core/rules/showtime.svelte.ts` (`showSpan`: "1.30–3.30 PM", "11.30 AM–1.00 PM", "13.30–15.30"); `modules/calendar/WeekHours.svelte` (the group's head "n planned" + "· span" in the wide column, the span drops out whole when it doesn't fit, only whole title lines). Tests `tests/showtime.test.ts`; flow `tools/flows/calendar.cjs` (the head).
- **Checked:** `npm run check` → Tests 247 passed (247); `node tools/flows/calendar.cjs` → calendar 33/33 passed; `visual --audit` calendar-week-hours, calendar-full-week (dark) → 2 known findings (the clock beside the pill, the page title's line box); the sheet and full-page blocks looked at.
- **Test on Windows:** Week → Show hours on a day with things at the same time: "3 planned · 1.30–3.30 PM" on the full page, "3 planned" in the sheet.

## 9 Dec · 1.9.0 (Chiesa 17.02: "lets execute the 1.9.0 plan now"; spec `docs/specs/2026-12-09-calendar-readability.md`)
- **Before building on Windows: nothing new to install** (no new libraries since 1.7.0; if 1.7.0's `npm install` wasn't run yet, run it first).
- **Built:** `ui/tokens.css` (`--type-read/scan/label`); `ui/ListRow.svelte` (density `read`); `core/rules/overlap.ts` (`groups`); `modules/calendar`: `WeekHours` (one block per group, `wide` column, title-only narrow columns, now line under), `WeekView`/`full/WeekFull` (`wide`), `MonthTable` (`height`, `compact`, weeks from `monthWeeks`, no times), `MonthView` (compact table, the whole day under it), `full/MonthFull` (`height`), `full/SideDay` (full height, 64 px date, "Next"), `home/WeekWidget` (`nextTimed`, home items ignore the chips, counts as numbers), `home/CalendarPeek` (Week list one per line), `outside/CalendarChips` + `outside/feeds.svelte.ts` (Journal chip, `journalHidden` saved), `items.ts` (`monthWeeks`, `nextTimed`, `home`), `module.ts` (sheet height 660, offer `toggleJournal`), `features/shell/commands.svelte.ts` (Hide/Show the Journal); every 11–13 px size in the Calendar's pages → `--type-label`. `tools/visual-pass.cjs --audit`: rule E (Calendar text under 13 px).
- **Checked:** `npm run check` → Tests 246 passed (246); `npm run flows` → calendar 33/33, interactions 10/10, journal 32/32, older 28/28; `npm run audit:layout` → 0 problem(s); `visual --audit` over 11 Calendar scenes at 1920×1080 and 1536×864 → 18 findings, all known (the shared "Open ›" button, titles ending in … in narrow columns, the page title's line box); dark screenshots of every Calendar view looked at (fixed on the way: the now line struck through the crowded block, the day list under the expanded Month ran past the edge, "11 planned" wrapped).
- **Test on Windows:** `08` → Calendar 1.9.0, steps 10–13.

## 9 Dec · 1.8.1 (Chiesa 15.58: "deep research … show me what we have and your suggestion"; 16.11: "do the quick fix … check the whole thing throughout, then apply the fix")
- **Before building on Windows: nothing new to install** (no new libraries since 1.7.0; if 1.7.0's `npm install` wasn't run yet, run it first).
- **Built:** `DateMark.svelte` (`.closed` room for the ✓, numbers ≥ 12 px); `WeekHours.svelte` (head label + date together, one-line half-hour blocks, blocks clamped to the grid, 24.00 inside); `MonthTable.svelte` (one bottom row: holiday · +n more · n done, taking a line's place; the old 18 px workaround removed); `ActivityLog.svelte` (time on one line); `full/FullHead.svelte` (clip sideways only); `home/CalendarPeek.svelte` (list column `minmax(0,1fr)`); `full/SideDay.svelte`, `AgendaDays.svelte` (`--scroll-fade`); `ui/tokens.css` (`--ink-placeholder` light #727496, dark #9194b8; `--scroll-fade`). `tools/visual-pass.cjs`: `--audit` (cut with/without …, sticking out of a clipping box, on top of each other, only what's on screen) and `--size`.
- **Checked:** `npm run check` → Tests 242 passed (242); `npm run flows` → calendar 25/25, interactions 10/10, journal 32/32, older 28/28; `visual --audit` over 12 Calendar scenes at 1920×1080 and 1536×864: 232 findings → 10, the rest being the side-by-side blocks (the Figma item) and line boxes with no glyph overlap; dark screenshots of every Calendar view and the Journal page looked at.
- **Test on Windows:** open the Calendar's Week list, Week hours, Month (sheet and full page) and Activity in dark: no ✓ on a word, nothing cut in half, "1 done" readable.

## 9 Dec · 1.8.0 (Chiesa 10.30: "lets do your suggestion too" — items 7–10 of the 1.7.0 look-back)
- **Before building on Windows: nothing new to install** (no new libraries since 1.7.0; if 1.7.0's `npm install` wasn't run yet, run it first).
- **Built:** `core/rules/copies.ts` (`withoutCopies`, `sameThing`) used by `boot.svelte.ts` (today's items), `modules/calendar/items.ts`, `home/WeekWidget.svelte`, `features/home/NextChip.svelte`; `outside/search.ts` + `core/search.ts` (`SearchHit.open`, `rank`; `openHit` calls `open`); `WeekHours.svelte` `onlist` from `WeekView.svelte`; `outside/feeds.svelte.ts` `remind` + `setRemind`, `OutsideSettings.svelte` the Remind me row, `state/reminders.svelte.ts` lets outside items with `remind` through. Tests `tests/outside-more.test.ts`; flow checks in `tools/flows/calendar.cjs`; visual scene `search-outside`.
- **Checked:** `npm run check` → Tests 242 passed (242); `npm run flows` → calendar 25/25, interactions 10/10, journal 32/32, older 28/28; screenshots settings-calendar, search-outside, calendar-week-hours.
- **Test on Windows:** `08` → Outside calendars, steps 8–9.

## 9 Dec · 1.7.1 (Chiesa 09.58: "lets start doing this" — the six gaps from 09.41, plus reports 09.44, 09.45, 09.47, 09.50)
- **Before building on Windows: nothing new to install** (no new libraries since 1.7.0; if 1.7.0's `npm install` wasn't run yet, run it first).
- Reports 09.45 / 09.47 (the rule: a control you press again and again never moves): `full/FullHead.svelte` and `CalendarFrame.svelte` anchor calendars · ‹ Today › · tabs to the right, the title flexes (fixed widths were tried first; week titles like "28 September – 4 October 2026" don't fit any); a view without arrows keeps an invisible placeholder.
- Report 09.44: `DateMark` `tight` (the ✓ on the corner) in the small months (`MonthGlance`, the sheet's month).
- Report 09.50 (the rule: every dropdown is the app's own list): `kit/Select.svelte` (listbox, ✓ on the chosen, ↑ ↓ Home End Enter, Esc closes only it, closes on scroll; rendered at the top of the stage because a panel's transform shifted "fixed" — seen in the screenshot), used for all four Settings dropdowns; no native `<select>` left.
- Gap 1: `tools/deliver.cjs` notices new libraries (package.json dependencies, Cargo.toml besides its version), refuses unless the BUILD-LOG entry says `npm install`, and marks the package; `land.cjs` prints "⚠ New libraries… run `npm install`".
- Gap 3: the `outsideCalendars` offer; commands "Outside calendars…" (`features/tools/settingsJump.svelte.ts` opens Settings at Calendar) and "Refresh outside calendars"; four Help lines (the iCal-link steps moved there from the Add form; the Work hours row says what it is).
- Gap 4: `ui/arrowGroup.ts` (one Tab stop, arrows inside) on the colours, the work days and the chips.
- Gap 5: `readIcs(…, dayStart)` splits and dates timed events by the journal's day; the Calendar sorts by the day's order (after midnight last); the pill counts from the day's start.
- Checked: `npm run check:all` → 239 tests passed, 63 layout combinations ✓, `cargo check` finished; `npm run flows` → All flows pass (calendar 21/21: the Select, Esc, one Tab stop, → moves, Ctrl+K finds both commands); `npm run visual` light and dark: every Calendar head (4 full pages, 3 sheets, stacked to compare), Activity's small month, Settings → Calendar with the list open, Home. (Gap 2: 1.7.0 shipped without check:all; the calendar-nudge test's stand-in lacked the day clock, found by it and fixed.)
- Test on Windows: step months in the sheet and the full page without moving the mouse; Activity's small month; Settings → Calendar → Show on Home with mouse and keyboard; Ctrl+K "outside".

## 9 Dec · 1.7.0 (Chiesa 01.55: "Im oke picking you whole recomendation… make sure the design is ux ui friendly"; R12 D3–D15, D20–D22)
- Rust `src-tauri/src/calendars.rs` (+ `reqwest` 0.13 rustls, `keyring` 3 windows-native): list/save, set/has/forget link (Credential Manager), cached, fetch (GET only, 25 s, 15 MB, must be a VCALENDAR; plain-words errors; the last copy kept). Unit tests for links and ids.
- `modules/calendar/outside/`: `ics.ts` (ical.js: RRULE, EXDATE, RECURRENCE-ID, cancelled, free, all-day spans, UTC, file VTIMEZONEs), `zones.ts` (Windows → IANA, Intl offsets), `feeds.svelte.ts` (list, copies, refresh rhythm, Show on Home + work hours, marks, date source, memo), `native.ts` + `sample.ts` (browser stand-in: Work, Holidays), `next.ts` (pill), `write.ts` (right-click → the Journal's capture route), `OutsideSettings.svelte`, `CalendarChips.svelte`.
- Core: `DateItem.outside` and `place`; `ctx.between(from, to, { outside })` leaves them out by default; reminders skip them; the clock ring draws them thin. `ui/ListRow` `outline`.
- Calendar: ItemLine / OutsideMark, WeekColumns and WeekHours hollow, MonthTable letter marks + all-day names + "n done" (`doneByDay`), WeekWidget outlined dots and "Next … · Work", "n planned" = `mine()`. Journal: Close the week's numbers add Focus time and meetings.
- Tests: `tests/outside-ics.test.ts` (5, fixtures in `tests/calendars/`), `tests/outside-feeds.test.ts` (4). Flows: `tools/flows/calendar.cjs` (14 checks). Visual scenes: `settings` repaired (its selector was stale), `settings-calendar`, `settings-calendar-add`.
- Tried and changed: "+n Work" chips on the Month put a chip on every weekday (a daily standup) → a letter beside the date.
- **A fresh reviewer** (a subagent that never saw the work, against R12) found 9 issues; all fixed: (1) lists keyed by title + time crashed when a written-in line matched its outside event → keys with source and index, a flow writes one in and opens every page; (2) a failing link was retried every 15 s and held up the Journal's background jobs → `tried` per calendar, the job not awaited, a test; (3) timed events over midnight or several days showed only on their first day → one piece per day, events that started before the range count, tests; (4) the whole .ics was cached (descriptions, attendees, Teams links) → `reduced()` keeps only what's shown, a Rust test; (5) Remove during a fetch could leave a copy → both sides check, a test; (6) Settings promises without a catch, a half-added calendar on a failed save → plain-words errors, rollback; (7) This week's work-hours filter went stale → checked as it's drawn; (8) the link could leak through Referer on a redirect or plain http → no Referer, http refused; (9) a repeat moved into the range from a later week was missed → handled, a test.
- Checked: `npm run check` → 33 files, 238 tests passed; `npm run flows` → All flows pass (calendar 15/15); `cargo test --lib calendars` → 3 passed (`cargo check` clean) in the cloud copy; `npm run visual` for home, calendar sheets, panel, full page, week hours and Settings → Calendar, all looked at.
- Test on Windows: `08` → Outside calendars (7 steps: holidays, your own link, Credential Manager, offline Refresh, work hours, Write in today's log, Remove).

## 9 Dec · 1.6.1 (Chiesa 01.46: "what if something overlap… should it cycle?"; R12 D16–D19, D23, all picks taken 01.55)
- `src/core/rules/overlap.ts`: one rule (no end = an hour; back to back isn't a clash): `lanes` (greedy columns, Google style), `brackets` (runs of clashing rows), `clashing` (the pill's +n). `tests/overlap.test.ts`: 5 tests.
- `modules/calendar/WeekHours.svelte`: blocks by lane, up to 3 then "+n", height = duration, narrow blocks show the title only; the now line without its label (it covered blocks).
- `features/home/Clock.svelte`: a clashing block on an inner band (0.925, 5 px). `features/home/NextChip.svelte` + `NextUp.end/also`: "+n", no cycling; across modules a click opens the Calendar's Month sheet. `modules/journal/home/next.ts`: counts the Journal's own clashes.
- `modules/calendar/ItemLine.svelte`: the [ bracket; used in AgendaDays, SideDay, CalendarPeek.
- A4: `ctx.openDay(date)` in `core/modules.ts` and `boot.svelte.ts`; 12 places switched; `tests/open-day.test.ts` keeps it the only way.
- `src/platform/sample.ts`: "14.00 Call with the florist" clashes with the fitting (a clash to look at); the Close the day flow expects Happened · 2. `tools/visual-pass.cjs`: scenes `home-clash` (13.10) and `calendar-week-hours`.
- Checked: `npm run check` → 30 files, 225 tests passed; `npm run flows` → All flows pass; `npm run visual -- --only home-clash,calendar-week-hours,calendar-full`, all looked at (pill +1, side-by-side blocks, ring inner band, list bracket). The `settings` scene times out at its first click before and after this change (not caused by it).
- Test on Windows: write "14.00 Call" next to a 13.30–15.00 line → the pill says +1, Week → Show hours shows them side by side, the clock ring has a thin inner block.

## 5 Dec · 1.6.0 (Chiesa 18.37: "fix that so it works like a schedule timeline… japanese class start --- now --- japanese class end")
- Spec: `docs/specs/2026-12-05-timeline-schedule.md` (no Figma board, Chiesa 18.49).
- `parts/timeline.ts`: kind `end`; a range going on (start ≤ now < end, not ticked) gets an "ends" item at its end and stays above now; `dayStory` puts open tasks with a When into the day so far at their time; Still to come is only what's ahead again (1.5.8's waiting rows go back to the day so far).
- `parts/TimelineList.svelte`: the "ends" row (grey, dash node, "ends"). `parts/DayStory.svelte`: an open task keeps its open mark in the day so far (it showed ◆ for every task).
- `src/platform/sample.ts`: "13.30–15.00 Fitting with Rina" open, for the in-progress case.
- `tests/timeline-waiting.test.ts`: 7 tests (1.5.8's page test updated; a range after it ends, while it goes on, ticked).
- Checked: `npm run check` → 28 files, 219 tests passed; `npm run flows` → All flows pass; `npm run visual -- --only journal-sheet,timeline-full`, both looked at.
- Test on Windows: write "08.00–10.00 something" after 10.00 without ticking → the Timeline page shows it at 08.00 in the day so far, Home's Rest of today above now. Write a range around now → start above now, "ends" below.

## 5 Dec · tools on 1.5.8, no new number (Chiesa 18.45: make chats cheaper)
- Usage of the 1.5.8 chat: two thirds were the fixed setup re-read on each of 50 steps; a tenth was copying ten docs to the Claude project (refused writes pasted whole docs back into the chat).
- Compass §2 rule 6 (few, big steps), §2.3 (a report is restated in one line, and asked about if it has two readings, before any code), §1 and §12 (the Claude project copies only the compass and `07`); README and the `06` decision log to match.
- `tools/deliver.cjs`: lists only the compass and `07` for the Claude project.
- Checked: `node -c tools/deliver.cjs`; deliver runs check and flows.

## 5 Dec · 1.5.8 (report 10.12: "when i wrote the task a bit late it didnt show up on the timeline")
- Cause: an open task with a time before now was left out of every Timeline view: "Rest of today" and Still to come keep only what's ahead, the day so far keeps only done or moved tasks, Anytime keeps only tasks without a time.
- Rule (5 Dec): an open task stays on the Timeline until it's ticked, moved or dropped; its time passing doesn't hide it.
- `src/modules/journal/parts/timeline.ts`: `TimelineItem.waiting` (past + open task); `buildTimeline({ from: 'now' })` and `dayStory().coming` keep waiting items. It's never the "next" one (no "in … min").
- `src/modules/journal/parts/TimelineList.svelte`: a waiting line isn't greyed and its tag isn't faint.
- `src/platform/sample.ts`: the sample day has "11.00 Send the venue the guest count" open, so the scenes show this case.
- `tests/timeline-waiting.test.ts` (4 tests): peek order (09.00 task, now, 14.00), not the next one, done tasks and past events still leave, top of Still to come and not in the day so far, other days unchanged.
- Checked: `npm run check` → 28 files, 216 tests passed; `npm run flows` → 10/10, 32/32, 28/28, All flows pass; `npm run visual -- --only home,journal-sheet,timeline-panel,timeline-full` (+ timeline-full dark), each looked at.
- Test on Windows: at some time after 09.00, add "09.00 something" as a task. It shows in Rest of today on Home (above now) and at the top of Still to come on the Timeline page. Tick it: it moves to the day so far.

## 5 Dec · tools on 1.5.7, no new number (Chiesa 17.49: streamline the way of working, "all picks")
- `tools/flows/` (`npm run flows`): the click-through checks moved from Claude's temporary workspace into the repo: `interactions.cjs` (new, 10 checks: cards, clock and pill toggle, ten quick clicks keep the Focus card, the clock during a session, Compact's clock), `journal.cjs` (32), `older.cjs` (28; the version check now reads Help and package.json). `run.cjs` starts the dev server on 5199 if needed and exits 1 on any FAIL.
- `tools/deliver.cjs`: bump (all five files), refuse without CHANGELOG/BUILD-LOG entries or with stray files, check + flows, commit, pack app files and changed docs since `refs/delivered`, manifest with the checksum (`tools/delivery-sum.cjs`, shared with the PC's `land`).
- Checked: `npm run flows` → 10/10, 32/32, 28/28; `deliver --dry`, then the real delivery landed with `land` on the PC.
- CLAUDE.md shortened to commands and gotchas (the steps are in the "dashboard" skill).

## 4 Dec · 1.5.7 (Chiesa 02.31: the clock toggles Focus; Compact stays "back to Full")
- Clock.svelte `open`: `onopen` (Compact → Full) first, then `focusCard.toggle()` while timing, then the Calendar toggle. Title follows: Compact keeps its own. The pinned Focus card closes only on a bare press, so the clock (a button) needs no data-module for it.
- Tested in the browser: session started, clock clicks card → closed → card → closed; in Compact one click returns to Full.
- Chiesa 4 Dec: 1.5.2–1.5.6 tested on Windows, fine. The "fighting the interactions" report is closed. See-through Compact and Lock in Compact dropped. Finance later.

## 3 Dec · 1.5.6 (Chiesa 14.32: the pill)
- NextUp gets `isOpen()`, `close()` and `module` (core/modules.ts); NextChip closes when `isOpen()`, and carries `data-module` so a press on it keeps that module's sheet for its click. `core/rules/sheets.ts` `sheetOpen(lanes, module, page?)` (tested) is shared by the cards, the clock and the pill.
- Tested in the browser: event pill (Timeline) and task pill (Focus card; the test data holds tasks back behind an unclosed day, so checked with that condition lifted for the run only).

## 3 Dec · 1.5.5 (Chiesa 14.13–14.19: spam-clicking the Focus card; toggles)
- Cause: during a view transition (morph, 240 ms) hit-testing lands on <html>; App's `bare` check took it as empty space and closed the pinned Focus card. `::view-transition { pointer-events: none }` didn't change it in Chromium. Fix: boot `pressDuringMorph()` skips the running transition, and App ignores a press whose target is <html> while one runs.
- `ui/cardPress.ts` `toggleSheet(ctx, module)` (tested): a card click closes its own quick sheet or panel. The clock's slot carries data-module="calendar" in Full, so a press on it keeps the Calendar for its click to close.

## 3 Dec · version rule (Chiesa 13.53, option A)
- Every delivery to the PC gets a new number; a delivered number is closed. Patch = fix or polish, minor = new feature or changed behaviour, major = big rethink or data format. Today's work after 1.5.1 renumbered 1.5.2–1.5.4; the app is at 1.5.4.

## 3 Dec · 1.5.3 and 1.5.4 (Chiesa 13.23: click effects; 13.46: the Home cards)
- Research: Emil Kowalski's animation standards (press 0.95–0.98 scale, 100–160 ms ease-out, hover without motion, no ease-in), Material state layers. Tokens: --ease-press cubic-bezier(0.23,1,0.32,1), --press-scale 0.97, with --press-in 80 / --press-out 160.
- Bugs found: `.diamond:hover::before` (same specificity, later) beat `.keycap:active::before`, so the face never sank; `button.mark:hover .shape` beat `.done`/`.ranked` fills.
- The done pop runs only on open → done in a living row (not on opening a page of done lines). TodayCard holds a ticked id 700 ms, then slide/flip.

## 3 Dec · 1.5.2 (Chiesa 12.29: the meeting behind flickers)
- Cause: Chromium's window-occlusion check pauses a page's video when a window covers it fully. It skips WS_EX_TRANSPARENT windows (the dashboard at rest) and WS_EX_TOOLWINDOW ones. Over a key the dashboard drops WS_EX_TRANSPARENT, so it counted as a full-screen cover.
- Fix (overlay.rs `not_a_cover`): WS_EX_TOOLWINDOW while overlay mode is on. tao rewrites GWL_EXSTYLE on every flag change, so a window subclass adds the bit back in WM_STYLECHANGING. Linux cargo check passes; the Windows module was type-checked alone (no Windows toolchain here). Tested by Chiesa: works, stays in the taskbar.

## 2 Dec · 1.5.1 (Chiesa 21.35: no hover row, Compact, one-press Compact, the closing click)
- Rename Quiet → Compact (`ui.view` 'compact', `ui.autoCompact`, device `view` 'quiet' read as Compact); SystemStrip: Full = all keys at 60, gap 10 (Monitor · Overlay · Compact · Hide · Settings); Compact = More key (52, `dots-three`, new icon) toggling `ui.systemRow` (Monitor · Overlay · Full · Hide · Settings at 46); row folds on Esc, a press elsewhere (App `onpress`) and a click behind (boot), and counts as something open for the overlay cover (`pressWouldClose`); `closeForCompact` (ui) closes light + page surfaces (two rounds: a page gives its sheet back), keeps pinned, refuses with a modal, keeps anything being written in (toast); the click-behind bug: boot closed the sheet *before* counting, so the closing click counted as the first of the pair. Now `dismissPress` returns how many it closed and `onClickBehind(closed)` treats that click as busy; a press on the dashboard that closes something calls `forgetClickBehind`; `monitorMoved` (placement → view): Compact on the main monitor when at rest, back to the side view after (`device.compactOnMain`, Settings switch, two monitors only); Rust `cursor-over-ui` removed (no hover row to close); the small clock in Compact brings Full back (Clock `onopen` = toFull; Focus running still opens the Focus card; Chiesa 22.39, it had been taken out after 21.17). Chiesa 22.44–50: Compact keeps Home's menu (Dock `open = ui.menuOpen`; the reminder key and Search unfold with it and fold into Home when closed, Chiesa 23.13); shelf pages → `openFullPage` (boot); App effect: in Compact a sheet → `sheetToFull` (levelTarget 3, `back` cleared so Esc returns to Compact), a peek with no full page → Full, a panel with none (Settings) stays; tools, rituals and full pages no longer bring Full; FocusCard Open › → `openFull('focus')` in Compact; `pressCloses(..., bare)`: pinned cards close on the app behind or empty space (boot clicked-through, App `onpress` with nothing of the dashboard under it, the overlay cover); ShowKey bottom right (strip zone). Review before the checkpoint (23.22): `level.can` < 3 is false in Compact (‹ Smaller looped back to the full page); `pressedDashboard` (App onpress) stops the automatic return while you use the dashboard (Full no longer jumps in under the mouse; the next click behind restarts it). Focus keeps its sheet and panel in Compact (Chiesa 3 Dec 00.01): FocusCard Open › = peek again; App effect and `sheetToFull` skip the focus lanes; `level.can` keeps Focus's smaller levels. Same-click fix (Chiesa 23.58, on Windows: panel or Focus card open → one click closes it → one more click went Compact): the closing press removed the cover while the button was still down, and the Rust loop's next tick saw a fresh press over empty space; `overlay.rs` now counts a click-through only when the window was already ignoring the mouse (`ignoring`, last tick), and `onClickBehind` ignores a click behind within 400 ms of a dashboard press (`pressedDashboard`). Ctrl+Alt+C (Chiesa 23.44): Rust `compact_shortcut` registered with the others (shortcut_status "compact") → `toggle-compact` to main → `toggleCompact` (Hidden: show first); command `compact` keys Ctrl+Alt+C, group From any app; Settings → Shortcuts row.
- Checked: `npm run check` (207 tests; closing-click test), `cargo check`, layout audit 0 problems (new scenes compact, compact row, compact + focus card, compact from a panel), flow 32/32, flow2 27/28 (known version check), screenshots (Full row, a sheet open → Compact in one press, Compact, Compact row, folding by outside press and Esc, Full key).
- Chiesa on Windows: Ctrl+Alt+C in a game or the browser → Compact, again → Full (Settings → Shortcuts says if it's taken); Compact → Home → Journal → Day = the full page, Esc = Compact again; Focus card open → a click on the app behind closes it (that click doesn't reach the app); sheet open → click outside → click → click: Compact only after the 2nd click once the sheet is gone; the first click outside doesn't reach the app behind (if it still does, report it: the cover isn't working there); Compact row: a click on the app behind only folds it; Monitor key with nothing open → Compact on the main monitor, back → Full.

## 2 Dec · 1.5.0 (Full / Quiet / Hidden; Figma page 4 "Hide · Quiet · Overlay", rounds 1–3)
- `core/rules/view.ts` (clickBehind: one click nothing, a pair 0.5–10 s apart → automatic Quiet, countdown; pressHome; countdownEnds) + `state/view.svelte.ts` (toggleQuiet, toFull, onClickBehind, device `view`); `ui.view`/`ui.autoQuiet` replace `faded` (Home keeps its menu in Full; in Quiet it is the way back, Chiesa 21.17); `state/fade` keeps only Hidden; `platform/overlay` covers the whole window while a press outside would close something (`pressWouldClose`), Hidden zones only; Rust `cursor-over-ui` event; Home Quiet layout (Clock `compact`, Focus 44 icon-only, pill without "in …", by-clock card above the small clock); Dock: Home alone at 76 in Quiet → Full; SystemStrip = Settings + hover row Monitor · Overlay · Quiet · Hide; `ShowKey` bottom left; App: opening anything in Quiet → Full; Settings row "Two clicks behind: Quiet" (−1 = until Home); command "Quiet: just the clock".
- Checked: `npm run check` (206 tests; new `tests/view.test.ts`), `cargo check`, flow audits, `audit:layout`, screenshots (Full, Full + Settings row, Quiet, Quiet + row, Quiet + Focus card, Quiet + Focus running, Hidden).
- Chiesa on Windows: two clicks on the app behind → Quiet → back after 5 s; a click outside a sheet doesn't reach the app behind; the Settings row closes when the mouse leaves it (overlay mode); Hidden → Show key bottom left.

## 2 Dec · 1.4.2 (reports 1 Dec 21.34–35: the On my mind box)
- Day page box titled Journal (file section stays "## On my mind", nothing in existing days changes); closeDayDraft `journal` (starts from the day file, `startJournal`), `day.close` `journal` (setSectionText, only when changed); CloseDayBook 2 Journal · 3 How it felt (MoodPicker + `.felt-in` one-line = line) · 4 Still open · 5 Tomorrow; CloseDaySide "Journal kept · how it felt as n = line".
- Checked: `npm run check` (198 tests; new: the Journal stays text), flow audit 32/32 (closing check rewritten for the Journal) and 27/28, `audit:layout` 0 problems, screenshots (Day page Journal, Close the day with the same text).

## 2 Dec · 1.4.1 (reports 30 Nov 10.57 – 1 Dec 09.44)
- `core/modules` DateItem `nudge`; Journal dates provider: reminder slots are nudges, virtual repeating occurrences removed (report 30 Nov 22.45); Calendar `daysBetween` and WeekWidget skip nudges; Home `Clock`: nudge dots, invisible 18 px hit strokes, hover hint under the time (moments grouped by time), `.reading` pointer-events none; `next.ts` "Start Focus"; `day.close` choice `done` (+ toast count), closeDayDraft CHOICES `Done` first, CloseDaySide "marked done", CloseDayBook sign as a tick button; `DateMark` check beside the diamond.
- Checked: `npm run check` (197 tests; new: Close the day done, Calendar leaves nudges out), flow audits 32/32 and 27/28 (the known one), `audit:layout` 0 problems, screenshots (clock dots + hover, Calendar month, Close the day ticked, Future).
- Open: reports 1 Dec 21.34 (On my mind box) and 21.35 (misalign) wait on Chiesa's answer.

## 30 Nov · 1.4.0 (repeating tasks; synergy gaps 1–5; month moods; mock on Figma page 4)
- `rules/repeat.ts` (the rule in `rhythm:` "1m:d25:a3:s2026-11-30": every / on (date · nth weekday · weekdays · any × n · year date) / ahead / start / end; `occurrences`, `nextDates`, `headsUps`, `taskId` = rid + key); Routines.md `## Repeating`; `routine.add` kind repeat (+ `thisMonth`), `writeRepeats` (dedupes by id), pause/resume and setRhythm know repeats; `month.start` `repeats`; `lists.repeating`, `lists.coming`; `parts/RepeatBuilder`, `parts/DayPick`; RoutinesFull section + builder + Also this month; RoutineLine repeat label / next / builder in Edit; MonthStartBook step 3b + "Your weeks" in step 1; TodayStrip "Coming".
- `rituals.ts` (`dueRituals`, `ritualsToday`): Timeline (dayStory `rituals`), Calendar (dates provider, also repeating times of months not started); search: targets, focus, week reviews, reminders and repeating; CloseWeekBook "already planned"; CloseDayBook "Then close Week n"; monthStory `mood` + `moodCounts`, MonthStory diamonds, MonthFull mood counts.
- Fixed while checking: `isRepeat("4w")` (a habit's 4× a week) must not read as a rule.
- Checked: `npm run check` (195 tests; new `repeat.test.ts`), flow audits, `audit:layout`, click-throughs and screenshots (Routines builder ×2, Routines list, Day Coming, Timeline rituals, Month moods, Start December 3b, Close the week planned, Sunday Close the day, Calendar).

## 30 Nov · 1.3.1 (rule R-clear + sizes; options A–D on Figma page 4, D chosen)
- `kit/ActionButton.svelte` (32 px, icon 16, optional word and caret, quiet until hovered, `on`); JournalRow bar rebuilt with it (two rows, separators, rank glyph); Row rank diamond 16 px whole-pixel, number centred; ~40 button rules to 32 px, `--button-height-small` 32 px; icon sizes normalised to 12/16/20 (28 on big diamonds); DayFull week arrows as icons; hidden 32 px areas (::after) on the line tag, OpenLine tag, Routines › and Shuffle; RoutinesFull habit grid in two halves; Peek `[data-skin='journal']` on journal paper; Calendar MonthTable `rowHeight 0` = six weeks share the height (MonthView).
- Checked: `npm run check` (179 tests; new design test: Journal clickables ≥ 32 px and icon sizes), flow audits 32/32 (the line-bar check rewritten for R-clear) and 27/28, `audit:layout` 0 problems, ink-centre measurement of the ranks (≤ 0.4 px), before/after of the six pages on Figma page 4.

## 30 Nov · 1.3.0 (Close the week; Batch B, decisions 30 Nov: Sun 18:00 → Wed, toward/away typed or picked, option A)
- places: kind `week` (`week:2026-W48` → `Journal/Weeks/2026-W48.md`, sections Toward · Away · Targets · Next week, no ids); `rules/week.ts` (ISO `weekId`, `mondayOf`, `mondayOfWeek`, `weekDays`, `closableWeek`, `daysAhead`, `weekRange`); `parts/weekLook.ts` (`weekLook`, `weekReview`); command `week.close` (targets reached, open lines moved/dropped, missed habits replaced/skipped, week-ahead lines into days or the month list via `monthTarget`, the review file; one Undo). `CloseWeekBook` + `CloseWeekSide` (+ `weekSide.svelte.ts`), the panel version redirects; ritual `weekClose`; MonthKey shows Close Week n beside Start December; MonthStory week labels "· closed" + Open the review; evening kind `week` and the dock key. Icon `calendar-check`.
- Checked: `npm run check` (178 tests, new `week-close.test.ts` incl. one Undo), flow audits 32/32 and 27/28 (the known one), a click-through (read Sun, Toward from it, Away typed, Skip and another day for habits, steps on Tue and This week → Close → the files and Open the review), screenshots.

## 30 Nov · 1.2.9 (synergy pass across the Journal pages)
- Panels rewritten: `MonthPanel`, `FuturePanel` (shares `parts/FutureMonth.svelte` with `FutureFull`), `SomedayPanel`, `RoutinesPanel`; `TodayStrip` (`bare`, `empty`) in `DayPanel`, `RoutinesPanel` and `RoutinesWidget`; `RoutineTicks` removed. `dayStory` takes `reminders` (TimelineKind `reminder`), `openReminderTimes` in lists, used by TimelineFull, TimelinePanel, TimelineWidget and DayFull's schedule. MovePicker on a day: This month + three months ahead. SomedayWidget Plan it… button.
- Checked: `npm run check` (172 tests), flow audits 32/32 and 27/28 (the known one), screenshots of the six panels, the Timeline with a reminder, the Move to… picker.

## 29 Nov · 1.2.8 (Routines: reminders + habits; mock on Figma page 4, the method's suggestions applied)
- rules: `splitRhythm` / `joinRhythm` / `slotId` / `missedDays`; places `REMINDERS` (template); lists `reminders`, `tickLine`, `tickState`, `tickedIn` = done only; commands `routine.add` (kind, times), `routine.tick` (planned replacement in place), `routine.replace`, `routine.setTimes`, pause keeps a reminder a reminder. Dates: today's untimed-ticked reminder times as items (remind 1 min) for the next-up chip and notifications. `RoutinesFull` rewritten, `RoutineLine`, `TimesPicker`, `TodayStrip` on the Day page; Start the month Keep · Change… · Rest.
- Checked: `npm run check` (171 tests, two new), flow audits 32/32 and 27/28 (the known one), a click-through (add a reminder with three times, the habit limit question, tick a reminder time from the Day strip), screenshots.

## 29 Nov · 1.2.7 (Someday; mock on Figma page 4 approved: 3 months, Let go kept a year)
- `entry.add` into Someday sets `from` (today); `moveLine` into Someday sets `from` (the day it came from) and drops it on the way out; commands `someday.letGo` / `someday.bringBack`; `lists.someday` gains `letGo`, `picks`; `staleIdeas`; `month.start` takes `someday` (keep · plan · letgo). `SomedayFull` rewritten; OpenLine `bare`; JournalRow: "since / waiting n months", Plan it… button, no When/Kind on Someday, Let go.
- Checked: `npm run check` (169 tests, two new Someday tests), flow audits 32/32 and 27/28 (the known one), a click-through (add an idea, Let go, Bring back), screenshots.

## 29 Nov · 1.2.6 (Future by quarter, Focus + Targets, Start the month; mocks on Figma page 4 approved)
- places: `TARGETS`, month template `focus:` + `## Targets`; commands `month.target`, `month.focus`; `month.start` takes `targets`, `focus`, `newTargets`, carry to a later month, Future → target, and runs early (moves land as of the 1st). `FutureFull` rewritten (quarters); `parts/ThisMonth.svelte`, `parts/MonthKey.svelte`; `MonthStartBook.svelte` + `MonthStartSide.svelte` (+ `monthSide.svelte.ts`), the panel redirects; `ctx.intentionFor` prefers the month's focus.
- Checked: `npm run check` (167 tests, two new Start-the-month tests incl. one Undo), flow audits 32/32 and 27/28 (the known one), a click-through (a target ahead on Future → focus and target on Month → Start December with Later…, Target and a new target → the November and December files), screenshots of Future, Month and the Start book.

## 29 Nov · 1.2.5 (Month as a record, Timeline in time order; mock "time order" approved)
- `core/format/onMonth.ts` (picks as `[[date#^id]]` lines under `## On the month`, never entries); commands `month.pick`, `month.intention`; `entry.add` takes `onMonth`. `parts/monthStory.ts` + `MonthStory.svelte` (days 1 → last, weeks Mon–Sun, routine counts via `isDue`); `MonthFull.svelte` rebuilt; JournalRow "To the month" + "On the month" marker; CloseDayBook "To the month" on Done / Happened / Noted. `dayStory()` sorts in time order; DayStory: log → now → Still to come, scrolls to now; TimelineFull "Now".
- Checked: `npm run check` (165 tests, new `month-story.test.ts`), flow audits 32/32 and 27/28 (the known browser-only version check), a click-through (To the month on the Day page → shows on Month; writing on the Month page lands in the day file and the month file's links), screenshots of Month, Timeline, Day bar and Close the day.

## 28 Nov · 1.2.2 (Timeline full page, option A to try)
- `book/TimelineFull.svelte` (page `timeline` now has `full`); `parts/CloseKey.svelte` shared by Day and Timeline; `dayStory()` adds `anytime` and children on timed items; TimelineList `detail` (end, length, children); DayStory `anytime` + `detail`; JournalPeek "and n open tasks without a time"; Compass: with 6 pages the first is the clock's (`Clock onopen`), the others the diamonds; ribbons 92 px from 520 px.
- Checked: `npm run check` (160), the 60 flow checks (test scripts open Day by its ribbon now), `audit:layout` 0 problems, screenshots of the Timeline full page and panel.

## 28 Nov · 1.2.1 (the Timeline, option C)
- timeline.ts `dayStory()` → `{ coming, groups, now }`; DayStory.svelte; TimelinePanel and the peek's other-day view use it. TimelineList: signs in their own centred slot; Me chips hidden.
- Checked: `npm run check` (160 tests, `day-story.test.ts` from the 28 Nov evening), screenshot of the Timeline panel (dark).

## 28 Nov · 1.2.0 (R7: see it, do it)
- time.ts `journalDate(now, clock, closed?)`: before the day start, yesterday only while it's open; `dayPhase(…, date)` calls an early new day "open". boot `openToday` passes the closed check.
- entry.ts: tasks read a time/range after `[ ]` and `*n`; `rank` read/written as `*2`. draft.ts: a time keeps the mark; a leading range sets `endTime`.
- Commands: `entry.setWhen` (time, end, remind; remind 0 = off, none = usual), `top3.rank` (rerank 1…k), `entry.setMark` keeps a task's time; `day.close` takes `ranks` (tomorrow's priority order).
- day.ts `rerank`, `top3()` sorted by rank; newDayText without `## Top 3`.
- WhenPicker: Starts/Ends tabs, durations, Remind me (Usual for events). JournalRow: When and Kind words, Priority menu 1–5, labelled diamonds on their own row; ActionDiamond `label`. MovePicker: "Still worth it?" from the 3rd move.
- Close the day: closeDayDraft rewritten (done/happened/noted, tomorrowLines, ranks), CloseDayBook new, CloseDaySide ("When you close", via `closeSide` and the new Ritual `side`), CloseDay panel opens the book. DayFull: the Close diamond. Book: a page with an open picker sits above the other.
- Timed open tasks: Schedule, calendar spine, Home "next", clock ring, reminders (tasks only when asked).
- Checked: `npm run check` (157 tests), `check:all`; screenshots (dark): Close the day, Day page evening, line bar + Priority menu, When on a line and on the add line, Home.
- Audit 28 Nov (whole project, every report since 19 Nov): 60 end-to-end checks in the browser preview (32 for 1.2.0, 28 for 19–27 Nov), all pass; your 61 journal files read and write back byte for byte; every screen in light and dark without errors; layout check clean. Fixed on the way: the Day page diamond is quiet by day (purple from 9 PM, as designed), Move to listed today twice on yesterday's page, a 3× moved line lost its name in Close the day, "1 line goes". Browser preview only: `window.__files` for the checks.
- Chiesa tests: close today with a few still-open lines and a line added for tomorrow; after closing (past midnight) the app is on the new day; add "7-9 Japanese class" and change its time from When; set priorities 1–3 and tick one on Home.

## 28 Nov · 1.1.6 (hotfix, R7)
- reportList: each report gets `nth` (which report with the same `## …` head); `setDone`, `setText`, `takeReport` and the panel's `{#each}` key use it (two 27 Nov 02.14 reports crashed Done with `each_key_duplicate`).
- draft.ts: a leading range (`7-9`, `07.00–09.00`, `7.30 - 9`, `7-9pm`) → event with `time` and `endTime`; an end before the start stays text.
- day.close: a multi-line On my mind → the = line plus nested = lines; `formatEntry` folds any newline in a line's text into a space (one line stays one line).
- Clock: four-digit times (10.00–12.59) one step smaller, so the seconds stay inside the frame.
- Checked: `npm run check` (149 tests); screenshots: Reports Done tab with two reports in one minute (browser sample), the Day page clock at 00.07.59 on 2560×1440.
- Chiesa tests: install 1.1.6 (it includes 1.1.5) · Reports › Done opens · type "7-9 Japanese class" · close a day with two lines on your mind.

## 27 Nov · 1.1.5 (seven reports while filling in October)
- Row: done text muted, not struck (cancelled stays struck); `moved n×` red only while open. Events: `(x)` = done, parsed and written in `format/entry.ts`, `entry.done` takes events, Row draws a circle that ticks.
- OpenLine: `otherDay` (a day page that isn't today) passes `ignoreDate`, so day words stay text; chips get their own row (`order` + a full-width break).
- boot: the report toast's Open → `pageCtx.open('tools', 'reports')`.
- overlay.rs: the mouse loop clears its own "ignore the mouse" when overlay is off (a race with `set_overlay(false)` left the window unclickable after Delete all data).
- Checked: `npm run check` (145 tests), `cargo check`, screenshots (done / cancelled / ticked event light + dark; the add line on today and on a past day; Welcome at 02.12).

## 26 Nov · 1.1.4 hotfix: moving (three reports while filling in October)
- `MovePicker`: days, "Next day" and typed dates count from the line's own day (`start = from` on a day page); "Today" offered on any other day.
- `shortDate(iso, today?)` adds the year when it differs (Row's "→" label, MovePicker).
- `move.ts`: `unmoveLine` (copy removed while still open, the original reopens; refuses with a reason if the copy changed), commands `entry.unmove` (Bring back) and `entry.redate` (back, then move, one Undo). `JournalRow`: Bring back · Change date… for moved/scheduled lines; Done only for open or done tasks.
- Checked: `npm run check` (144 tests, 2 new), click-through on a past day: Move to (Next day = the day after), Bring back, screenshots.

## 26 Nov · 1.1.3 hotfix (three reports right after installing 1.1.2)
- Any monitor: `App.svelte` grows the stage to the window's shape (`stage.w = max(1920, w / fit)`), sets `--stage-shift`; `--zone-centre-left` and the Book's right column add it. Right-pinned parts already use `right:`.
- Future full page: `quarter` offset with BookHead ‹ › Now; started months show their month plan (`monthTop3` + `monthAlso`, rows on `month:YYYY-MM`); pills cover the five shown months; `entry.add` already routes a started month to its plan.
- `kit/WhenPicker.svelte`: one picker for day + time (quick picks, month grid Mo–Su, a 15-minute time list opening on the coming time, No time, summary + Clear + Done); OpenLine's clock key and day diamond replaced by one When key, chips for the day and the time.
- Checked: `npm run check`, `audit:layout`, screenshots at 2560 × 1392 (Home, Book) and 1920 × 1080 (Future back a quarter + a line written to August; the time list light and dark).

## 26 Nov · The rest of 1.1.2 (built straight away, Chiesa's call)
- Priority: `top3.add` has no limit; the Top 3 is `top3Slots(doc).slice(0, 3)` (Today card, widgets); `Top3Full` removed; the button and menu say Priority.
- Intentions: an Intentions page was built, then taken out at Chiesa's word ("one input that only shows on Home"); now a Settings row like Reminder lines (`settings.intentions`). New day files no longer copy the day's intention, so edits show on Home at once (Close the day still writes one when you pick it).
- Reports: `report_files` / `report_write` / `report_shot` in `report.rs` (only REPORTS.md and done/*.md; a Rust test), `features/tools/reportList.ts` (parse, tick, edit, take, add, export; 2 tests), `ReportsPanel.svelte` (centre tool), opened from Help, Settings, Ctrl+K.
- Settings: a rail of sections (click scrolls, scrolling lights the current one) and a card per section, module sections included.
- Interaction pass: scripted walk (card row → sheet, pick a line, Esc lets go first, click outside closes); nothing new fights. Report 21 Nov stays open for what still does.
- Checked: `npm run check:all`, screenshots light + dark of the Reports panel (list, editing, done tab), Settings (top and middle), Intentions row.

## 26 Nov · Line rows (no Figma, Chiesa's call)
- Built: picked-line action bar (`parts/selected.svelte.ts`, `JournalRow`), `entry.shift` / `entry.place` / `entry.nest` (core `doc.ts`: `shiftEntry`, `placeEntry`, `nestEntry`), Top 3 as a `*` mark (`model.top`, `format/entry.ts`, `day.ts` `top3` / `dayLines` / `liftTop3`, `top3` commands, close-day picks), one log on Day page, Day sheet and peek.
- Checked: `npm run check` (141 tests, 2 new), screenshots light + dark of a picked line, Alt+↓, a drag with a nested note, Top 3 in place, the Day sheet.
## 26 Nov · 1.1.2 batch from the first evening of use (12 reports, filling in old days)
- Flicker: the view transition faded the whole screen out and in at offset times; in the transparent overlay window that showed the game through (a grey flash, seen in the 17.37 video). Now the root swaps at once and only the moving frame cross-fades, both images over the same 160 ms with plus-lighter.
- `fadeAway` skips while a full page (`ui.book`) is open. `placement::fill` uses the monitor's work area (above the taskbar).
- Toast Undo: white text on navy in both themes.
- `entry.add`: notes and moods get `@hh.mm` only when written to today's page; `entry.done` stamps only on today. New command `entry.setMark` (task / event / note / mood), offered in the line's right-click menu.
- Right-click menu: Report this… first, then the line's items (with dividers: Done… Edit | Make it… | Cancel, Archive), then the general ones. `offerMenu` takes `'line'` dividers.
- BookHead always shows ‹ › (Today / This month only when away); Day's week row has ‹ › and "Week of 9 Nov".
- Row: text wraps (`--row-lines`, the Today card sets 1); done = sky diamond with a tick + strike-through; `ontag` makes the tag a button (TagPicker).
- OpenLine: one kind key + menu (Tab still cycles), a time picker (hours follow 12/24 h, then :00 :15 :30 :45) and a tag picker (`ui/tagList.ts`); the pickers write "15.00 …" and "#tag" into the line on save. Future offers task, event, note. Popover left-aligns when right-aligning would run off the left edge.
- Hint lines removed from the Today card, the Day page and Month.
- Not done here (need a design round): an Intentions page; the report manager; the Settings look.
- Checked: type check, 139 tests, cargo check, layout check, a click-through of the Book Day page in light and dark (add, tick, kind menu, time and tag pickers, right-click menu, week ‹, Month ‹ ›), the visual pass for the touched scenes. Not checkable here: the flicker fix and the taskbar fit (Windows only).

## 26 Nov · Main monitor and back, then 1.1.1 (Chiesa: "a toggle button to switch between monitors so inputting is more comfortable")
- Rust `placement.rs` owns which monitor the window fills (`fill` replaces `fill_side_monitor`; the monitor watch and scale changes use it). `toggle_monitor`, `monitor_count`; global **Ctrl+Alt+M**; tray ✓ "On the main monitor". Going to the main monitor shows the window and focuses it; it always starts on the side monitor.
- Front end: `state/placement.svelte.ts` (`ui.onMain`, `ui.monitors`, the `placement-changed` event). The strip gets a **Monitor** key after Hide (only with 2+ monitors; "Back" and pressed while on main); the command list gets "Move to the main monitor / Back to the side monitor" (right-click menu, Ctrl+K, Help); Settings → Shortcuts lists the key and says if it's taken. Icon `monitor-arrow-up`. The visual pass finds strip keys by title now and has a `monitor-main` scene.
- No Figma round: one more key in an existing row, same part and pattern as Overlay; checked on screenshots.
- Version 1.1.1 (package.json, tauri.conf.json, Cargo.toml), CHANGELOG dated.
- Checked: type check, 139 tests, cargo check, layout check, the visual pass (home, settings, help, context menu, monitor-main, overlay-hidden). Not checkable here: the real move between monitors (release check 12a).

## 22 Nov · Delete all data (Chiesa: "reset the whole data / delete the whole data")
- Settings → **Start over → Delete all data…** opens a box under the row (it scrolls into view, the cursor goes in the field). Typing **delete** unlocks the red button. Chosen with Chiesa: one safety zip first, and the settings reset too.
- Rust `safety::delete_all_data`: zips the whole journal folder to `before-delete-<date>-<time>.zip` in the backups folder, then removes only `Days`, `Months`, `Journal` and `.dashboard`. If the zip fails, nothing is deleted. Daily pruning and "last backup" now only count dated zips, so the before-delete zip is never pruned and never shown as the daily one. Rust test in safety.rs (a .rar and `.obsidian/` stay).
- Front end: `deleteEverything` in state/safety.svelte.ts clears this PC's settings (keeps `vaultPath` and `deviceName`) and reloads, so the Welcome screen shows.
- The red edge is an accepted exception to "red only means late" (05 §6, X5).
- Checked: type check, 139 tests, `cargo test --lib safety`, `cargo check`, a browser click-through in light and dark (box, typing, delete → Welcome), no page errors. Not checkable here: the real delete on Windows (see the release check).

## 22 Nov · Bug round 1, part 2: adding and acting on lines (reports 21 Nov)
- **+ on the Today card** opens the small **Day sheet** ("Today's log") with the add line at its foot and the cursor in it (`ADD_LINE` highlight, `home/addLine.ts`); the drawer under the card is gone. The sheet shows the last five lines while adding, and a new line flashes once. The Day sheet may grow to 420 px.
- **Lines act in every sheet size:** the small Day sheet uses `JournalRow` (was the plain Row). On hover two labelled buttons, **Done** and **Top 3**, sit before the diamonds (move, cancel, tag, edit).
- **Right-click a line:** Done · Make Top 3 · Move to… · Tag… · Edit · Cancel · Archive, with their keys, above the usual menu. Anything can offer items: `ui/contextItems.ts` (`offerMenu`, read by ContextMenu).
- Words: "Today's log", "Nothing logged yet". Icon added: `archive`.
- Checked: type check, 139 tests, layout check, a click-through (+ → type → Enter → hover → right-click → Make Top 3 → Top 3 full) in light and dark, no page errors.

## 22 Nov · Bug round 1 (1.1.1)
- **Settings, Search, Capture, Help and the Calendar/Focus expanded sheets didn't step back or hide** in overlay mode: their hosts are `display: contents` wrappers, which have no box, so the fade on them did nothing. The wrappers are marked `data-frame="own"` and App.svelte fades or hides their children.
- **Settings never closed** on a click outside or behind: its time fields always hold text, which counted as "writing". Now only the focused field with text (or `data-draft`) keeps a surface open.
- **The Focus card** is a pinned surface (`card:focus`): Esc closes it when on top; a press outside doesn't; the timer keeps running. `registerPinned` in ui.svelte.ts, test in surfaces.test.ts.
- **Hide, Overlay and Settings in the strip** no longer close what you have open (`data-neutral`).
- **Leaving the full page** no longer squashes a picture of the whole page into the sheet: level morphs crop and fade the content instead of stretching it (tokens.css).
- **The Timeline** drew note/mood/moved marks as typed characters ("–Phaser", "=Tired"); now `ui/Mark`. Future's empty state lost its dash. A test catches typed marks.
- **A tooltip stayed** over the stepped-back dashboard; stepping back or hiding clears it.
- **The add line's "Enter"** was a label that looked like a button: now a real **Add** button (Enter still works); the chips' × are icons.
