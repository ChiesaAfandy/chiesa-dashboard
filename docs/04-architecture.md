# 04 · Architecture (how it's built, 18 Nov 2026)

_What the code is, today. The rules for adding to it are in 05. The reasoning behind the original choices is in the archived `12-architecture.md` (16 Nov); where this page differs, this page is right._

## 1. Stack
| Part | Choice |
|---|---|
| Desktop shell | **Tauri 2** (Rust): window, overlay click-through, tray, global shortcut, capture window, notifications, autostart, file access, zip backups |
| UI | **Svelte 5** + **TypeScript** + **Vite** (no SvelteKit), plain CSS with tokens |
| Tests | **Vitest** (99 tests) + `svelte-check`; Playwright scripts for screen checks; `npm run audit:layout` |
| Data | Markdown files (truth) + a JSONL action log + `settings.json` |
| Installer | NSIS, per-user, version 1.0.0, identifier `com.chiesa.dashboard` |
| Repo | `app/` on GitHub `ChiesaAfandy/chiesa-dashboard` (code only) |

**Commands:** `npm run tauri dev` (the app, live reload) · `npm run dev` (UI only, in a browser; `?off=journal` starts with a module off) · `npm test` · `npm run check` · `npm run audit:layout` · `npm run tauri build` (installer).

## 2. Folders (`app/src`)
```
main.ts, App.svelte     start-up; the hosts (Home, Book, panels, tools, rituals, toasts)
boot.svelte.ts          loads the modules and builds the PageContext (what modules get)
core/                   no UI: the rules and contracts
  modules.ts            the module contract (ModuleDef, PageContext, Page, Widget, NextUp…)
  connections.ts        the connections board (offers between modules)
  model.ts              Settings, DevicePrefs, shared types
  activity.ts           the action log read back as sentences + Markdown
  dates.ts              the date spine ("what is on these dates?")
  places.ts             every journal page as a "place" (a day, month:2026-11, future, someday, routines)
  search.ts, files.ts
  format/               the line-by-line Markdown reader/writer (never breaks a hand-edited file)
  commands/             command registry, entry/move/tag commands, the history writer
  rules/                pure rules: time (day clock), layout (Home zones), clockface, focus, reminders…
state/                  live app state (Svelte runes): ui (lanes, levels), vault, settings, clock, focus, reminders, safety
ui/                     shared look: tokens.css, fonts, CloseButton, LevelBar, Tag, Diamond, Toast, ToolPanel, RitualPanel…
kit/                    shared parts with behaviour: Popover, CaptureBox, DateDiamonds
features/               core screens: home/ (Home, Clock, Peek, NextChip, Dock…), book/ (the full page), shell/ (PanelHost, ToolHost…), tools/ (Search, Capture, Settings), capture/
modules/                journal/, calendar/, focus/ (+ index.ts: the module list)
platform/               storage (Tauri files, or memory + sample data in the browser), overlay, native calls
src-tauri/src/          lib.rs, files.rs, overlay.rs, capture.rs, notify.rs, safety.rs, startup.rs, tray.rs
```

## 3. Modules
- **What a module is:** a folder under `modules/` with a `module.ts` that calls `setup(api)`. It registers pages, peeks, a Home card, suggestions for the pill, date items, search, capture routes, rituals, a settings section, offers and commands.
- **What a module can reach:**
  - **Imports:** only `core/`, `ui/`, `kit/` and its own folder (checked by `tests/modules.test.ts`).
  - **Files:** only its own folders (Journal: `Days/` and `Journal/`; Calendar: `Calendar/`).
  - **Talking to other modules:** only through the **connections board** (`ctx.ask('offer')`), which returns `undefined` when the other module is off.
- **Switching off:** each module can be switched off in Settings (it takes effect after Restart). The app keeps working without it. The purpose of modules, though, is that **new modules can be added on top and talk correctly**, not switching them off.

