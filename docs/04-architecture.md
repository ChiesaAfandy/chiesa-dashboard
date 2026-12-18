# 04 · Architecture

_What the code is, today. The rules for adding to it are in `foundation.md`. The reasoning behind the original choices is in the archived `docs/archive/2026-11-18-old-docs/12-architecture.md` (16 Nov); where this page differs, this page is right._

## 1. Stack
| Part | Choice |
|---|---|
| Desktop shell | **Tauri 2** (Rust): window, overlay click-through, tray, global shortcut, capture window, notifications, autostart, file access, zip backups |
| UI | **Svelte 5** + **TypeScript** + **Vite** (no SvelteKit), plain CSS with tokens |
| Tests | **Vitest** (unit tests) + `svelte-check`; `npm run audit:layout`; `npm run visual` (Playwright screenshots of 26 screens) |
| Data | Markdown files (truth) + a JSONL action log + `settings.json` |
| Installer | NSIS, per-user, identifier `com.chiesa.dashboard`; the version is in five files that change together (compass §10.4; `npm run version` changes them together) |
| Repo | `app/` on GitHub `ChiesaAfandy/chiesa-dashboard` (code only) |

**Commands:** `npm run tauri dev` (the app, live reload) · `npm run dev` (UI only, in a browser; `?off=journal` starts with a module off) · `npm test` · `npm run check` · `npm run audit:layout` · `npm run visual [-- --theme dark] [-- --only a,b] [-- --css draft.css]` · `npm run tauri build` (installer).

## 2. Folders (`app/src`)
```
main.ts, App.svelte     start-up; the hosts (Home, Book, panels, tools, rituals, toasts)
boot.svelte.ts          start-up only: finds the journal folder, starts the services in order, shows the first screen (G6)
core/                   no UI: the rules and contracts. Modules enter only by its front doors (foundation B1.3): a file directly
                        in core/, or core/format, core/commands, core/rules (each an index.ts, G6)
  modules.ts            the module contract (ModuleDef with `contract`, PageContext, Page, Widget, NextUp…)
  roles.ts              the roles (foundation B3): the one list, `CONTRACT`, how many combine, the role board
  model.ts              Settings, DevicePrefs, shared types
  activity.ts           the action log read back as sentences + Markdown
  dates/                the dates front door (B2.7, G7): time.ts (the day clock, journalDate, addDays…), week.ts (the week starts
                        Monday: weekdayIndex, mondayOf), format.ts (writeDate: how a date is written), showtime (12/24 h), spine.ts
                        (the date spine, "what is on these dates?"). Nothing else works out today, a week or a date's words
  places.ts             every journal page as a "place" (a day, month:2026-11, future, someday, routines)
  search.ts (a hit may carry `open` and `rank`, 1.8.0), files.ts
  format/               the line-by-line Markdown reader/writer (never breaks a hand-edited file)
  commandList.ts        the one list of commands for the doors (quick menu, Ctrl+K palette, Help): type, matching, clashes, reference keys
  commands/             data commands (entry/move/tag…, with Undo) and the history writer
  rules/                pure rules: events (the event log's one shape, G7), usage (what is open on screen), layout (Home zones), surfaces, view (Full · Compact · Hidden), sheets
                        (is a module's sheet open: toggles), ranks, clockface, focus, reminders, theme
state/                  live app state (Svelte runes): ui (lanes, levels, surfaces), view (Full · Compact · Hidden), placement (monitor),
                        vault, settings, clock, focus, reminders, safety; and the services boot had (G6): modules (the loaded
                        modules, findPage, the roles board, the background jobs), journal (the storage, opening today, reloading
                        after a change or a restore), commands (the registry, run, every action into the event log), events (the event log's writer: batches, the
                        test-until mark, how an action was asked for), usage (the screen watcher)
ui/                     shared look: tokens.css (light + dark), controls.css (keycaps), Icon (Phosphor), Mark, Diamond, Tabs, TitleTag,
                        ListRow, Tooltips, Tag, Toast, Problem, ToolPanel, RitualPanel, CloseButton, LevelBar; stage.ts (zoom); theme.svelte.ts;
                        cardPress.ts (a Home card's press and toggle)
kit/                    shared parts with behaviour: Popover, CaptureBox, DateDiamonds
features/               core screens: home/ (Home, Clock, Peek, NextChip, Dock, SystemStrip…), book/ (the full page), shell/ (PanelHost, ToolHost,
                        ContextMenu, commands.svelte.ts = the command list; since G6 also context.svelte.ts = the PageContext, navigate.svelte.ts
                        = open/close/levels/peeks/linked days/the morph, settingsActions.ts = ctx.prefs, listeners.ts = the Tauri events), tools/ (Search/palette, Capture, Settings, Help), capture/
modules/                journal/, calendar/, focus/ (+ index.ts: the module list)
platform/               storage (Tauri files, or memory + sample data in the browser), overlay, native calls
src-tauri/src/          lib.rs, files.rs, overlay.rs (click-through; a tool window so videos behind keep playing), visibility.rs (Hidden),
                        placement.rs (main monitor and back), capture.rs, report.rs, notify.rs, safety.rs, startup.rs, tray.rs
src-tauri/capabilities/ main.json, capture.json, report.json: what each window may call, window functions and app commands (tests/capabilities.test.ts)
```

