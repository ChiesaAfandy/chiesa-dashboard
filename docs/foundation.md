# The foundation: how the app is built and behaves

_Written 17 Dec 2026 from the foundation interview (`reviews/R13-modularity-map.md`, `R14-foundation-interview.md`, `R15-rules-inventory.md`; decisions in `06`, 16–17 Dec). This is the one home for the rules about how the app is built and how it behaves. Why the app exists is in `01`; the exact colours, sizes and parts are in `03`; how we work (sizes, pull requests, checks) is in the compass. When this doc and the code disagree, the code is a gap to fix (Part G), unless the rule is marked "not built yet"._

**How a rule is written here.** Each rule has a number (B4.2 = Part B, section 4, rule 2), one line saying it, **Why** (so nobody bends it by accident), **Checked by** (a test, a script, or "eye" when nothing checks it yet) and, where it moved from somewhere else, **Was** (its old place as it stood on 16 Dec; `05` is now archived as `docs/archive/05-rules-retired-2026-12-17.md`; the full list is the index at the end). "Not built yet" means the rule is decided and the code doesn't follow it yet; Part G says when it will.

---

## Part A · The overview (for Chiesa, in plain words)

**What the app is.** A bullet journal that lives on your right monitor. It has two kinds of parts:
- **The core** is what's always there: Home, the clock, the dock, the pill, Search, Capture, Settings, and underneath, your files, Undo and the backups. It can't be switched off.
- **Modules** are the parts you use: today the Journal, the Calendar and Focus; later Finance, Notes and others. Each can be switched on and off in Settings, and replaced by a better one, like apps on a phone.

```
 ┌──────────────────────────────── THE CORE (always there) ───────────────────────────────┐
 │  Home · clock · pill · dock · tools (Search, Capture, Settings, Help)                    │
 │  your data (the day files, Month, Future, Someday, Routines) · Undo · backups · dates    │
 │  frames: the boxes every module's pages sit in, at every level                         │
 └──────▲────────────────────────▲────────────────────────▲─────────────────────────────────┘
        │ fills roles             │ fills roles             │ fills roles
 ┌──────┴───────┐         ┌──────┴───────┐         ┌──────┴───────┐       ┌ ─ ─ ─ ─ ─ ─ ┐
 │   Journal    │         │   Calendar   │         │    Focus     │         Finance, Notes…
 │ "the day     │         │ "the calendar│         │ "a timer"    │       │  (later)     │
 │  page"       │         │  view"       │         │              │        ─ ─ ─ ─ ─ ─ ─
 └──────────────┘         └──────────────┘         └──────────────┘
```

**Why it's built this way.** Your data belongs to the core, not to a module. A module is a way of looking at and working with that data. So if one day you replace the Journal with a gamified journal, the new one reads the same day files: nothing is stranded, and going back is one switch in Settings. The core never asks for "the Calendar" by name; it asks for "the calendar view", and whichever module fills that role answers. That's how a module can be swapped without touching the rest.

**The four levels: one thing, zoomed.** Every module shows itself at four sizes. Moving between them is like zooming: the same pages, in the same order, in the same place, just bigger or smaller.

```
  CARD (Home)          SMALL SHEET           HALF PAGE                FULL PAGE
  glance and act       understand            work                     everything
  ┌────────┐           ┌───────────┐         ┌─────────────────┐      ┌────────────────────────────┐
  │ Top 3  │  Open ›   │ tabs  ⤢ ✕ │ Expand  │ ‹ ◆◆◇ Full ›  ✕ │ Full │                            │
  │ ◇ ◇ ◇  │ ───────►  │ Day page  │ ──────► │ Day page, more  │ ───► │ Day page, all of it         │
  └────────┘           └───────────┘         └─────────────────┘      └────────────────────────────┘
```

**What "uniform" means here.** Every module *works* the same way: the same four levels, the same top bar, the same Close, the same keys, the same right-click. Each module may *look* different through its skin (an accent colour, a motif, its one special element), so you know where you are at a glance and how to use it without thinking.

**What never changes:** your data is plain Markdown that Obsidian opens; nothing is deleted without Undo; built features are kept; Figma pages are never deleted; an old decision is replaced by a new one, never erased.

**Where everything else lives:** the why in `01`; what each screen does today in `02`; colours, type and parts in `03`; how the code is laid out in `04`; how we work in the compass; the plan in `07`.

---

## Part B · The core