| Module | Owns | Registers | Offers |
|---|---|---|---|
| **Journal** | `Days/`, `Journal/` | pages Timeline · Day · Month · Future · Someday · Routines (panel, Book page, Book widget each); peeks for each; Today card (left); pill suggestions; dock reminder; rituals closeDay · catchUp · monthStart; date items; search; capture routes; settings section; commands `day.*`, `top3.*`, `routine.*`, `month.start`, `focus.log/edit` | `tasks`, `noteUnder`, `editNote`, `closedDays` |
| **Calendar** | `Calendar/` (exports only) | pages Month · Week · Agenda · Activity (own panel frame, own full page); 4 peeks; This week card (right); pill suggestion (coming week) | — |
| **Focus** | nothing (history = action log) | page Focus (own panel + full page); peeks Today · Week; Focus card (`dock: 'clock'`); settings section | `focusCard` (show, toggle, open) |
| **Tools** (core, `features/tools`) | — | Capture and Search (`place: 'centre'`), Settings (left panel) | — |

**Known exception:** the Focus *engine* (timer state, `ctx.focus`, `settings.focus`) still lives in the core, and the Journal reads `ctx.focus` for its pill suggestion. It works; moving it into the module is parked (05 §6).

## 4. The PageContext (`ctx`): what modules and pages get
| Group | Members |
|---|---|
| Data | `today`, `now`, `clock` (day clock), `day(date)`, `ensureDay`, `page(place)`, `ensurePage`, `between(from, to)` (date spine), `loggedDays`, `intentionFor` |
| Change | `run(command, params)` (undoable, logged), `log(action, note)`, `actions(month)` |
| Screen verbs | `peek(module, page?)`, `open(module, page, date?)`, `openFull(page, date?, ritual?, module?)`, `ritual(id, …)`, `close(module?)`, `level.go/can(n, module)`, `linked.pick(date)` |
| Asking | `ask(offer)`, `has(module, page)`, `sideOf(module)` |
| Shared parts | `MainClock`, `focus` (see the exception above), `search`, `openHit`, `routeCapture`, `notify`, `snoozedUntil`, `prefs` (settings + device prefs), `toggleOverlay` |
| View state | `view` (read: lanes, esc, adding, ritual, book…). **Modules shouldn't write it** (05 §6 lists where they still do) |

## 5. Data
**The journal folder** (`D:\Dashboard data`, picked on first launch; opens as an Obsidian vault):
```
Days/2026/2026-11-17.md          one file per journal day (also future days with plans)
Journal/Months/2026-11.md        the month: Top 3, Also this month, intention, started:
Journal/Future.md                one "## 2026-12" section per month, things with no exact day
Journal/Someday.md               ## Ideas
Journal/Routines.md              ## Routines · ## Paused (each line has rhythm:…)
Journal/Archive/2026-11.md       archived lines with from: and archived:
Calendar/Activity/2026-11.md     Activity exports (written only when you press Export)
.dashboard/settings.json         tags, day clock, intentions, reminders, focus, modules (shared)
.dashboard/history/2026-11.<device>.jsonl   the action log, one line per change
```
- **Per-device things** live in the app's own data folder, not the journal: overlay, always on top, reduce motion, backup folder, card sides, the running Focus timer.
- **Backups:** `D:\Dashboard backups\YYYY-MM-DD.zip`, the newest 14 kept.

**A day file:**
```markdown
---
date: 2026-11-17
intention: Be actionable with my tasks, so that I don't waste my life.
mood: okay
closed: 2026-11-17T21.15
---
## Top 3
- [ ] Prepare MoE interactive meeting #fx ^a1b2c3

## Log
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
Free text, kept exactly.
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
  - **Top 3 vs Log:** a task is in Top 3 or in the Log, never both; the order in Top 3 is its rank.
  - **Dated plans** live in that date's day file. Month, Future and the Calendar read them from there, so there are no copies.
  - **Routine ticks** go into the day file under `## Routines` (nothing is written for a skipped routine).
- **Tags:** in `settings.json` (`{key, name, short, color}`). The key never changes, so renaming never rewrites files.