## 3. Modules
- **What a module is:** a folder under `modules/` with a `module.ts` that calls `setup(api)`. It says which roles contract it was written for (`contract: CONTRACT`), its colour and its Settings note, and registers pages, peeks, a Home card, rituals, a settings section, commands, its **actions** (`api.actions.add`, below), and the roles it fills (`api.roles.fill`: things on a date, what's next, search results, capture into, the day page…).
- **Actions** (G3, foundation B4, `core/commandList.ts`): every action someone can run from right-click, Ctrl+K or Help is an `ActionDef` a module adds in its setup (the core adds its own in `features/tools/tools.ts`, `coreActions`). `where` is `'anywhere'`, `'open'` (while any of the module's levels is open, read from `ctx.view`) or `{ on: kind }` for an item of a kind declared once in the core (`ITEM_KINDS`: `line` = a journal line `{ date, id }`, `outside-event` = a `DateItem` with `outside`). An item says what it is when it's right-clicked (`pointAt` in `ui/contextItems.ts`; the menu takes it once) and while it's selected (`selectItem`; Ctrl+K copies it when it opens). `features/shell/commands.svelte.ts` only joins the list (the core's, every loaded module's, and the Pages list); `itemActionsFor`, `shownActions` and `keyProblems` in `core/commandList.ts` are the pure parts the tests check. The Journal's line actions (`modules/journal/actions.ts`) read the row's facts from its module-local row store (`parts/rows.ts`) and open the row's pickers through `parts/rowAsk.svelte.ts`; the row's keys call the same functions (`parts/lineFacts.ts`).
- **What a module can reach:**
  - **Imports:** only `core/`, `ui/`, `kit/` and its own folder (checked by `tests/modules.test.ts`).
  - **Files:** the journal's files (`Days/`, `Journal/`) are core data that any module reaches through the core's data and commands (foundation B2.1); a module's own files stay in its own folder (Calendar: `Calendar/`). Today only the Journal reads and writes `Days/` and `Journal/`.
  - **Talking to other modules:** only through **roles** (`core/roles.ts`, foundation B3): `ctx.role('timer')` for one at a time (undefined when nobody fills it), `ctx.roles('days-closed')` for many at once (combined, empty when nobody fills it). A module never names another.
- **Switching off:** each module can be switched off in Settings (it takes effect after Restart). The app keeps working without it. Modules are meant to be added, removed or swapped like apps without breaking anything (foundation C1.4, decision 0004); they talk through roles (G2), and links come in G11.

| Module | Reads and writes today (the data is core, foundation B2.1) | Registers | Roles it fills |
|---|---|---|---|
| **Journal** | `Days/`, `Journal/` | pages Timeline · Day · Month · Future · Someday · Routines (panel, Book page, Book widget each); peeks for each; Today card (left); pill suggestions; dock reminder; rituals closeDay · catchUp · monthStart · weekClose; date items; search; capture routes; settings section; commands `day.*`, `top3.*`, `routine.*`, `month.*`, `week.close`, `someday.*`, `focus.*`; actions Close the day and a line's 16 (on `line`) | the day page, things on a date, what's next, search results (and opening its hits), capture into, today's tasks (with notes under them), days closed |
| **Calendar** | `Calendar/` (exports only) | pages Month · Week · Agenda · Activity (own panel frame, own full page); 4 peeks; This week card (right); outside calendars' settings; actions Outside calendars… · Refresh outside calendars · Show / Hide the Journal on the Calendar (`open`) · Write in today's log (on `outside-event`) | the calendar view, things on a date (outside), what's next (coming week, outside), search results (outside) |
| **Focus** | nothing (history = action log) | page Focus (own panel + full page); peeks Today · Week; Focus card (`dock: 'clock'`); settings section; action Focus / Hide the Focus card | the timer (show, toggle, open) |
| **Tools** (core, `features/tools`) | — | Capture and Search (`place: 'centre'`), Settings (left panel); the core's own actions (`coreActions`: Capture, Report, Hide, Monitor, Search, Undo, Reports, Restore, Help, Compact, Overlay, Settings) | — |

**Known exception (foundation G5):** the Focus *engine* (timer state, `ctx.focus`, `settings.focus`) still lives in the core, and the Journal reads `ctx.focus` for its pill suggestion. It works; moving it into the module is parked.

## 4. The PageContext (`ctx`): what modules and pages get
Put together in `features/shell/context.svelte.ts` (G6) from the services in `state/` and the shell's pieces (`navigate`, `settingsActions`); the background jobs get it handed over at start (`state/modules`'s `useContext`), since a service never imports the shell.

| Group | Members |
|---|---|
| Data | `today`, `now`, `clock` (day clock), `day(date)`, `ensureDay`, `page(place)`, `ensurePage`, `between(from, to, { outside? })` (date spine; outside calendars only when asked), `loggedDays`, `intentionFor` |
| Change | `run(command, params)` (undoable, logged), `log(action, note)`, `actions(month)` |
| Screen verbs | `peek(module, page?)`, `open(module, page, date?)`, `openDay(date)` (1.6.1), `openFull(page, date?, ritual?, module?)`, `ritual(id, …)`, `close(module?)`, `level.go/can(n, module)`, `linked.pick(date)` |
| Asking | `openSettings?(section)` (Settings at one section; optional, contract 2), `role(name)` (one at a time), `roles(name)` (many at once, combined), `fillers(name)` (who fills it, labelled), `has(module, page)`, `sideOf(module)` |
| Shared parts | `MainClock`, `focus` (see the exception above), `search`, `openHit`, `routeCapture`, `notify`, `snoozedUntil`, `prefs` (settings + device prefs), `toggleOverlay` |
| View state | `view` (read: lanes, esc, adding, ritual, book…). Modules read it and never write it (the type is read-only; foundation B6.8) |

## 5. Data
**The journal folder** (`D:\Dashboard\Journal`, picked on first launch; opens as an Obsidian vault):
```
Days/2026/2026-11-17.md          one file per journal day (also future days with plans)
Journal/Months/2026-11.md        the month: ## Targets, ## On the month (block links to day lines), the month's list; focus: and started: in front matter
Journal/Weeks/2026-W48.md        a week review (Close the week): ## Toward · ## Away · ## Targets · ## Next week
Journal/Future.md                one "## 2026-12" section per month, things with no exact day
Journal/Someday.md               ## Ideas (from:[[date]]; let go: struck out with archived:)
Journal/Routines.md              ## Reminders · ## Routines (habits) · ## Repeating · ## Paused · ## Archived (rhythm:…, a reminder's times after @)
Journal/Archive/2026-11.md       archived lines with from: and archived:
Calendar/Activity/2026-11.md     Activity exports (written only when you press Export)
.dashboard/settings.json         tags, day clock, intentions, reminders, focus, modules (shared)
.dashboard/events/2026-12.<device>.jsonl    the event log (1.19.0): every open and every action, one JSON line each:
                                            at, session (own · test · dev), event, action, module, page, tab, where, how,
                                            result, ref (a line's page and ID), detail (short app-written values). Never a
                                            line's words. Read by Activity and tools/pc/usage-report.cjs
.dashboard/test-until                       optional: "2026-12-19T15:30": until then every event is marked test (Claude writes it)
.dashboard/history/, .dashboard/usage/      the action log and the view log before 1.19.0: no longer written, still read
```
- **Outside calendars** (1.7.0) live only on this PC, never in the journal folder: the links in **Windows Credential Manager** (service "Chiesa Dashboard calendars", one entry per calendar id), the list and the last good copies in the app's data folder (`calendars/calendars.json`, `calendars/<id>.ics`, `calendars/<id>.at`). `src-tauri/src/calendars.rs`: `calendars_list` · `calendars_save` · `calendar_set_link` · `calendar_has_link` · `calendar_forget` · `calendar_cached` · `calendar_fetch` (GET only, 25 s timeout, 15 MB cap, must contain BEGIN:VCALENDAR). Read with `ical.js` (`modules/calendar/outside/ics.ts`; Windows zone names mapped in `zones.ts`).
- **Per-device things** live in the app's own data folder, not the journal: overlay, always on top, reduce motion, backup folder, card sides, the running Focus timer.
- **Backups:** `D:\Dashboard\Backups\YYYY-MM-DD.zip`, kept in rotation by `safety.rs` `to_prune` (1.11.0): the newest 7, plus the newest of each of the 4 newest weeks and 12 newest months that have a zip. Only `YYYY-MM-DD.zip` names are ever pruned. The daily backup keeps today's zip once made; Back up now (`backup_vault(name, fresh: true)`, 1.12.1) makes it again. Auto-update (1.14.0, `updates.rs`, `tauri-plugin-updater`): `update_check` (check + download; endpoint and public key in `tauri.conf.json` → `plugins.updater`), `update_install` (NSIS passive); releases are signed in `release.yml` and published to the public `chiesa-dashboard-updates` repo with `latest.json`. Restore (1.13.0, `restore.rs`): `list_backups`, `compare_backup(name)`, `restore_backup(name, day?, safety)` → the copy's name and the touched files, `undo_restore(safety, touched, copy)`; it takes `files.rs`' `FILES` lock for writing, so the page's saves and appends wait during a restore; `before-restore-*.zip`: beyond the newest 10, those over a day old are removed, never the new copy or the source (`prune_copies`, 1.13.1); `list_backups` returns each zip's name and written time.
- **Safe saves** (`files.rs`, 1.11.0, audit M1): `read_text` returns the text and its version (modified time in µs); `write_text` takes the version it read (`null` = no file) and refuses with `changed-on-disk` if the file differs now, else temp file → `sync_all` → rename and returns the new version. `storage.tauri.ts` remembers each path's version; `editDoc` and `updateSettings` read again and redo the change when refused (`ChangedOnDisk`).

**A day file:**
```markdown
---
date: 2026-11-17
intention: Be actionable with my tasks, so that I don't waste my life.
mood: okay
closed: 2026-11-17T21.15
---
## Log
- [ ] *1 Prepare MoE interactive meeting #fx ^a1b2c3
- (o) 19.00 Kelas bahasa Jepang #me remind:15m ^e19abc
- [ ] Finish Glow Up Boutique phase 2 #fx ^t4glow
  - ◷ 25 min focus 18.20–18.45 · outline done
- [>] Request reimbursement #me → [[2026-11-18]] ^t5c0ra
- Phaser fits the dress-up game #fx @14.05 ^n4kq0z
- [x] Pay the venue deposit #wo @16.10 ^p81mzq
- = Tired after the meeting, but okay @17.40 ^d0m3w1

## Routines
- [x] Water the plants ^r-water

## On my mind
Free text, kept exactly (shown as "Journal" on the Day page and in Close the day).
```
- **One line = one entry:** `- <mark> [time] text [#tag] [extras] [^id]`. The marks are in 01.
- **Extras:**
  - `@16.10`: when it was written or done.
  - `remind:15m`: the line's own reminder time.
  - `moved:3`: on a moved copy.
  - `→ [[date]]`: where a moved line went.
  - `from:` / `archived:`: on archived lines.
- **IDs:** every line gets `^` + 6 characters (routines get readable ones, like `^r-water`). A moved line and its original keep the same ID.
- **The reader/writer:**
  - **Line by line:** every line is kept exactly as written. Only a changed line is rewritten; unknown lines and keys are never touched. Reading a file and writing it straight back gives the identical file (tested).
  - **Safe writes:** a temp file, then swapped in.
  - **Copied IDs** are repaired.
- **What lives where:**
  - **Priorities** are marks in place (`- [ ] *2 …`, 1.1.2); old files may still have a `## Top 3` section, which is read first and kept.
  - **Dated plans** live in that date's day file. Month, Future and the Calendar read them from there, so there are no copies.
  - **Routine ticks** go into the day file under `## Routines`, one per reminder time (nothing is written for a skipped routine); a missed habit day says where it went (`- [>] Workout → [[2026-11-30]]`).
  - **Repeating tasks** are written as real tasks into their days when the month is started; before that the Calendar shows them ahead.
- **Tags:** in `settings.json` (`{key, name, short, color}`). The key never changes, so renaming never rewrites files.

**The action log** (`core/activity.ts`):
- **What's in a line:** each change writes `{at, by, command, params, log: {kind, item, detail, where, tag, matters}}`. The command describes itself when it runs, so the sentence stays right even after the line is later edited or archived.
- **Small changes:** edits, unticks and tags have `matters: false`.
- **Lines from before 17 Nov** have no `log` and read as the command's title.
- **Who reads it:** the Calendar's Activity page and Focus's history.

## 6. Commands, Undo, the log
- **Every change is a command:**
  - **Core:** `entry.add/done/cancel/edit/move/archive/setTag`, `tag.remove`.
  - **Core:** also `entry.nest/place/redate/setMark/setWhen/shift/unmove`.
  - **Journal:** `day.close/catchUp/setMood/setMind`, `top3.add/rank/replace/remove`, `routine.add/tick/pause/replace/setRhythm/setTimes`, `month.start/focus/pick/target`, `week.close`, `someday.letGo/bringBack`, `focus.log/edit/card`.
- **What a command does:** it changes the file(s), returns what's needed for Undo, and describes itself for the action log.
- **Undo** is a file snapshot. It refuses if the file changed since ("It was changed again since, so nothing was undone.").
- **The log (G7):** after a command runs, `state/commands.svelte.ts` writes one `ran` event: the command's name, how it was asked for (the last key or press, or the door: right-click, Ctrl+K) and where (`whereNow`), read when it started; the line as `ref` (from its params, or `LogNote.ref` for a new line); the kind, place, tag and short note from the command's `log`. An error writes `error`; its Undo writes `undone`. Actions from the action list write `ran` too. Activity (`core/activity.ts` `readActions`) finds each line's words in the journal by `ref`.
- **Before every write:** the app checks the file is still what it read. If Obsidian changed it, it re-reads and re-applies by line ID.

## 7. Screen state (`state/ui.svelte.ts`)
- **Lanes:** `lanes.left` and `lanes.right`, each `{quick: "module:page" | null, panel: {module, page, date?} | null}`, plus `recent` (the side opened last).
  - `core/rules/sheets.ts` `sheetOpen(lanes, module, page?)` answers "is this module's sheet open" (cards, the clock and the pill use it to toggle).
  - Setting `ui.quick` or `ui.panel` fills the side of that module: a sheet goes to its card's side; a panel goes to its card's side, or the left if it has no card.
- **Also kept:** `tool` (a centre tool), `book` (the full page, with `back`, the lanes to restore on Esc), `ritual`, `adding`, `welcome`, `menuOpen`, `shelf`, `day` + `linked` (the linked day), `lastPeek` (per module).
- **`back()`** is the Esc order. `escTarget()` tells the Close buttons which one shows `Esc`.
- **Layout numbers:** `core/rules/layout.ts` sets the CSS variables `--zone-…` at start.
- **DOM marks:** `data-surface`, `data-module`, `data-side`, `data-neutral` (handles its own clicks), `data-frame="own"` (a `display: contents` wrapper).
- **Adding a surface** (foundation B6.2): pick its kind, add it to `openSurfaces` and `closeSurface` (`core/rules/surfaces.ts`), mark its root, add a test.

## 8. The window (Rust)
- **Placement:** borderless, transparent, always on top (a setting), filling the right monitor; a watcher refills it when the monitor or its scaling changes. The UI is a 1920 × 1080 stage zoomed to fit.
- **Overlay:** a mouse loop switches click-through on and off depending on whether the cursor is over something clickable: every `[data-hit]` box (a card, a sheet, a page) and every control on its own (`platform/overlay.ts`); diamonds count only their shape. It never takes the keyboard unless a text field is clicked.
- **Views** (`core/rules/view.ts`, `state/view.svelte.ts`, foundation B5.8): Full · Compact · Hidden. Hidden is `visibility.rs` (the Hide key, a tray left-click, Ctrl+Alt+H, or closing the window; in overlay mode only a Show key stays, as a window it minimises). Ctrl+Alt+C switches Compact and Full from any app.
- **Videos behind keep playing** (`overlay.rs` `not_a_cover`, 1.5.2): in overlay mode the window is a tool window (WS_EX_TOOLWINDOW), which Chromium's occlusion check skips; a window subclass puts the bit back each time tao rewrites the style.
- **Tray:** left-click hides or shows; menu: Show dashboard · ✓ Overlay mode · ✓ Hidden · ✓ On the main monitor · Capture · Settings… · Quit. Only one copy can run (starting it again shows it).
- **Places** (`places.rs`, 1.10.0, audit H3 + M5): Rust keeps where the journal, Backups and Reports are (`places.json` in the app's config folder; Backups and Reports default to next to the journal). The page never sends a path to read, write, zip, delete or open: file commands take paths inside the journal folder (`inside`), backups and reports use their place, `open_place` opens a place by name. A folder changes only through `place_pick` (the folder picker, run in Rust); `places_adopt` took over the old page-kept folders once.
- **Professional shell:** permissions per window (`capabilities/`; since 1.10.0 every app command too: `build.rs` names them all, so a window can call only those its capability grants), no browser behaviour in the installed app (`tauri-plugin-prevent-default`), a strict CSP and `freezePrototype`, a log file (`tauri-plugin-log`).
- **Placement** (`placement.rs`): the window fills the side monitor's work area; Ctrl+Alt+M, the Monitor key and the tray move it to the main monitor and back.
- **Capture window:** Ctrl+Alt+. (global), a small box on the active monitor.
- **Report window:** Ctrl+Alt+/ (global), `src-tauri/src/report.rs` + `features/capture/ReportWindow.svelte`. Screenshot with `xcap`; commands `report_here` / `report_save` / `report_recent_recording` / `report_discard`; the main window answers `report-hello` with what is on screen (`onScreen()` in `features/shell/listeners.ts`).
- **Outside calendars** (`calendars.rs`, 1.7.0): the fetch runs here, so the window's CSP stays strict (`connect-src` is unchanged) and no CORS applies; `reqwest` with rustls; `keyring` (windows-native) for the links.
- **Also:** Windows notifications, the autostart Run entry, zip backups in rotation, safe saves (`files.rs`), and the "Not saved" retry. CI runs `cargo clippy -- -D warnings` on Windows: a warning fails the pull request.

## 9. Tests and checks
The check tiers and times are in `00-compass.md` §8: `npm run check` (types and unit tests) for every change, `npm run check:all` (+ layout check + `cargo check`) when layout or Rust changed, `npm run visual` for anything visible, `08-release-check.md` on Windows.

The tests cover format round trips, every command + undo, moves, rituals, routines, the date spine, capture routing, search, Focus, the action log, the clock face, surfaces, ranks, the module rules, window permissions, themes, time format, the command list, and design rules (no raw colours, no text under 12 px, no glyph icons, no hand-made tabs, no instruction lines).

## 10. Shipping (how code reaches the PC)
The rules are in `00-compass.md` §10; the steps are in `app/CLAUDE.md`: a branch and a pull request, CI on Linux and Windows (`.github/workflows/ci.yml`), Chiesa merges, and the Release workflow (`.github/workflows/release.yml`) publishes the installer on GitHub Releases. The pre-push hook `tools/hooks/pre-push` refuses pushes to `main`. The click-through checks are `app/tools/flows/` (`npm run flows`). After installing a new build, restart the app (Settings → Modules → Restart now).