### B1 · Layers
- **B1.0 · One way to do each thing:** one way to open a day, one Close, one title tag, one set of words. Two ways means one of them is a bug. Why: one way is one thing to learn and one thing to keep working. Checked by: the review; `open-day.test` (one way to open a day). Was: 05 §0.2.
```
   modules (journal, calendar, focus, …)        ← use everything below
   shell (Home, clock, pill, dock, tools, frames)
   services (data, commands + Undo, dates, settings, roles, actions, logs)
   parts (ui/, kit/: tokens, buttons, tabs, rows…)
```
- **B1.1 · Each layer uses only the layers below it; nothing below knows anything above.** Why: a module can then be added, swapped or removed without the core changing. Checked by: `modules.test` (modules side), `guards.test` (every layer; today's upward imports from shared parts only shrink). Was: compass §7, 05 §4.
- **B1.2 · Nothing outside `modules/` names a module** (`'journal'`, `'calendar'`, `'focus'`); it asks for a role (B3). Why: a named module can't be replaced. Checked by: `guards.test` (how many times each file names a module, 62 in 25 files with the look-alike words on 17 Dec, 33 in 20 after G6; only shrinks). New.
- **B1.3 · Each service has one front door;** modules import only that, never a service's insides. Why: the inside can change without breaking modules. Checked by: `guards.test` (a front door is a file directly in `core/` or a `core/<service>/index.ts`; no module reaches an inside since G6 gave `core/format`, `core/commands` and `core/rules` their doors, 19 Dec). New.
- **B1.4 · The module list in `modules/index.ts` is the only place that knows which modules exist.** Why: adding a module is one line there. Checked by: `modules.test`. Was: 04 §3.

### B2 · Services (what every module uses and none brings its own of)
- **B2.1 · The core owns the data:** a line, the day files, Month, Week, Future, Someday, Routines, Archive, and the commands that change them. Why: a module can be swapped without stranding the data. Checked by: `format.test`, `commands.test`. Was: D 16 Dec (04 §3 said the Journal owned them).
- **B2.2 · The data is plain Markdown that Obsidian opens; reading and writing a file back gives the identical file; lines the app doesn't understand are never touched; each line keeps its ID `^abc123`.** Why: the journal outlives the app. Checked by: `format.test`. Was: compass §3, §7, 01.
- **B2.3 · A module's own data lives in its own folder** and stays there when the module is switched off. Why: switching off loses nothing. Checked by: `modules.test` (own folder). Was: 04 §3.
- **B2.4 · Every change to data is a command:** it changes the file, can be undone, and describes itself for the log ("Done · Room cleanup"); the toast uses the same words as the log. Nothing writes a file from a screen. Why: everything has Undo and a history. Checked by: `commands.test`, `undo-name.test`. Was: 05 §4, 04 §6.
- **B2.5 · Nothing is deleted:** tasks are crossed out or archived, moving keeps the original, and every change has Undo. Why: nothing silently disappears. Checked by: `commands.test`. Was: 01 principle 3.
- **B2.6 · A save never writes over a change made elsewhere** (Obsidian, a sync): it carries the version it read, and Rust refuses a file changed since. Why: two editors never fight. Checked by: `safe-saves.test`. Was: D 13 Dec.
- **B2.7 · Dates come from one service:** what "today" is (the day turns at 04:00, the day clock), the week's start, how dates and times are written (12 h or 24 h, one format). No module works out "today" itself. Why: one day boundary everywhere. Checked by: `day-turn.test`, `showtime.test`, `dates.test`; `guards.test` B2.7 (no date worked out outside `core/dates`, G7). Was: 03 §3, 04 §2.
- **B2.8 · Settings are stored by the core:** shared things (tags, day clock, time format, reminders) in the core; each module's own settings in its section; per-PC things in device prefs. Why: one place to look, and a module's settings leave with it. Checked by: eye. Was: 05 §5.
- **B2.9 · One event log records everything that happens, never the contents:** when, what (opened · ran · closed · error), which action or tab, where (card · sheet · half page · full page · tool), how (click · key · right-click · Ctrl+K · pill), the result. Never a line's text, a title, a note or an amount. Six months in full, then monthly summaries. Why: errors, habits and the usage report all come from one place, and Claude can read it without reading your journal. Checked by: `events.test` (the shape, no typed words from any command, test and dev sessions), `usage.test`, `activity.test`; flows `usage` (G7: `.dashboard/events`; the six months and summaries are a row in `07`). Was: R14 §3.
- **B2.10 · Backups and safety:** a zip at start and each new day, kept 7 days · 4 weeks · 12 months; restore one day or everything, with a copy of now first and Undo; auto-update asks first and backs up before. Why: the data is safe from mistakes, a broken update and a dead disk. Checked by: `restore.test`, `08` (`safety.test` covers a failed write kept and retried). Was: D 13 Dec, 02 §10.
- **B2.11 · Links between items:** two kinds, both plain Obsidian links. A **mention** is `[[name]]` anywhere in text; a **relation** is a named field, on a journal line `project:[[website]]` (written like `remind:15m`) and in a module's file in its top block (`project: "[[website]]"`). A line is pointed at by its ID (`[[2026-12-17#^h7k2pq]]`, the form "On the month" already writes). The core keeps a links index that answers "what points to this?": the files are the truth, the index is a copy rebuilt from them and kept right by the file watcher. Renaming a linked file updates every link to it, as one command with Undo. Why: modules connect without copying, and the links still work in Obsidian. Checked by: not built yet (G11). New (decision 0018, R16).
- **B2.12 · Change announcements:** when a command changes data, the core announces what changed (the file, the line IDs); a module that cares listens and updates itself; no module calls another. Why: ticking a project task on the day can update the project without the Journal knowing Projects exists. Checked by: not built yet (G11). New (decision 0018).

### B3 · Roles (how modules connect without naming each other)
- **B3.1 · The core and modules ask for a role, never a module.** The list lives in `core/roles.ts`: "the calendar view" (what the clock opens), "the day page" (what Open a day goes to), "the timer", "things on a date", "today's tasks", "days closed", "what's next", "search results", "capture into" (today's capture routes; the name is decision 0018's), and, reserved for links (decision 0018), "what links here" and "pick an item to link". A module fills a role with `api.roles.fill`; the core and modules ask with `ctx.role` (one at a time) or `ctx.roles` (many at once). Why: a replacement module fills the same role. Checked by: B1.2's guard (outside `modules/`), the C1.3 guard (a module never quotes another's id) and the "no offers board" guard in `guards.test`; `roles.test`. Was: offers in 05 §4 (`ctx.ask`), D 16 Dec; built G2 (spec `specs/2026-12-17-roles.md`); the temporary "outside calendars" role went with G3 (decision 0020).
- **B3.2 · Every role is declared once in the core as "one at a time" or "many at once".**
  - **One at a time** (the calendar view, the day page, a timer): one module is the default; Settings shows a "Used for…" choice only when two or more fill it; changing it never touches data.
  - **Many at once** (things on a date, today's tasks, days closed, what's next, search results, capture into): every module adds; each item carries its module's id, name and colour (`from`); one rule per role combines them (`ROLES` in `core/roles.ts`); a source can be hidden (the Settings switch comes with G4).
  Why: two modules filling one role never fight. Checked by: `roles.test` (default, "Used for…" with a test module, a saved choice that's gone, combining and labelling); the "Used for…" look is drawn with the Focus rebuild. New (R14 §3); built G2.
- **B3.3 · Asking for a role that nobody fills returns nothing, and the asker still works.** Why: a module switched off never breaks another. Checked by: `roles.test` (every role with nobody filling it), `modules.test` (switched off, its roles are gone), `tools/flows/roles.cjs` (the Calendar, Focus and the Journal each off: the clock, the pill, Settings and the Calendar's day link still work, no errors). Was: 05 §4.
- **B3.5 · Outside things stay outside:** read-only items from outside (Outlook, Google, holidays) are marked `outside`; a "many at once" role leaves them out unless the asker asks for them, so they never reach the Journal's views, reminders or files unless you write them in by hand. Why: your journal stays yours; outside calendars are a reference beside it. Checked by: `outside-feeds.test`, `outside-more.test`. Was: 05 §4, D 9 Dec.
- **B3.4 · The roles and slots form a contract with a version number (2 since G3, decision 0020: the temporary role removed and the actions slot added);** a module says which version it was written for (`contract`, against `CONTRACT` in `core/roles.ts`); a module written for a newer contract isn't loaded and the action log says so. Adding a role or an optional field keeps the number; removing or changing what a module uses raises it, with a decision, and every built-in module moves to it in the same pull request. Why: the core can grow without breaking older modules. Checked by: `roles.test` (newer refused, older and equal load; every built-in module and the Tools entry say `CONTRACT`; every role is filled or reserved; the contract is 2 and a module written for 3 isn't loaded). New; built G2; 2 with G3.

### B4 · Actions (Ctrl+K, right-click, Help)
- **B4.1 · One list of actions feeds three doors:** right-click, Ctrl+K and Help. A new action appears in Ctrl+K and Help by itself; right-click shows the ones for where you clicked (B4.4). Help shows the core's two groups, then one group per module with all its actions (its actions on an item under the kind's name, "On a line"). Why: nothing is reachable in one place and missing in another. Checked by: `command-list.test`, `actions.test`, `tools/flows/actions.cjs`. Was: compass §5; Help's module groups G3.
- **B4.2 · Keys never clash:** an `anywhere` key is unique app-wide and isn't the key of any `open` or item action, a reference key or a global key; an `open` key is unique within its module and against the `anywhere` keys; an item key is unique within its kind. Two exceptions: Ctrl+K (Search on Home, the capture bar on the full page) and a global key registered in Rust, which is its own action's. Keys stay wired where they are; the list shows them. Why: a key that does two things does neither reliably. Checked by: `command-list.test` (built with every module set up, the Rust keys read from `src-tauri/src`). Was: compass §5; the rules G3 (spec `specs/2026-12-18-actions.md`).
- **B4.3 · Each module declares its actions** through one slot (`api.actions.add`, C4.1); the core adds its own the same way (its Tools entry) and never writes a module's action for it. An action has a name (what it does), an icon, an optional key, where it applies (anywhere · while the module is open: a sheet, a panel or its full page · on an item of a kind declared in the core, `ITEM_KINDS`: a line, an outside event) and an optional role it needs, a `when` and its place in the quick menu or Search's first rows. Switched off, a module's actions go with it. Why: a new module brings its actions with it. Checked by: `command-list.test` (ids unique, declared kinds, a label for a changing name, menu and first places unique), `actions.test` (each module off in turn, `open`, `when`), `guards.test` (`commands.svelte.ts` names no module; no `offerMenu`). New (R14 §3); built G3 (decision 0020).
- **B4.4 · What goes where:** things you'd do from anywhere → Ctrl+K; things done to one item → right-click on it, **and Ctrl+K while that item is selected** ("The selected line"); everything else stays inside the module's screens. Not every button deserves an action. **Right-click starts with Report this… (always in the same place), then the item's own actions, then the quick menu's commands; on empty space, Report this… and the quick menu's commands;** finding any action by name is Ctrl+K's job. The item says what it is when it's right-clicked (`pointAt`) and while it's selected (`selectItem`); the two are kept apart. Why: the doors stay short enough to scan. Checked by: eye (the spec's "Actions" section, C5); `actions.test` (every line's right-click the same as 1.16.0's, Ctrl+K acting on the copy of the selected line), `tools/flows/actions.cjs`. Was: R-clear "right-click lists everything" (`02`), replaced by decision 0014; Ctrl+K on the selected line G3.
- **B4.5 · Global keys:** Ctrl+Alt+. Capture · Ctrl+Alt+/ Report · Ctrl+Alt+H Hide · Ctrl+Alt+M main monitor and back · Ctrl+Alt+C Compact ⇄ Full. Why: they work from any app. Checked by: `08` (they're registered in Rust; `command-list.test` checks only that the list's keys don't clash). Was: compass §5.
- **B4.6 · Every action is logged when it runs** (B2.9). Why: a new module is logged from day one. Checked by: `events.test` (every command writes one `ran` with how and where), flows `usage` (an action from the palette) (G7). New.

### B5 · The shell (what's always on screen)
- **B5.1 · Home's zones** (1920 × 1080): left column 72–592 from 24 to 796 (shorter above a card docked by the clock); right column 1328–1848 from 24 to 934, above the system strip; centre 616–1304 up to 836; the clock corner; the dock (from 860); the system strip bottom right. The numbers live only in `core/rules/layout.ts`; frames use the `--zone-…` variables, never fixed positions. Why: one source for every position. Checked by: `audit:layout` (~50 combinations). Was: 05 §1, 03 §5.
- **B5.2 · The clock corner, the dock and the system strip hold only their own things;** nothing covers them. Why: the always-there things stay where your hand expects them. Checked by: `audit:layout`. Was: compass §6, 05 §1.
- **B5.3 · Home is arranged in Settings,** never on Home itself: each card's column, order, and whether it shows. Defaults come from rules: daily things on the left (left-heavy), nearest the main monitor. Why: customisable without crowding Home with controls. Checked by: eye; order and hiding (not built yet, G4). Was: D 16 Dec; 05 §2 (side in Settings).
- **B5.4 · Home stays calm:** one primary card leads (Today); the others are quieter; each column has a default card budget; a new module's card starts off Home until you add it; the always-there things keep fixed places. Why: each extra choice slows the glance (Hick's law). Checked by: eye. Was: lost 4 Dec, reworded 17 Dec (R15 §10).
- **B5.5 · The clock** shows the time, the day's sky and a ring of things on today (the "things on a date" role). A click opens "the calendar view" role; during a Focus session it toggles the timer's card. Why: the clock is the quickest door to time. Checked by: flows (with the Calendar and Focus off too); by role since G2 (`Clock.svelte` names no module, B1.2's guard). Was: 02 §1.
- **B5.6 · The pill** shows what's next, from the "what's next" role, sorted by one rank table (`core/rules/ranks.ts`: 10 · 20 · 25 · 30 · 35 · 80 · 90 · 99). It opens one place. Reminders roll in only at natural breaks and never over events or Close the day. An outside suggestion that matches one you wrote yourself is left out (it reads `outside`, never a module name). Why: one calm voice, never a pile of banners. Checked by: `ranks.test`, `roles.test` (lowest rank first); natural breaks: eye. Was: 05 §5, 02 §7.
- **B5.7 · The dock and menu come from the module list** (each module's menu entry and shelf); the system strip bottom right is on every screen (Full: Monitor · Overlay · Compact · Hide · Settings). Why: a new module appears in the menu by registering. Checked by: flows. Was: 02 §1, 03 §7.
- **B5.8 · Three views: Full · Compact · Hidden.** Nothing fades, and nothing appears only on hover (no hover-only rows or actions). Two clicks on the app behind step into Compact for a few seconds; a click that closes something never counts; Home or the Full key brings Full back. Why: the dashboard steps aside when you work, and a missed click is safe. Checked by: `view.test`. Was: compass §4 §6, D 2 Dec.
- **B5.9 · Tools are one-level things in the centre:** Search, Capture, Help, Restore, Reports, Settings (Settings moves from its side panel to the centre, G4). No card, no sheet, no full page; a light surface. Why: quick, straightforward things don't need four levels. Checked by: eye (`surfaces.test` covers how they close). Was: 05 §2, D 16 Dec.
- **B5.10 · A tool that keeps growing graduates to a module** (a quick to-do list that needs views becomes a module with the four levels). Something that fits neither changes a rule on purpose: a decision, an update here, a test. Never a silent one-off. Why: the system can grow without exceptions piling up. Checked by: eye (the review on every pull request). Was: D 16 Dec.

### B6 · Surfaces (everything that opens, and how it closes)
- **B6.1 · Everything that opens is one of four kinds, and the kind alone decides how it closes:**

  | Kind | What | Closes on | Never closes on |
  |---|---|---|---|
  | **Light** | sheets, tools, the add line, the menu, the right-click menu | a press outside (the press still does its job), Esc on top, ✕, a click on the app behind | a press inside; **while you're writing in it** |
  | **Pinned** | a card that stays (the Focus card) | ✕, Esc on top | a press outside |
  | **Modal** | rituals, Welcome | finishing, Cancel, Esc | anything else |
  | **Page** | the full page | Esc or ‹ (brings back what was open) | — |

  Why: one rule per kind, not per screen. Checked by: `surfaces.test`. Was: compass §4, D 19 Nov.
- **B6.2 · A new surface picks one of the four kinds;** there is never a fifth kind, a fifth level or a third side. Why: closing and placement stay predictable. Checked by: the `Kind` type in `core/rules/surfaces.ts`; eye for levels and sides. Was: compass §4, §9.
- **B6.3 · Each side holds one sheet; the two sides are peers:** a press in one keeps the other; something new on a side replaces what was there. Why: two things can be open, never a pile. Checked by: `surfaces.test`. Was: 05 §3.
- **B6.4 · The Esc order:** Welcome → the add line → a ritual → a tool → the side opened last → the other side → the full page (it brings back what was open) → the menu. Only the Close that Esc will close shows "Esc". Why: Esc always closes the thing you're looking at. Checked by: `surfaces.test` (top side only); the full order: eye. Was: 05 §3.
- **B6.5 · The stacking order,** bottom to top: cards → sheets → half pages → tools → rituals → the reminder card and toast → Welcome → the error screen. Why: the more urgent thing is always on top. Checked by: eye. Was: 05 §3.
- **B6.6 · What opens something closes it:** a second click on the same card, the clock or the pill closes what the first opened (rituals and Open › excepted). Why: one door in and out. A second Ctrl+K closes the Search it opened, and a second Ctrl+Alt+. the Capture box (report 18 Dec). Checked by: `card-toggle.test` (cards); the clock and the pill: flows; Ctrl+K: flows `actions`; Ctrl+Alt+.: `08` 62 (Windows only). Was: compass §4, D 3 Dec.
- **B6.7 · Where focus goes:** a modal surface follows the dialog pattern (focus moves in, Tab stays inside, Esc closes, focus returns to what opened it); a light surface puts focus in its first field and gives it back on close. Why: the keyboard always works where you're looking. Checked by: eye (Welcome follows it; the rituals and sheets not yet, G4). Was: lost 4 Dec (R15 §10).
- **B6.9 · The linked day:** when the two sides follow one day, a module uses the core's linked day (`ctx.linked.day`, `ctx.linked.pick`), never its own shared state. Why: the two sides can't disagree about which day is picked. Checked by: types; eye. Was: 05 §4.
- **B6.10 · Placement on the sides:** a small sheet whose card isn't first on its side takes the column over (the other cards step aside); a half page covers its own column; a tool may float over a half page wider than its column. Why: what you opened is never squeezed. Checked by: `audit:layout`. Was: 05 §3.
- **B6.8 · Only verbs change the screen** (`peek`, `open`, `openFull`, `openDay`, `ritual`, `close`, `level.go`); modules read the screen state but never write it. Why: one place decides what's open. Checked by: the read-only type. Was: 05 §4.

---

## Part C · A module

- **C1.1 · A module is views and behaviour on the core's data.** It fills roles, declares its actions, registers its pages, card and settings, and keeps its own data in its own folder. Why: it can be switched off or replaced without breaking anything. Checked by: `modules.test`. Was: D 16 Nov, D 16 Dec.
- **C1.2 · A module imports only `core/`, `ui/`, `kit/` and its own folder; it never imports another module.** Why: modules stay detachable. Checked by: `modules.test`. Was: compass §7.
- **C1.3 · A module talks to other modules only through roles** (B3), changes data only through commands (B2.4), and changes the screen only through verbs (B6.8). Why: three doors, all checkable. Checked by: types, `modules.test`. Was: 05 §4.
- **C1.4 · A module can be switched off with nothing else breaking,** and it doesn't ship until that's true. **Switched on again, it starts clean:** whatever a module keeps in file-level variables is reset by its own setup, first thing, in one place (`modules/<id>/reset.ts`, or its one state file); its live data (the outside calendars' list) is emptied there and read from disk again, never dropped; stores that clear themselves as rows mount and unmount stay out of it. Why: "like apps on a phone"; the checks set every module up many times in one run, and a module swapped while the app runs (the Focus rebuild) must not inherit the old one's state. Checked by: `modules.test` (off = not loaded; off then on starts clean, per module); flows with a module off. Was: 05 §8, R13 G7.
- **C1.5 · Modules ship inside the app;** there's no plugin store or outside plugins. Why: a one-person app needs safety more than a marketplace. Checked by: eye. Was: R14 §2.

### C2 · The four levels
- **C2.1 · Every module has the four levels,** each with a purpose:
  - **card** (on Home) = glance and act;
  - **small sheet** = understand;
  - **half page** (the expanded sheet) = work;
  - **full page** = everything.

  A card may show only on demand (like Focus). Why: you always know what each size is for. Checked by: eye. Was: D 16 Dec.
- **C2.2 · The same pages, in the same order, at every level;** moving between levels zooms, never navigates; a level never invents pages the others lack (new information goes into a view). Why: past two levels people get lost unless each level is the same thing at another size. Checked by: eye (today Focus's tabs and the Calendar's page names break it, G4). Was: compass §5, 05 §2, D 16 Dec.
- **C2.3 · One way between levels:** the card or Open › to the small sheet, Expand to the half page, Full page › to the full page, ‹ Smaller back. Why: one door each. Checked by: `design.test` (the words). Was: compass §5, 03 §8.
- **C2.4 · Where and how big each level is** comes from `core/rules/layout.ts`: the card in its column (a card docked by the clock sits just above it, growing up, and its small sheet opens above it); the small sheet under its card (as tall as its content, 330 by default, never below 200); the half page from the top of its side (≤ 840 × 772); the full page the whole screen. Why: one source for sizes. Checked by: `audit:layout`. Was: 05 §2.
- **C2.5 · On a phone, the purposes stay and the sizes change:** the card becomes a phone widget, the small sheet a bottom sheet, the half page and full page a screen. No phone screens are drawn yet. Why: a phone layout later doesn't mean redesigning every module. Checked by: eye. Was: R14 §6.

### C3 · Frames and skins
- **C3.1 · The core draws every frame:** at each level the box and its head. The small sheet has one header row: tabs on the left; linked ⇄, Expand and Close on the right. The half page and the full page have a top bar (‹ Smaller and the level control on the left, Full page ›, Close on the right) and a header row below it (title, ‹ Today ›, tabs). The module fills only the body. Why: one top bar instead of ten; uniform behaviour by construction. Checked by: not built yet (G4; today only the Journal's half page uses the core frame). Was: 05 §0.1, D 16 Dec.
- **C3.2 · A module's skin sets only these:** its accent colour, one motif, its one hero element (the open book, the month board, the timer ring) and its motion character (the feel, never the timing). Light touch: the shared card material stays. Why: you know *which* module from its skin and *how to use it* from the shared parts. Checked by: eye. Was: 03 §12 (decided 20 Nov).
- **C3.3 · The skins today:** Journal: sky, ribbon and handwriting, the open book. Calendar: sky and day colours, date diamonds, the month board. Focus: **paper with a violet accent**, the ring, the timer ring. Core and tools: sky, the clock. Why: written once, not per screen. Checked by: eye. Was: 03 §12 (R15 §11).

### C4 · What a module registers
- **C4.1 · Through the slots only:** pages (one per page, at every level), a card, actions (`api.actions.add`, B4.3), the roles it fills and asks for, date items, search results, capture routes, rituals, settings, pill suggestions, dock reminders. Why: everything a module adds is listed in one place, so switching it off removes it all. Checked by: types. Was: 05 §4.
- **C4.2 · A module's card and sheets toggle** (`use:cardPress`, `toggleSheet`); a pill suggestion gives `isOpen()`, `close()` and `module` so the pill can toggle it too; a trigger that toggles a sheet carries `data-module`. Why: B6.6 everywhere. Checked by: `card-toggle.test`. Was: 05 §5, CLAUDE.md.
- **C4.3 · A module's sheet pages work at 200 px tall.** Why: a small sheet shrinks to fit above or below its card. Checked by: `audit:layout`. Was: 05 §8.

### C5 · The new-module recipe (cheap on AI usage)
A new module, or a big change to one, goes through the same steps, so nobody has to work out how each time:
1. **Spec first**, from `docs/specs/_template.md`, from an interview with picks. Fixed sections: the problem in Chiesa's words; the roles it fills and asks for; its pages at each level (C2); its **Actions** (anywhere · on an item · inside, B4.4); its data and files; its settings; every word on screen; what's out of scope; how it's checked.
2. **Figma from the kit** (Part E): only the body and the skin are new; the frames, top bar and parts come from the kit. Until G9 builds the kit, "the kit" is page 2 · Kit, with the hover list's Home pieces as its seed (decision 0022). Was: "today's Components page" (decision 0015).
3. **The file format and a round-trip test** before any screen, if it stores anything.
4. **Build** through the slots, roles, commands and verbs; the guards (B1) and `npm run check` pass.
5. **Checks:** a layout scene, flows with the module on and off, screenshots of every level.
6. **Switching off** works with nothing else breaking, and switching on again starts clean: the module's file-level state has its reset, and `modules.test` sets it up twice (C1.4).

Why: a known recipe means less exploring, fewer mistakes, and less usage per module. Checked by: the independent review against the spec. Was: 05 §8, the skill.

### C6 · Growing
- **C6.1 · A big module adds pages, roles and actions;** it doesn't change the core. If it truly needs something new from the core, that's a new slot or role, added with a decision, a version step (B3.4) and a test. Why: "big modules, small core changes" (R15). Checked by: the review on every pull request. New.
- **C6.2 · A rule changes on purpose, never around it:** a decision in `docs/decisions/`, this doc updated, the test changed. Why: firm and fluid at the same time. Checked by: the review. New.

---

## Part D · Look rules
_The values (colours, sizes, fonts, parts) are in `03`. These are the rules that can't be broken._
- **D1 · Tokens only:** no raw colours anywhere. Why: light and dark themes, and skins, change one place. Checked by: `design.test`. Was: compass §6.
- **D2 · Type sizes only from the scale** (read 16 · scan 14 · label 13, plus the display sizes in `03` §3). Why: consistent hierarchy, and a change in one place. Checked by: a test whose raw list only shrinks (~433 raw sizes today; not built yet, G8). Was: lost 4 Dec (R15 §10).
- **D3 · Nothing under 13 px.** New work now; today's ~187 uses of 11–12 px move as each screen's frame is unified. Why: on the side monitor from where you sit, 12 px is too small to read comfortably. Checked by: `design.test` (12 today, 13 as the list shrinks, G8). Was: compass §6 (12), D 9 Dec, D 17 Dec.
- **D4 · Contrast 4.5:1 for text, 3:1 for large text** (24 px, or 18.5 px bold) and for controls' edges. Quiet text still passes 4.5:1. **Named exception:** white words on bright sky, Blue Archive style (bold, never small, a thin deep-sky edge), 2.25:1 on purpose; checked in Figma for balance first. Why: readable when tired; the exception is a deliberate look. Checked by: axe (by hand). Was: compass §6, 03 §2, D 9 Dec, D 17 Dec.
- **D5 · Style never beats readability.** When a look and readability disagree, readability wins (the one exception is D4's, by choice). Why: a dashboard you squint at gets closed. Checked by: eye. Was: lost 4 Dec.
- **D6 · Each colour has one job:** sky = the day and actions; purple = rituals; red = late or destructive only; gold = special moments; tag colours = life areas. Why: colour means something only if it always means the same. Checked by: eye. Was: 03 §1.
- **D7 · Targets 32 px** (an invisible area where the look is smaller); controls 32 px tall, big ones 40; rows 40; icons 12 · 16 · 20; numbers optically centred in their shapes; a 4/8 px grid. Why: easy to hit, calm to look at. Checked by: `design.test` (the Journal; others with G8). Was: compass §6.
- **D8 · Icons are Phosphor only, never text characters** (› ✓ typed as text). An icon alone only when it can't be misread (✓ ✕ ↑ ↓ #); icon + word otherwise (Priority, When, Move to…). Why: icons render the same everywhere; a misread icon costs a mistake. Checked by: `design.test` (icons); R-clear: eye. Was: compass §6, 03 §9.
- **D9 · Only the app's own tooltip:** it names icon-only controls (name + key), shows on keyboard focus, hides on any key or press. No browser tooltips. Why: the browser's can't be reached by keyboard. Checked by: a test that no raw `title` reaches the screen (not built yet, G8). Was: lost 4 Dec.
- **D10 · Motion answers an action:** a press answers on the next frame (in 80 ms, back 160 ms, scale 0.97); hover changes colour and shadow, never position; transitions 150–250 ms, easing out; input never waits for an animation, and a press while a sheet is still growing or shrinking lands on the page itself, never on what was under it (`pressDuringMorph`); Reduce motion turns it off; nothing cross-fades the whole screen. Why: calm by default, quick to the touch. Checked by: eye. Was: compass §6, 03 §4.
- **D11 · One word per action, everywhere;** labels say what a thing is, buttons what they do; the level words are Open › · Expand · Full page › · ‹ Smaller · Close. Why: you never wonder whether two words mean one thing. Checked by: `design.test` (bans the old level names); the rest: eye. Was: compass §6, 03 §8.
- **D12 · No instruction text on screens** (Help has it). An empty state says what's there ("Nothing logged yet"); an error says what happened and how to fix it. Why: instructions read once and clutter forever. Checked by: `design.test`. Was: compass §6, D 17 Dec.
- **D13 · Words on screen are approved in the spec, before the build.** Why: wording changes after a build cost a second round. Checked by: the review. Was: D 10 Dec.
- **D14 · Shared parts only:** anything clickable is one of the shared parts and looks clickable; tabs are the shared Tabs; a title tag is a label, never a button; every dropdown is the app's own list; a control pressed again and again never moves. Why: one part, one behaviour, everywhere. Checked by: `design.test` (tabs, title tag); the rest: eye. Was: compass §6, 03 §7, D 9 Dec.
- **D15 · The diamond is the mark;** pills and chips are the only round shapes. Outside calendars are outlined, never filled. Why: a recognisable language. Checked by: eye. Was: 03 §1, §7.
- **D16 · A count never stands alone on Home:** where Home sums things up as a number (the clock's "1.30 PM · 3 planned", a day's "11" on This week), hovering it shows what they are, there, without opening a page: the **hover list**, the tooltip's long form (D9), one shared part (`ui/HoverList` through `ui/Tooltips`, rows from `ui/hoverList.ts`): up to 5 rows (timed first in time order, then "to do"), then "+N more"; no focus taken, not a surface (B6.2), hidden on any key or press; a click on the count does what it did. Why: "2 planned" says nothing about what; you shouldn't open the Calendar or the Journal to know (Chiesa 17 Dec). Checked by: `hover-list.test`, `tools/flows/home.cjs`. Was: spec `specs/2026-12-17-hover-list.md` (17 Dec); the other counts are a row in `07`.

---

## Part E · The design and Figma bridge
- **E1 · The code is the truth for what's built; Figma mirrors it.** Figma decides what's *new*; once built, the code wins and Figma is updated to match. Why: no drift, and redesigns start from what's real. Checked by: eye. Was: 01 principle 9 (rewritten 17 Dec).
- **E2 · Figma first, code once:** anything new to look at is drawn in Figma (up to three options and Today, numbered changes, a pick), Chiesa picks and approves the words, and the code is built once from the pick. Small fixes in an existing pattern skip Figma and come back as screenshots. Why: deciding in Figma is cheap; rebuilding code is not. Checked by: the review. Was: compass §2.5, 03 §11, D 16 Dec.
- **E3 · The kit:** one place in Figma with the frame at each of the four levels, the top bar, the shared parts and a blank module template, copied from the code's tokens and parts. A new module designs only its body and skin. Why: Figma and the app match, and new work starts from the real parts. Checked by: eye (not built yet, G9). Was: D 16 Dec.
- **E4 · No Figma page is ever deleted;** pages are renamed and given a job. **One page per module (picked 19 Dec, decision 0022):** 0 · Start here (what's where, the status words, what's open) · 1 · Foundations · 2 · Kit · 3 · Home and tools · 4 · Journal · 5 · Calendar · 6 · References · 9 · Archive (by date, newest first). On a module page, open questions sit top left, then built work newest first; replaced work goes to the Archive with the reason; everything stays within 60,000 px of the centre (Figma can't scroll past ±65,000). A new module gets its own page (the file is in Drafts, where pages aren't limited). Why: nothing is lost, and you look for a screen where its module is. Checked by: eye; a script lists overlaps and the extent. Was: 03 §10–11, D 16 Dec; the Kit · Decided · Open · Archive plan (0011).
- **E5 · Names and status:** every group is a section named `Status · what · (date)`, for example `Built 1.5.0 · Hide · Quiet · Overlay (2 Dec)`; screens keep their running numbers; the status words are Exploring · Picked · Built (with the version) · Old (replaced or unused, on the Archive page with the reason). After a decision the winner stays on its module page and the others move to the Archive with the reason. Why: you can always tell what's current. Checked by: eye. Was: 03 §11; "Rejected" and the loose status chips (19 Dec, decision 0022).
- **E6 · A decision board:** the question and what matters → Today first → options A, B, C (at most three, same size, same data, changes numbered) → the pick and what it costs → the decision box. Why: you compare against what you know and never hunt for the difference. Checked by: eye. Was: 03 §11.
- **E7 · Claude works in Figma through the bridge** (`tools/figma-bridge/`, scripts on: `FIGMA_BRIDGE_ENABLE_RUN_SCRIPT=1`, the Claude app restarted so no older bridge holds Figma), reads before writing, moves and names in a few scripts, and checks the result (overlaps, extent, a picture) before showing it. The Figma connector (fixed key `w2fxBVxdNSQOf6PDcoeq6Y`) is for a rare read: the free plan allows 20 calls a month. Why: the bridge has no monthly cap; one script does a page. Checked by: eye. Was: 03 §10 (the bridge); "through the Figma connector" (17 Dec, changed 19 Dec, decision 0022).

---

## Part F · A professional desktop app
- **F1 · Each window may call only its own commands; Rust owns where files go;** the page never sends a path. Why: a bug in a page can't touch other files. Checked by: `capabilities.test`. Was: compass §11.1.
- **F2 · No browser behaviour** (reload, print, find, zoom, the browser menu) and a strict content policy. Why: it's an app, not a web page. Checked by: `08`. Was: compass §11.2.
- **F3 · Closing never quits.** In overlay mode ✕ (and Alt+F4) hides it; in window mode ✕ minimises it to the taskbar; Quit is only in the tray and Settings. Why: the dashboard is meant to stay; quitting is a deliberate act. Checked by: `08`. Was: compass §11.3, 04 §8, lost 4 Dec (merged).
- **F4 · The tray:** left-click toggles Hidden; the menu: Show dashboard · ✓ Overlay mode · ✓ Hidden · ✓ On the main monitor · Capture · Settings… · Quit. One copy runs at a time. Why: always reachable. Checked by: `08`. Was: compass §11.4.
- **F5 · It fits any monitor and scaling, inside the work area,** and refits when they change. Why: it never hides behind the taskbar. Checked by: `08`. Was: compass §11.5.
- **F6 · Errors in plain words,** details folded away, a log file. Why: you know what happened and what to do. Checked by: eye. Was: compass §11.6.
- **F7 · Every action is reachable by keyboard;** a group is one Tab stop with arrows inside; the keyboard focus ring is visible. Why: hands stay on the keys. Checked by: eye. Was: compass §11.7.
- **F8 · Deleting user data needs a safety copy and Undo** (Delete all data zips everything first). Why: nothing silently disappears. Checked by: `08`. Was: compass §9.

---

## Part G · The work, in order
Each line is a small pull request; the app works after every one. Visible changes (G4, G8, G9) go through Figma first (E2). They are rows in `07` (since 17 Dec); R13's G7 and G8 have rows of their own beside G3 and G4. **The order (decision 0019):** G2 → the hover list (`specs/2026-12-17-hover-list.md`) → G3 → module state reset → G6 → G7 → G9 → G4 → G8 → **Focus rebuilt through the recipe** (G5 and G10 together as one L item, the first module through C5, decision 0016) → **G11 · Links** (decision 0018) → M4 → **Finance** (its spec and Figma, then its build; decisions 0017, 0018), using what Focus taught and starting on the finished kit.

| # | What | Rules it makes true | Gaps (R13) |
|---|---|---|---|
| G1 | **The guards** (done 17 Dec, `guards.test`, `tools/flows/everyday.cjs`): a layers test; a "no module names outside `modules/`" test starting from today's list; one front door per service; click-through checks for the everyday loop (the day log, Close the day, routines, the month; 0015) | B1.1–B1.3 | G5 |
| G2 | **Roles:** offers become the roles list (one / many); the clock, the pill, Home, Settings and Open a day move to roles one by one; the contract gets a version | B3, B5.5, B5.6 | G1 (naming), G5 |
| G3 | **Actions** (done 18 Dec, spec `specs/2026-12-18-actions.md`, decision 0020): the action list becomes one each module declares into; the hard-coded entries move into their modules (B4.6, logging, is G7's) | B4.1–B4.4 | G6 |
| G4 | **One frame:** one top bar and one frame per level; the Calendar, Focus and the tools move onto it, one per pull request; Settings to the centre; the same pages at every level; focus handling in rituals and sheets; Home order and hiding in Settings | C2.2, C3.1, B5.3, B5.9, B6.7 | G3, G4, G9 |
| G5 | **The Focus engine** moves into the Focus module, filling "a timer" | B3.1, C1.1 | G2 |
| G6 | **`boot` split** (done 19 Dec, spec `specs/2026-12-19-boot-split.md`): `boot` only starts the app; its jobs are services in `state/` (modules, journal, commands) and shell pieces (navigate, settings actions, listeners, the PageContext); the core's front doors | B1.3 | M3 |
| G7 | **Dates and logs** (done 19 Dec, spec `specs/2026-12-19-dates-and-logs.md`): one dates front door (`core/dates`); the event log in one shape, logging every action, a line by its ID, test sessions marked | B2.7, B2.9, B4.6 | G11 |
| G8 | **Type and look guards:** the type-scale test, 13 px as screens move, the tooltip test, targets beyond the Journal | D2, D3, D7, D9 | G10 |
| G9 | **The Figma kit** and the pages given their jobs (part 1, the tidy-up: done 19 Dec, decision 0022); white on sky checked for balance | E3, E4, D4 | — |
| G11 | **Links** (after G6, before Finance; decision 0018): the links index, the file watcher, renames, change announcements | B2.11, B2.12 | audit M2 |
| G10 | **The Focus audit:** Focus's levels and its two-click card, against C2 | C2.1, C2.2 | — |

---

## Index: every rule, its check, and where it came from
| Rule | Checked by | Was |
|---|---|---|
| B1.0 one way to do each thing | the review, `open-day.test` | 05 §0.2 |
| B1.1 layers | `modules.test`, `guards.test` | compass §7, 05 §4 |
| B1.2 no module names | `guards.test` | new (R13 G5) |
| B1.3 one front door | `guards.test` | new |
| B1.4 the module list | `modules.test` | 04 §3 |
| B2.1 the core owns the data | `format.test`, `commands.test` | D 16 Dec |
| B2.2 plain Markdown, round trip, IDs | `format.test` | compass §3 §7, 01 |
| B2.3 own folder | `modules.test` | 04 §3 |
| B2.4 commands with Undo | `commands.test`, `undo-name.test` | 05 §4, 04 §6 |
| B2.5 nothing deleted | `commands.test` | 01 |
| B2.6 safe saves | `safe-saves.test` | D 13 Dec |
| B2.7 one dates service | `day-turn.test`, `showtime.test`, `dates.test`, guards B2.7 | 03 §3, 04 §2 |
| B2.8 settings | eye | 05 §5 |
| B2.9 the event log | `events.test`, `usage.test`, `activity.test`, flows usage | R14 §3 |
| B2.10 backups and safety | `restore.test`, `08` | D 13 Dec |
| B2.11 links between items | (G11) | new (0018) |
| B2.12 change announcements | (G11) | new (0018) |
| B3.1–B3.4 roles | `roles.test`, `modules.test`, `guards.test` (B1.2, C1.3, no offers board) | 05 §4, D 16 Dec, R14 |
| B3.5 outside things stay outside | `outside-feeds.test`, `outside-more.test` | 05 §4, D 9 Dec |
| B4.1–B4.2 one list, no clashes | `command-list.test`, `actions.test`, flows `actions` | compass §5; G3 (0020) |
| B4.3–B4.4 declared actions, what goes where | `command-list.test`, `actions.test`, `guards.test`, flows `actions`; eye | R14; `02` R-clear (0014); G3 (0020) |
| B4.5 global keys | `08` | compass §5 |
| B4.6 actions logged | `events.test`, flows usage | new |
| B5.1–B5.2 zones | `audit:layout` | 05 §1, 03 §5, compass §6 |
| B5.3 Home in Settings | eye; (G4) | D 16 Dec, 05 §2 |
| B5.4 Home stays calm | eye | lost 4 Dec |
| B5.5 the clock | flows; by role (`guards.test`) | 02 §1 |
| B5.6 the pill | `ranks.test`; eye | 05 §5, 02 §7 |
| B5.7 dock, menu, strip | flows | 02 §1, 03 §7 |
| B5.8 Full · Compact · Hidden, no hover-only | `view.test`; eye | compass §4 §6, D 2 Dec |
| B5.9–B5.10 tools, growing | eye | 05 §2, D 16 Dec |
| B6.1–B6.3 surfaces, no fifth kind, level or side | `surfaces.test`, the `Kind` type | compass §4 §9, 05 §3, D 19 Nov |
| B6.4 Esc order | `surfaces.test` (partly); eye | 05 §3 |
| B6.5 stacking | eye | 05 §3 |
| B6.6 toggles | `card-toggle.test`, flows | compass §4, D 3 Dec |
| B6.7 focus | eye; (G4) | lost 4 Dec |
| B6.8 verbs only | the read-only type | 05 §4 |
| B6.9 the linked day | types; eye | 05 §4 |
| B6.10 placement on the sides | `audit:layout` | 05 §3 |
| C1.1–C1.5 a module | `modules.test`, types | D 16 Nov, D 16 Dec, 05 §8 |
| C2.1–C2.5 the four levels | `design.test` (words), `audit:layout`; eye | compass §5, 05 §2, D 16 Dec, R14 |
| C3.1–C3.3 frames, skins | (G4); eye | 05 §0.1, 03 §12, D 16 Dec |
| C4.1–C4.3 slots | types, `card-toggle.test`, `audit:layout` | 05 §4 §5 §8 |
| C5 the recipe | the review | 05 §8, the skill |
| C6.1–C6.2 growing | the review | new |
| D1 tokens | `design.test` | compass §6 |
| D2 type scale | (G8) | lost 4 Dec |
| D3 13 px | `design.test`; (G8) | compass §6, D 9 Dec, D 17 Dec |
| D4 contrast, white on sky | axe | compass §6, 03 §2, D 17 Dec |
| D5 readability | eye | lost 4 Dec |
| D6 colour jobs | eye | 03 §1 |
| D7 targets and sizes | `design.test` (Journal); (G8) | compass §6 |
| D8 icons, R-clear | `design.test`; eye | compass §6, 03 §9 |
| D9 own tooltip | (G8) | lost 4 Dec |
| D10 motion, presses during growth | eye | compass §6, 03 §4, 05 §5 |
| D11 words | `design.test` (level names); eye | compass §6, 03 §8 |
| D12 no instructions | `design.test` | compass §6, D 17 Dec |
| D13 words in the spec | the review | D 10 Dec |
| D14 shared parts | `design.test` (partly); eye | compass §6, 03 §7, D 9 Dec |
| D15 the diamond | eye | 03 §1 §7 |
| D16 a count shows what it is | `hover-list.test`, `flows/home` | spec 17 Dec |
| E1–E7 Figma | eye; the review | 01, compass §2.5, 03 §10–11, D 16 Dec |
| F1 permissions | `capabilities.test` | compass §11.1 |
| F2–F8 the desktop app | `08`; eye | compass §9, §11 |