**The action log** (`core/activity.ts`):
- **What's in a line:** each change writes `{at, by, command, params, log: {kind, item, detail, where, tag, matters}}`. The command describes itself when it runs, so the sentence stays right even after the line is later edited or archived.
- **Small changes:** edits, unticks and tags have `matters: false`.
- **Lines from before 17 Nov** have no `log` and read as the command's title.
- **Who reads it:** the Calendar's Activity page and Focus's history.

## 6. Commands, Undo, the log
- **Every change is a command:**
  - **Core:** `entry.add/done/cancel/edit/move/archive/setTag`, `tag.remove`.
  - **Journal:** `day.close/catchUp/setMood/setMind`, `top3.add/replace/remove`, `routine.add/tick/pause/setRhythm`, `month.start`, `focus.log/edit`.
- **What a command does:** it changes the file(s), returns what's needed for Undo, and describes itself for the action log.
- **Undo** is a file snapshot. It refuses if the file changed since ("It was changed again since, so nothing was undone.").
- **Before every write:** the app checks the file is still what it read. If Obsidian changed it, it re-reads and re-applies by line ID.

## 7. Screen state (`state/ui.svelte.ts`)
- **Lanes:** `lanes.left` and `lanes.right`, each `{quick: "module:page" | null, panel: {module, page, date?} | null}`, plus `recent` (the side opened last).
  - Setting `ui.quick` or `ui.panel` fills the side of that module: a peek goes to its card's side; a panel goes to its card's side, or the left if it has no card.
- **Also kept:** `tool` (a centre tool), `book` (the full page, with `back`, the lanes to restore on Esc), `ritual`, `adding`, `welcome`, `menuOpen`, `shelf`, `day` + `linked` (the linked day), `lastPeek` (per module).
- **`back()`** is the Esc order. `escTarget()` tells the Close buttons which one shows `Esc`.
- **Layout numbers:** `core/rules/layout.ts` sets the CSS variables `--zone-…` at start.

## 8. The window (Rust)
- **Placement:** borderless, transparent, always on top (a setting), filling the right monitor.
- **Overlay:** a mouse loop switches click-through on and off depending on whether the cursor is over something clickable (`[data-hit]`; diamonds count only their shape). It never takes the keyboard unless a text field is clicked.
- **Tray:** Show/Hide, Overlay on/off, Quit. Only one copy can run.
- **Capture window:** Ctrl+Alt+. (global), a small box on the active monitor.
- **Report window:** Ctrl+Alt+/ (global), `src-tauri/src/report.rs` + `features/capture/ReportWindow.svelte`. Screenshot with `xcap`; commands `report_here` (from the right-click menu, `features/shell/ContextMenu.svelte`) / `report_save` (many files) / `report_recent_recording` / `report_discard`; the main window answers `report-hello` with what is on screen (`onScreen()` in `boot.svelte.ts`).
- **Also:** Windows notifications, the autostart Run entry, zip backups, and the "Not saved" retry.

## 9. Tests and checks
| Check | Command | Covers |
|---|---|---|
| Unit tests (99) | `npm test` | format round trips, every command + undo, moves, rituals, routines, the date spine, capture routing, search, Focus rules, the action log, clock face, the module rules |
| Types | `npm run check` | TypeScript + Svelte |
| Layout | `npm run audit:layout` (dev server on :5199) | ~50 Home combinations, overlaps and off-screen; must end "0 problem(s)" |
| Screens | Playwright scripts (Claude's session) | screenshots at 1920 × 1080 with a fake clock, compared with Figma |
| Windows-only | Chiesa's hand tests | overlay, global key, notifications, zip, autostart, installer |

## 10. Delivery (how code reaches the PC)
- **Where Claude works:** in a cloud copy of `app/`.
- **Each delivery:**
  1. The changed files go into a `.tgz` in `tools/`.
  2. They are copied into `app/` on the PC.
  3. A checksum of `src/` and `tests/` must match on both sides.
- **Deleted files:** they aren't removed on the PC; they go to `_to_delete/`, to be deleted by hand.
- **Restarting:** after a delivery, restart the app (Settings → Modules → Restart now). Core state files force a full reload in dev.
