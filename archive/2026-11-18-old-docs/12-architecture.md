# Chiesa Dashboard · Architecture v1
_16 Nov 2026 · Status: **DECIDED** (all nine decisions in §12 = option A; modules added in §13; phases in 13-roadmap.md). Read with 11-build-handoff.md (what to build), 09-flow-and-mechanics.md (how it behaves) and 10-design-system.md (how it looks). Also used: 07-screen-spec.md, 04b-journal-system.md, 08-preparation.md, decisions.md._

**How to read this:** each part says what I propose and why, in plain words. Where there is a real choice it says "Decision N" and the options are in §12. Nothing here changes a screen.

**Three things I found in the docs that you should know first**
1. **The Tauri overlay test was never run.** 08-preparation says Tauri "must pass experiment 02 (overlay test) before we commit". Experiment 01 passed, but it was built with Electron. Click-through on empty areas is harder in Tauri than in Electron, so this plan runs that test in the first week (§6, §11).
2. **Two day-boundary rules disagree.** 07 says a day ends at 01:00. 09 and the Settings screen say a new day starts at 04:00, a day is late after 01:00, and one row even says "Day closes by itself at 01:00". Decision 1.
3. **The older docs promise an edit trail** ("edits keep every previous version", data "option C: Markdown + markers + hidden history"). The handoff draft has no place for it. Decision 6.

---

## 1. Overview

```
┌──────────────────────────── the app (one Tauri window) ────────────────────────────┐
│                                                                                     │
│  SVELTE UI (TypeScript, runs in the webview)                                        │
│  ┌───────────────┐   ┌─────────────────┐   ┌───────────────────────────────────┐   │
│  │ features/     │──▶│ commands        │──▶│ core/ (plain TypeScript, no UI)   │   │
│  │ screens and   │   │ one door for    │   │ format: Markdown ⇄ entries        │   │
│  │ components    │◀──│ every action    │   │ rules: day clock, late, routines  │   │
│  └───────┬───────┘   └────────┬────────┘   └──────────────────┬────────────────┘   │
│          │ reads              │ Undo stack                    │ reads/writes       │
│  ┌───────▼────────────────────▼───────────┐        ┌──────────▼────────────────┐   │
│  │ state/ (Svelte 5 $state)               │◀───────│ platform/storage          │   │
│  │ journal · nav · clock · focus · undo   │ reload │ read · write · list ·watch│   │
│  └────────────────────────────────────────┘        └──────────┬────────────────┘   │
│                                                                │                    │
│  RUST SIDE (small on purpose)                                  │                    │
│  window + overlay hit-test · tray · global shortcut · autostart · file access ·     │
│  daily backup zip · log file                                                        │
└────────────────────────────────────────────────────────────────┬────────────────────┘
                                                                 ▼
                 Journal folder (Markdown, outside the code repo)  ◀── Obsidian edits it too
                                                                 ▲
                              Syncthing (over Tailscale) copies it to the home server
```

**Who does what, and why**
- **Rust side: only what a web page can't do.** Window flags, click-through, tray, the global shortcut, autostart, file access, the backup zip. Mostly official Tauri plugins plus two or three small commands. You should rarely need to open the Rust code.
- **TypeScript side: all the journal logic and all the UI.** The Markdown parser, the rules (when a day is late, what is due) and the commands live in `core/` as plain TypeScript with no Svelte and no Tauri inside. That makes them easy to read, easy to test, and they will run unchanged on Android later (Tauri's Android app runs the same web code). Decision 2.
- **The files are the truth.** The app keeps a copy of the open files in memory to draw the screen, but every change is written to the file at once, and the screen is always rebuilt from what is in the file. There is no database.
- **One door for actions.** A click, a key, the Undo toast and (later) the AI assistant all call the same command, for example `entry.done`. Nothing changes a file any other way (§5).

**Libraries (short list on purpose)**
| Need | Choice |
|---|---|
| App shell | Tauri 2 |
| UI | Svelte 5 + Vite + TypeScript, no SvelteKit, no router (Decision 8) |
| State | Svelte 5's built-in `$state`, no state library |
| Tauri plugins | `fs` (with watch), `global-shortcut`, `autostart`, `window-state`, `dialog` (pick the Journal folder), `log`, `single-instance` |
| Rust crates | `zip` (backups) and, in slice 10, `reqwest` to ask Syncthing for its status |
| Tests | Vitest |
| Fonts, icons | Jost, Nunito, Kalam bundled in the app (`@fontsource`), Phosphor Light SVGs copied in as needed |
| Markdown, YAML, dates | **no library**: our own small line parser (§3) and the built-in `Date`/`Intl` |

---

## 2. Project structure

Two separate places, as 08-preparation already says: the **code** (git, GitHub private) and the **Journal** (never in the code repo).

```
D:\Project\Personal Dashboard\app\        ← the code (git)
  src-tauri/                              Rust side
    src/main.rs  lib.rs                   plugin setup, tray, shortcut
    src/overlay.rs                        click-through hit-test (§6)
    src/backup.rs                         daily zip (§8)
    tauri.conf.json  capabilities/
  src/
    main.ts  App.svelte
    core/                                 plain TypeScript, fully tested, no Svelte/Tauri imports
      model.ts                            the types (§4)
      format/
        lines.ts                          split a file into lines, keep every line as written
        entry.ts                          one line ⇄ one Entry
        day.ts month.ts future.ts someday.ts routines.ts archive.ts
        chips.ts                          typed shortcuts: "fri", "15.00", "#wo", "jan", "/f"
        paths.ts                          date → file path
        ids.ts                            make a new line ID
      rules/
        time.ts                           journal date (day clock)
        day.ts                            open / late / closed, blank days, moved count
        routines.ts                       what is due today, the 14-day strip
        rituals.ts                        which ritual is due now
        top3.ts
      commands/
        registry.ts                       register · run · undo
        entry.ts  move.ts  top3.ts  archive.ts  routine.ts  ritual.ts  focus.ts  nav.ts
    platform/                             the only folder that talks to Tauri
      storage.ts                          the interface: read · write · list · watch
      storage.tauri.ts                    real files
      storage.memory.ts                   fake files for tests
      window.ts  shortcuts.ts  notify.ts
    state/                                Svelte 5 state (`*.svelte.ts`)
      journal.svelte.ts  nav.svelte.ts  clock.svelte.ts  undo.svelte.ts
      focus.svelte.ts  settings.svelte.ts  status.svelte.ts
    ui/                                   design system (§7)
      tokens.css  fonts.css
      Diamond.svelte  Button.svelte  Chip.svelte  Tag.svelte  Tabs.svelte  ClosePill.svelte
      LevelDots.svelte  Toast.svelte  Card.svelte  Popover.svelte  EmptyState.svelte
      ScrollArea.svelte  Panel.svelte
    journal/                              parts shared by every journal page
      Row.svelte  RowActions.svelte  RowEdit.svelte  OpenLine.svelte
      TagPicker.svelte  MarkPicker.svelte  MoodPicker.svelte
    features/                             one folder per thing in the flow
      home/      Home.svelte Header.svelte TodayCard.svelte Clock.svelte Dock.svelte QuickView.svelte
      day/  month/  future/  someday/  routines/        each: Panel + FullPage
      book/      BookSpread.svelte CaptureBar.svelte Compass.svelte
      rituals/   CloseDay.svelte MonthStart.svelte WelcomeBack.svelte CatchUp.svelte
      search/  capture/  focus/  calendar/  settings/
    keymap.ts                             key + where you are → command name
  tests/
    fixtures/                             real example files, including messy hand-edited ones
    format.test.ts  rules.test.ts  commands.test.ts  chips.test.ts

D:\Dashboard\                             ← your data, the vault (picked on first launch; Syncthing shares this; §3.1)
```

**Naming:** files and folders use the words from the design (Day, Panel, Full page, Quick view, Top 3, open line). A component is named after its Figma part. Commands are `thing.verb` (`entry.done`, `top3.replace`, `day.close`).

**Rule of thumb for "where does this go":** if it knows about Markdown or time rules → `core/`. If it draws → `ui/`, `journal/` or `features/`. If it calls Tauri → `platform/`. If it's remembered while the app runs → `state/`.

---

## 3. Data layer

### 3.1 The data folder (the "vault")
One folder holds everything; each module owns one subfolder (§13). Syncthing shares the whole vault, and you can open it as one Obsidian vault.
```
D:\Dashboard\                    ← the vault (picked on first launch)
  Journal/                       owned by the Journal module
    Days/2026/2026-11-17.md      one file per journal day (also for future dates that have something planned)
    Months/2026-11.md            the month's own plan: Top 3 of the month, "Also this month", intention
    Future.md                    things for a later month with no exact day, one section per month
    Someday.md                   ideas
    Routines.md                  the routines and their rhythm
    Archive/2026-11.md           archived lines, by the month they were archived
  Collection/  Notes/  Finance/  later modules, each in its own folder
  .dashboard/                    shared by the whole app
    settings.json                tags, ritual times, intention lines, reminders (synced: same on every device)
    history/2026-11.<device>.jsonl   the edit trail, one file per device, one line per change (Decision 6)
    conflicts/                   copies Syncthing made when two devices edited the same file
```
Per-device things (window position, last mode, a running Focus timer, the Syncthing key) are **not** in the Journal. They live in the app's own data folder, so the phone doesn't inherit the PC's window position.

Obsidian ignores folders that start with a dot, so `.dashboard` stays out of your way there.

### 3.2 One line = one entry
Every entry is one Markdown list line:

```
- <mark> [time] text [#tag] [extras] [^id]
```

| You see | In the file | Notes |
|---|---|---|
| ◇ task | `- [ ] Buy vitamins #me ^k3f9x2` | a normal Markdown checkbox |
| ◆ done | `- [x] Pay the venue deposit #wo @16.10 ^p81mzq` | `@16.10` = when it was done |
| › moved to another day | `- [>] Request reimbursement #me → [[2026-11-18]] ^t5c0ra` | the original stays here |
| › sent to Month / Future / Someday | `- [<] Year review #me → [[2026-12]] ^m2x9ab` | BuJo "scheduled" |
| ~~cancelled~~ | `- [-] Old plan #fx ^c7d1ee` | stays visible, struck |
| ○ event | `- (o) 19.00 Kelas bahasa Jepang #me remind:15m ^e19abc` | time in front, as on screen |
| – note | `- Phaser fits the dress-up game #fx @14.05 ^n4kq0z` | a plain bullet is a note |
| = mood moment | `- = Tired after the meeting, but okay @17.40 ^d0m3w1` | no tag |
| ◷ focus | `  - ◷ 25 min focus 18.20–18.45` | indented under its task, written by the app |

- **Extras** are small `key:value` words the app reads: `remind:15m`, `moved:3` (on the copy that was moved, as 07 says), `@hh.mm` (when it was logged or done; this is what the Timeline needs).
- **Links** use Obsidian's own `[[2026-11-18]]`, so in Obsidian you can click from the original to the day it moved to.
- **`^id`** is Obsidian's "block ID" and must be the last thing on the line. See 3.4.
- Times are written `19.00`; the app also understands `19:00`.
- Differences from the handoff's draft, all in Decision 5: a note is a plain bullet (the draft used `- – text`, which is awkward to type by hand), `@time` is new, `[<]` is added, the move link is a `[[link]]`, and the moved count sits on the copy.

### 3.3 The files
**Day** `Days/2026/2026-11-17.md`
```markdown
---
date: 2026-11-17
intention: Be actionable with my tasks, so that I don't waste my life.
mood: okay
closed: 2026-11-17T21.15
---
## Top 3
- [ ] Prepare MoE interactive meeting #fx ^a1b2c3
- [ ] WO closing and planning #wo ^d4e5f6
- [ ] Room cleanup #me ^g7h8i9

## Log
- (o) 19.00 Kelas bahasa Jepang #me remind:15m ^e19abc
- [ ] Finish Glow Up Boutique phase 2 #fx ^t4glow
  - ◷ 25 min focus 18.20–18.45
- [ ] Request reimbursement #me moved:3 ^t5c0ra
- Phaser fits the dress-up game #fx @14.05 ^n4kq0z
- [x] Pay the venue deposit #wo @16.10 ^p81mzq
- = Tired after the meeting, but okay @17.40 ^d0m3w1

## Routines
- [x] Water the plants ^r-water
- [x] Vitamins ^r-vitamins

## On my mind
Maybe split the Glow Up phase 2 into two weeks.
```
- Order in `## Top 3` is the rank (1, 2, 3). A task is in Top 3 **or** in Log, never both.
- `## Routines` lists only what was ticked that day. Nothing is written for a routine you skipped, which is how "missing a day never resets anything" stays true.
- `## On my mind` is free text. Anything else you add by hand (another heading, a table, a paragraph) is kept exactly and shown as plain text at the bottom of the Day page.
- **A dated plan lives in that date's day file** (Decision 4). "Rina's fitting, Fri 21, 15.00" is written into `2026-11-21.md` the moment you add it. Month's "Coming up" and the Calendar panel read it from there. One place, no copies.

**Month** `Journal/Months/2026-11.md`: frontmatter `month: 2026-11`, `intention:`, `started: 2026-11-01T08.02` (set by Month start; missing = Month start is still due). Sections `## Top 3` and `## Also this month`, same line format.

**Future** `Journal/Future.md`: one `## 2026-12` heading per month, lines under it. Only things with no exact day. Something with an exact day goes to its day file even if it is months away; the Future page shows both.

**Someday** `Journal/Someday.md`: `## Ideas` with `- [ ] Bake a proper sourdough loaf #me ^id`. A planned idea becomes `- [<] Japanese N4 course → [[2026-11]]` (that is "Picked lately").

**Routines** `Journal/Routines.md`
```markdown
## Routines
- Water the plants rhythm:daily #me ^r-water
- Japanese practice rhythm:4w #me ^r-japanese
- Evening walk rhythm:mon,wed,fri #me ^r-walk
- Clean the desk rhythm:1w #me ^r-desk
- Stretch rhythm:whenever #me ^r-stretch
## Paused
## Archived
```
A day file's tick points at the routine by its ID, so renaming a routine keeps its history.

**Archive** `Journal/Archive/2026-11.md`: the archived line as it was, plus where it came from:
`- [ ] Year review + new intention #me ^y3r0vw from:[[Future]] section:2026-12 archived:2026-11-16T03.20`. Restore puts it back in that file and section.

**Settings** `.dashboard/settings.json`: tags (`{ key: "wo", name: "Wedding organizer", short: "Wo", color: "#C9772E" }`), day-clock times, reminder default, the intention lines, Pomodoro lengths. A tag's `key` never changes; renaming a tag only changes `name`, so no file has to be rewritten (07 said "renaming updates every entry"; this avoids touching hundreds of files).

### 3.4 Line IDs
- An ID is 6 random characters from `a–z0–9` after a caret, like `^k3f9x2`. Routines get a readable one (`^r-water`).
- **When a line moves, the original and the copy keep the same ID.** Obsidian only needs IDs to be unique inside one file, and the two lines are in different files. So "where did this come from" and "how many times has it moved" are answered by looking for the same ID. No extra bookkeeping.
- **Proposal: every entry gets an ID** (Decision 3). The app adds one the first time it saves a file that has lines without one (for example lines you typed in Obsidian). This is what lets commands, Undo, Search ("open and highlight this entry"), reminders and later the AI assistant all point at an exact line, even after the file changed underneath.
- In Obsidian the ID is hidden in reading view and shown small at the end of the line while editing.

### 3.5 Parser and serializer: never break a hand-edited file
The parser does not turn the file into a tree and print it again (that is how tools reformat your notes). It works line by line:

1. Split the file into lines. **Every line is kept exactly as written** (`raw`).
2. Each line is recognised as: frontmatter, heading, entry, child line, or "other". An entry gets parsed fields **next to** its raw text.
3. When a command changes an entry, only that line is rewritten from its fields. Every other line is written back from `raw`, byte for byte.
4. Lines the parser doesn't understand are "other": kept, never changed, never dropped. A line that almost looks like an entry but isn't valid is also "other" (shown as plain text), never "fixed".
5. Frontmatter is handled the same way: we read the keys we know, and write back unknown keys untouched.

The guarantee, enforced by tests: **read a file and write it straight back = the identical file.** And: change one entry = exactly one line differs.

Writing a file: write to a temp file next to it (`.2026-11-17.md.tmp`), then rename over the original. A crash or power cut can't leave a half-written day. The temp pattern goes into Syncthing's ignore list.

### 3.6 Watching the files (Obsidian, Syncthing)
- The app watches the Journal folder. When a file changes on disk and it wasn't our own write, the app re-reads it and the screen updates. Your half-typed line in the open line is not touched, because a draft lives in the input, not in the file.
- **Before every write** the app checks the file is still what it last read (size + modified time, then content). If Obsidian or Syncthing changed it in between: re-read, apply the command again to the fresh content (commands point at a line ID, so this works), then write. If the target line no longer exists, the command stops and a toast says so. Nothing is overwritten blindly.
- **Syncthing conflicts.** When two devices change the same file before syncing, Syncthing keeps the newer one under the real name and renames the other to `2026-11-17.sync-conflict-<date>-<time>-<device>.md`. In v1 this is rare, because only the PC writes. v1 behaviour: the app notices the file, moves it to `.dashboard/conflicts/`, and the status chip says "1 file has two versions" with a Settings row that opens both. **No automatic merge in v1.** Because every line has an ID, a safe merge ("add the lines the other copy has and this one doesn't") is possible later, and should arrive with the phone.
- Recommended Syncthing settings (no code): turn on **Staggered file versioning** for the Journal folder on the home server, so the server keeps old versions of every file.

---

## 4. Domain model and rules

### 4.1 Types (short version of `core/model.ts`)
```ts
type Mark  = 'task' | 'event' | 'note' | 'mood' | 'focus';
type State = 'open' | 'done' | 'moved' | 'scheduled' | 'cancelled';   // tasks only

interface Entry {
  id: string;                 // "k3f9x2"
  mark: Mark;
  state: State;
  text: string;
  tag?: string;               // tag key, "wo"; default "me"; moods have none
  time?: string;              // events: "19.00"
  loggedAt?: string;          // "@17.40"
  remind?: number;            // minutes before
  moved?: number;             // times moved so far (on the copy)
  link?: string;              // "2026-11-18" or "2026-12": where it went
  children: Entry[];          // focus lines
}

interface DayFile    { date: string; intention?: string; mood?: Mood; closedAt?: string;
                       top3: Entry[]; log: Entry[]; routinesDone: string[]; onMyMind: string; }
interface MonthFile  { month: string; intention?: string; startedAt?: string; top3: Entry[]; tasks: Entry[]; }
interface Routine    { id: string; name: string; rhythm: Rhythm; tag?: string; status: 'active'|'paused'|'archived'; }
type Rhythm = { kind:'daily' } | { kind:'perWeek'; n:number } | { kind:'days'; days:Weekday[] } | { kind:'whenever' };
```
Each file type also carries its original lines (§3.5) so it can be written back safely; that part is hidden from the UI.

### 4.2 The rules (pure functions, each gets "now" as an input so tests can fake the clock)
| Rule | Function | What it answers |
|---|---|---|
| Day clock | `journalDate(now, settings)` | which day page is "today" (Decision 1) |
| Day status | `dayStatus(day, now)` | `open` · `canClose` (from 21:00) · `late` · `closed` |
| Blank days | `blankDays(days, now)` | days with nothing logged since the last logged day |
| Rituals | `ritualDue(state, now)` | one of: Welcome back (3+ days away) → Month start (first open in a new month, or pushed with Later) → Close yesterday / Catch up → Close the day. Order as in 09 §9 |
| Moving | `moveEntry(entry, from, to)` | original becomes `[>]` with a link, copy appears with `moved:n+1`; label is red from 3 |
| Top 3 | `canAddTop3(day)` | max 3 per day; a 4th asks which to replace (it goes back to the log); moving or cancelling a Top 3 task frees its slot, done keeps it |
| Routines | `routinesDue(routines, date, weekTicks)` | daily: always · N a week: until N ticks this week (Mon–Sun) · set days: on those days · whenever: never "due" |
| 14-day strip | `routineStrip(routine, days)` | filled/empty for the last 14 days |
| Month start | `monthStartItems(lastMonth, future)` | what to carry over, what lands from Future |
| Reminders | `remindersDue(today, now, snoozed)` | events whose time minus `remind` has passed |
| Typed dates | `resolveDate("14 jan", today)` | a date already past this year rolls to next year (07 rule 7) |

`state/clock.svelte.ts` ticks every 30 seconds and holds `now`. Everything time-based (the clock face, late/red, reminders, rituals due) is derived from that one value, so nothing has its own timer. A running Focus session stores when it started and how long it is, not a countdown number, so it stays correct through sleep and restart.

---

## 5. App state and UI architecture

### 5.1 State
Svelte 5's built-in reactive state, in a few small modules. No library.

| Module | Holds |
|---|---|
| `journal.svelte.ts` | the parsed files that are open (today, the shown day, this month, Future, Someday, Routines) and a loader for the rest |
| `nav.svelte.ts` | where you are (see 5.4) |
| `clock.svelte.ts` | `now`, the journal date |
| `undo.svelte.ts` | the Undo stack and the current toast |
| `focus.svelte.ts` | the running session |
| `settings.svelte.ts` | settings.json |
| `status.svelte.ts` | saved time, sync status, conflicts, errors |

Components read these and call commands. A component never writes a file and never changes journal state directly.

### 5.2 The command system
```ts
interface Command<P> {
  name: string;                       // "entry.done"
  title: string;                      // "Mark done"   (for the keymap list, and later for the AI)
  run(ctx: Ctx, params: P): Promise<Result>;
}
interface Result {
  undo?: () => Promise<void>;         // how to take it back
  toast?: string;                     // "✓ Archived “Year review” "
}
// everywhere in the app:
await run('entry.done', { file: '2026-11-17', id: 'k3f9x2' });
```
- A command receives plain data (names, IDs, text), reads the file through `storage`, changes entries with `core/` functions, writes the file, and returns how to undo it.
- **Keyboard:** `keymap.ts` is one table: key + context (row focused, open line, panel, Full page) → command name. The Settings "Shortcuts" list is generated from it.
- **Buttons** call the same `run(...)`.
- **History:** `run` appends one line to the history file for every command that changed a file (Decision 6).
- **Later, the AI assistant** gets the list of commands (name, title, parameters) as its tools and calls `run`. It can do exactly what you can do, it shows up in Undo and in the history, and nothing has to be rebuilt for it.

First commands (slice 2): `entry.add` · `entry.done` / `entry.undone` · `entry.edit` · `entry.cancel` · `entry.move` · `entry.setTag` · `entry.archive` / `archive.restore` · `top3.add` · `top3.replace` · `top3.remove`. Later: `routine.*`, `day.close`, `month.start`, `focus.*`, `capture.add`, `nav.*`.

### 5.3 Undo
- A stack of the last 20 results that have an `undo`. The toast's Undo button undoes the newest one and stays for 10 seconds, as designed.
- Undo is itself careful: it finds the line by ID in the fresh file and reverses the change. If something else has changed that line since, it says so and does nothing.
- `Ctrl+Z` can call the same thing for free. It isn't in the keyboard map today; say if you want it.
- The stack is in memory only. After a restart there is no Undo, but nothing is lost: archived lines are in the Archive and every change is in the history.

### 5.4 Navigation
One small state object, no router:
```ts
nav = {
  level: 'home' | 'quick' | 'panel' | 'full',
  page:  'timeline' | 'day' | 'month' | 'future' | 'someday' | 'routines',
  date:  '2026-11-17',                 // the day or month being shown
  tool:  null | 'calendar' | 'focus' | 'search' | 'capture' | 'settings' | 'menu',
  ritual: null | { kind, step },
  popover: null | {...},               // tag picker, Top 3 is full, edit row
}
```
`nav.back` (Esc) closes the topmost thing in this order: popover or edit → tool → ritual (asks nothing, "Not now") → one level down (full → panel → quick → home). `App.svelte` draws Home always, then the level, then the tool, then overlays (toast bottom centre, card above the clock, notification top right), matching the layout rules.

---

## 6. Window and OS

**One window.** Borderless, the size of the right monitor, always on top in overlay mode. Capture, Search, Settings and rituals are drawn inside it. A second window would need its own state and focus handling for no gain.

**Two modes (07 §0):**
- **Standalone:** the window has its own background (the sky wash). Normal clicks everywhere.
- **Overlay:** the window is transparent; only the widgets are drawn; clicks on empty areas go to the game.

**Click-through is the risky part.** Tauri can make a whole window ignore the mouse (`setIgnoreCursorEvents`), but unlike Electron it has no built-in "let clicks through only where the page is transparent". The plan:
- A small Rust loop reads the mouse position about 30 times a second.
- The UI tells Rust the rectangles of everything clickable whenever the layout changes (Home's widgets, an open panel, a toast).
- Mouse over a rectangle → the window takes clicks. Mouse over empty space → the window ignores them.
- Fallback if that feels laggy or flickers: several small windows (left column, dock, toast) instead of one big transparent one. Last resort: Electron, which already passed experiment 01. That would reopen the Tauri decision, so I'd ask you first.
- **This is tested in week one** (§11 tasks 2–3), before anything is built on top of it. Decision 7.

**The rest**
| Need | How |
|---|---|
| Stay on the right monitor | `window-state` plugin remembers position and size per mode; on first launch the app picks the non-primary 1920×1080 monitor |
| Global Ctrl+. | `global-shortcut` plugin. Pressing it shows the window if hidden, opens Capture and focuses the line. This and a click are the only things that take focus from the game (07 rule 11). Key is configurable; Ctrl+Alt+Space stays unused |
| Tray | Show/Hide · Standalone/Overlay · Open Journal folder · Quit |
| Autostart | `autostart` plugin, a switch in Settings, off by default |
| One copy only | `single-instance` plugin: starting it twice just shows the running one |
| Reminders | drawn inside the app (the notification card, top right). No Windows notifications in v1, which matches "only while the app runs" |
| Not in the taskbar in overlay mode | `skipTaskbar` when overlay is on |

---

## 7. Design tokens and components

**Tokens: Figma variables → CSS variables.** For v1 this is one hand-written file, `ui/tokens.css`, copied from the tables in 10-design-system.md (about 70 values). Names match Figma with `/` turned into `-`:
```css
:root {
  --ink-primary: #3E4066;   --ink-secondary: #6A6C8C;  --ink-placeholder: #9A9CB8;
  --accent-sky: #33B9EE;    --accent-sky-soft: #E4F7FD; --accent-sky-deep: #0B8DC2;
  --journal-paper: #FBFAF4; --ritual-purple: #8A7BEF;   --signal-red: #EF4A5B;
  --space-1: 4px; … --space-9: 72px;
  --radius-chip: 6px; --radius-row: 8px; --radius-button: 10px; --radius-paper: 14px; --radius-glass: 16px; --radius-toast: 18px;
  --shadow-card: 0 8px 24px rgb(62 64 102 / .12);  --shadow-panel: … .16;  --shadow-pop: … .18;
  --motion-fast: 120ms; --motion-base: 200ms; --motion-slow: 320ms;
}
```
Rules: components use only variables, never a raw hex or pixel size for colour, spacing, radius or shadow. Tag colours come from settings.json and are set as a `--tag` variable on the chip. Text styles are classes (`.title-l`, `.body-m`, `.label-s`) named after the Figma text styles. Dark mode later = a second block of the same variable names; no component changes. A script that exports the variables from Figma is worth it only when dark mode arrives.

**Components** follow handoff §6, in three layers so it's clear what may depend on what:
1. `ui/` primitives: know nothing about the journal (Diamond, Button, Chip, Tag, Tabs, ClosePill, LevelDots, Toast, Card, Popover, EmptyState, ScrollArea, Panel).
2. `journal/` parts: know about entries (Row, RowActions, RowEdit, OpenLine, the pickers). The same Row is used in the Panel, the Full page, the Quick view and Search results; only its size class differs.
3. `features/` screens: put parts together and call commands.

Each component gets the states from the states board (default, hover, pressed, keyboard focus) from day one, and one `--focus-ring` style shared by all.

---

## 8. Errors, logging, backups

- **A bad line never stops the app.** Unknown lines are shown as plain text (§3.5). A file that can't be read at all shows a card on that page ("Couldn't read 2026-11-17.md · Open in Obsidian") and the rest of the app keeps working.
- **A failed write** (disk full, file locked) keeps your text in the line, shows a red status chip "Not saved · Retry", and never pretends it saved. The "Saved 18:42" time in the status only moves after a real write.
- **Log file** via the `log` plugin, in the app data folder, 7 days kept. Settings gets "Open log folder". Errors include which command ran and on which file.
- **Backups, two layers:**
  1. The app zips the Journal folder once a day (first launch after the day starts) into the app data folder, keeps the last 30. Settings: "Last backup · Open backup folder". Decision 9.
  2. Syncthing's staggered versioning on the home server keeps old versions of each file (settings only, no code).
- **History file** (Decision 6) is a third safety net: every change the app ever made, in order.

---

## 9. Testing

**Automatic (Vitest, runs in seconds, no window needed), in this order of importance**
1. **Round trip:** for every file in `tests/fixtures/` (including deliberately messy ones: extra headings, tables, tabs, Windows line endings, emoji, a half-broken entry), parse then write = identical bytes.
2. **One change = one line:** run a command, compare files, only the expected line differs.
3. **Every command and its undo:** run, undo, the file is identical to the start.
4. **Rules with a fake clock:** 00:30, 01:00, 03:59, 04:00, 21:00; a month boundary; a 3-day gap; a year roll ("14 jan" typed in November).
5. **Typed shortcuts:** "fri 15.00 #wo", "tomorrow", "21 nov", "jan", "/f …", an unknown tag.
6. **External change during a write:** the fake storage changes the file between read and write; the command re-applies or stops cleanly.

Tests use `storage.memory.ts`, so no real files are touched.

**By hand (a short checklist per slice, kept in `app/CHECKLIST.md`)**: the window on the right monitor over Chill with You, click-through, Ctrl+. from another app, edit a file in Obsidian while the app is open, kill the app mid-typing, unplug the network, sleep and wake with Focus running, and "does this screen match Figma" for the screens of that slice.

No automated UI tests in v1. They cost more time than they save at this size.

---

## 10. Ready for later (and what not to build yet)

| Later thing | Prepare now (cheap) | Do NOT build yet |
|---|---|---|
| **AI assistant** | every action is a command with a name, title and plain-data parameters; history file records who ran it (`by: "user"`) | any AI code, chat UI, command descriptions for a model |
| **Android** | all logic in TypeScript; only `platform/` touches Tauri; storage behind an interface; sizes from tokens | touch layouts, the Android project, Syncthing on the phone |
| **Calendar module** | dated things live in day files (the "date spine"); events are entries with a time | calendar accounts, an events database, recurring events |
| **Collection, Notes, Finance** | the module contract in §13: Journal is built as module number one, so the next module only fills in the same form | loading modules from outside the app, a module store, per-module settings screens beyond one section |
| **Automatic conflict merge** | every line has an ID | the merge itself (v1 only detects) |
| **Dark mode** | colours only through CSS variables | the dark theme |
| **Edit trail UI** | the history file is written from day one | "edited 14:02" and the history viewer |
| **Game layer** | nothing | anything |

Also deliberately out of v1: Windows notifications, a background tray-only notifier, search index or database, multi-window, settings sync conflicts handling beyond "newest wins".

---

## 11. Slice 1 in detail (the skeleton), about 1 hour per task

Goal of the slice: the app opens on the right monitor, shows today's real Top 3 from a Markdown file, ticking one writes the file, and an edit in Obsidian shows up in the app. Tasks 2–3 are the overlay test that decides Decision 7.

| # | Task | Done when |
|---|---|---|
| 1 | Install Rust, the C++ Build Tools, check WebView2 and Node (run `prep/check-my-pc.ps1`). Create the project (`npm create tauri-app`, Svelte + TypeScript). First commit to a private GitHub repo | a window opens saying hello; `npm run tauri dev` works; the repo is on GitHub |
| 2 | **Overlay test A:** make the window borderless, transparent, always on top, on the right monitor. Put a text box and a button in it | over Chill with You (borderless window mode) you see the game behind, can type in the box, the game keeps 60 FPS |
| 3 | **Overlay test B:** click-through. The Rust mouse loop + one rectangle from the UI | clicking empty space reaches the game; clicking the button works; no flicker when crossing the edge. **Stop here and tell me the result** |
| 4 | `tokens.css`, fonts bundled, text-style classes; a throwaway test page with swatches and type | the test page matches the "Foundations" section in Figma side by side |
| 5 | Home, static: Header (date, greeting, intention) and Today card with made-up data | looks like "Home · default" in Figma at 1920×1080, left column at x 72 |
| 6 | Home, static: Clock (time, date, plain ring; the sky colours come later), Focus diamond, Dock | the whole of Home is in place; nothing is clickable yet |
| 7 | `core/format`: lines + entry parser for a day file, with fixtures | round-trip test passes on 5 fixture files, including one hand-edited messy file |
| 8 | Serializer + "change one entry" + ID maker | "one change = one line" test passes; a line without an ID gets one on save |
| 9 | `platform/storage`: pick the Journal folder on first launch, remember it, read today's file, create it if missing (using the day clock) | start the app with an empty folder → `Days/2026/…md` appears; start it again → no folder question |
| 10 | Command system with its first command, `entry.done`; the Today card shows the real Top 3; clicking a diamond runs the command | tick a task in the app → the file shows `[x]` and `@time`; the toast offers Undo and Undo works |
| 11 | File watcher | change a task's text in Obsidian → the card updates within a second, no restart |
| 12 | Live clock (`clock.svelte.ts`), the header date follows the journal date, window position remembered, tray with Show/Hide and Quit | leave it open across the day change and the page turns by itself; restart → same monitor, same place |

After task 12 you have something you can leave open all day, and the riskiest technical questions (overlay, file safety, external edits) are already answered. Slice 2 (the Day panel) then makes it usable as a journal.

---

## 12. Decisions (all decided 16 Nov: option A in every one)
Kept here as the record of what was chosen and what the alternatives were.

**1. The day clock** (the docs disagree)
- **A (my pick, follows 09):** a journal day runs from 04:00 to 04:00. From 21:00 the app offers Close the day. If it isn't closed by 01:00 it turns red ("late"), but it is still the same day's page until 04:00. At 04:00 the new day starts and yesterday stays "not closed" until you close it. Example: a mood line at 02:30 lands on yesterday's page. The Settings row "Day closes by itself at 01:00" gets renamed "Late after 01:00", because nothing closes by itself.
- **B (07):** a day ends at 01:00. Example: a line at 02:30 lands on the new day; there is no red period on the same day.
- **C:** like A, and the app really does close the day by itself at 01:00 (open tasks move to tomorrow without asking).

**2. Where the journal logic lives**
- **A (my pick):** in TypeScript. One language for logic and UI, you can read and change it, the same code runs on Android later.
- **B:** in Rust. Faster and stricter, but a second language to learn for every rule change, and speed is not a problem at this size.

**3. Line IDs**
- **A (my pick):** every entry gets `^abc123`. Everything can point at an exact line (Undo, Search, reminders, the AI later, merging later). Cost: 8 small characters at the end of each line in Obsidian's edit view.
- **B:** only lines that were moved or archived get one. Cleaner files; but Undo and "open this search result" must find lines by matching text, which fails when two lines say the same thing.

**4. Where a dated plan is stored**
- **A (my pick):** in that date's day file. "Rina's fitting Fri 21" is written into `2026-11-21.md` now; Month and Calendar read it from there. One copy.
- **B:** in the Month file, and copied into the day file when that day comes. Two copies that can disagree.

**5. The line format**
- **A (my pick):** as in §3.2: a note is a plain bullet, `@17.40` records when something was logged or done (needed by the Timeline), `[<]` for "sent to Month/Future/Someday", `→ [[2026-11-18]]` as a clickable link, the moved count on the copy.
- **B:** keep the handoff draft exactly (`- – note`, no logged time, count on the original). The Timeline then can't show when notes and moods were written.

**6. The edit trail** (promised in 04b and 07, missing from the handoff)
- **A (my pick):** the app writes every change to a hidden history file from day one, but v1 has no screen for it. Costs almost nothing; you can never lose a previous version; the "edited" view can come later.
- **B:** history file **and** the "edited 14:02 · see history" view in v1 (about one extra slice).
- **C:** no history. Simplest, but an overwritten line is gone and it can't be added back later for old entries.

**7. Overlay mode**
- **A (my pick):** test it first (tasks 2–3), with one transparent window and the mouse loop. If it fails, fall back to several small windows; I come back to you before considering Electron.
- **B:** build standalone first and leave overlay to slice 9 as the handoff says. Risk: finding out in week ten that the window approach has to change.

**8. UI project setup**
- **A (my pick):** Svelte 5 + Vite, no SvelteKit. Fewer files and concepts; the app has no pages or URLs, so a router adds nothing.
- **B:** SvelteKit (Tauri's default template). More convention and docs, but routing, layouts and adapters you won't use.

**9. Backups**
- **A (my pick):** a daily zip on the PC (last 30) plus Syncthing versioning on the home server.
- **B:** only Syncthing versioning. No backup code; but if the server is off for a week there is no backup.

**Things I assumed (tell me only if one is wrong)**
- Past days are editable straight away (09), not read-only first (07).
- The intention is one of your lines in Settings, rotating daily (07); the day file records which one was shown.
- Renaming a tag changes its name in Settings only; the `#key` in files never changes.
- The Journal folder is separate from the project folder and you pick it on first launch (for example `D:\Dashboard`, with `Journal/` inside it).
- Reminders are drawn inside the app only; no Windows notifications in v1.
- Search reads the files directly and matches text; no index or database in v1.
- `Ctrl+Z` is not added unless you ask.
- Future shows one quarter at a time (07), as drawn ("Oct – Dec 2026").

---

## 13. Modules (added 16 Nov)

**The idea.** Every item in the Home menu is a module, and its sub-menu is that module's pages: Journal → Day · Month · Future · Someday · Routines. Collection, Calendar, Notes, Finance and whatever comes later are built the same way. A module can be switched on or off in Settings without touching the others. The only thing modules share is the **date system**: each module can say "I have these things on these dates", and the clock, the Calendar, the Timeline and reminders show them without knowing which module they came from.

```
            ┌────────────── CORE (always on) ──────────────┐
            │ Home shell: header, clock, dock, menu         │
            │ date spine · commands + Undo · storage        │
            │ search · capture · settings · reminders       │
            └──────▲──────────▲──────────▲──────────▲───────┘
   "my pages,      │          │          │          │      modules never import
    my commands,   │          │          │          │      each other, only core
    my dates"  ┌───┴───┐  ┌───┴────┐ ┌───┴───┐  ┌───┴────┐
               │Journal│  │Calendar│ │ Notes │  │Finance…│
               └───────┘  └────────┘ └───────┘  └────────┘
               Journal/    (accounts)  Notes/     Finance/      ← one vault subfolder each
```

### 13.1 What a module is
A folder under `src/modules/<id>/` with one `module.ts` that fills in this form:
```ts
interface Module {
  id: 'journal';                      // also its vault folder: Journal/
  name: 'Journal';  icon: 'book';     // the diamond in the Home menu
  pages: Page[];                      // the sub-menu on the shelf, in order
  commands: Command[];                // what it can do (§5.2)
  dateSource?: (from: string, to: string) => Promise<DateItem[]>;   // what it puts on the calendar
  searchSource?: (query: string) => Promise<SearchHit[]>;           // what Search can find in it
  captureTargets?: CaptureTarget[];   // prefixes for the capture bar: /f Future, /s Someday …
  widgets?: Widget[];                 // small cards for Home, the Quick view and the Full page corner
  settings?: Component;               // one section in Settings
  rituals?: Ritual[];                 // things that open by themselves (Close the day, Month start)
}
interface Page { id: 'day'; name: 'Day'; icon: string; panel: Component; fullPage?: Component; }
```
- `src/modules/index.ts` is the list of modules built into the app. Adding a module = one new folder + one line there. Nothing is downloaded or loaded from outside the app.
- `settings.json` has `"modules": { "journal": true, "collection": false }`. **Off** means: gone from the menu, its dates and search results stop showing, its shortcuts are inactive. **Its files stay exactly where they are**; switching it back on brings everything back.
- The Home menu, the shelf, the Panel tabs, the Full page ribbons, the keymap list and the Settings sections are all drawn from this list. Nothing in the shell says "Journal" by name.

### 13.2 The date spine (the connector)
```ts
interface DateItem {
  date: string;            // "2026-11-21"
  time?: string;           // "15.00"; none = all day
  end?: string;
  title: string;           // "Rina's fitting"
  kind: 'event' | 'task' | 'due' | 'info';
  module: string;          // "journal"
  tag?: string;            // colour
  remind?: number;         // minutes before
  open: { command: string; params: object };   // what happens when you click it
}
```
- Core asks every enabled module "what do you have between these two dates?" and merges the answers. The users of that list are the clock ring, the Calendar panel, the Timeline, Month's "Coming up" and reminders.
- Examples: Journal gives events and dated tasks from the day files. Calendar (later) gives events from your email calendars, read-only. Finance gives "installment due on the 25th". Collection gives "new episode on Friday". Notes gives nothing unless a note has a date.
- A module that wants to **put** something on a date doesn't write another module's files. It runs a core command (`dates.add`), and the Journal's day file receives it, because the day file is the one home for dated plans (Decision 4).
- This is the only bridge. A module may link to a day with `[[2026-11-21]]` in its own Markdown, which also works in Obsidian.

### 13.3 Rules that keep modules detachable
1. A module imports from `core/`, `ui/`, `journal/`-style shared parts and `platform/`, **never from another module**. A lint rule checks this.
2. A module reads and writes only its own vault folder. Shared things (tags, settings) go through core.
3. Core never names a module. If the Journal were switched off, Home would still start (with an empty menu and a clock).
4. Tags are core, so the same FX / Wo / Tm / Fnb / Me work in every module.
5. Capture, Search and reminders are core services that modules plug into; Focus is a small module of its own under Tools.

### 13.4 What changes in the rest of this document
- `src/features/day|month|future|someday|routines|rituals|book` move to `src/modules/journal/`. `features/` keeps only the shell and core tools (home, search, capture, calendar, settings). `src/modules/focus/` holds Focus.
- `core/dates.ts` is new (the spine). `core/modules.ts` holds the `Module` type and the registry.
- `nav.page` becomes `{ module, page }`.
- The vault layout in §3.1 already reflects one folder per module.
- Cost now: about two extra one-hour tasks in Phase 1 (the registry, and the menu drawn from it). The spine itself is built in Phase 3, when Month and the Calendar panel first need it; until then the Journal is its only source.

### 13.5 What this is not
Not a plugin system. Modules are part of the app's code and are switched on or off; they can't be installed from files or the internet. That keeps it small and safe, and can be opened up later if it's ever worth it.

---

## 14. Tech stack: recommendations
Nothing in the decided stack should change. These are the additions and the one warning.

| Area | Recommendation | Why |
|---|---|---|
| Shell | **Tauri 2**, confirmed by the overlay test in Phase 0. If the test fails after the fallback, Electron is the plan B (it passed experiment 01) | the only real risk in the stack; find out first |
| UI | **Svelte 5 + TypeScript + Vite**, plain CSS with the token variables. No Tailwind, no component library | the design is custom; a library would fight it |
| Checks | `svelte-check` + ESLint + Prettier, run on save and before each commit | catches mistakes for you while you learn |
| Tests | **Vitest** | same toolchain as Vite, nothing extra to set up |
| Package manager | **npm** | already installed with Node; one less tool |
| Editor | VS Code with the Svelte, rust-analyzer and Tauri extensions | |
| Code backup | Git + a private GitHub repo, one commit per finished task | |
| Data | Markdown files in the vault, no database. If Search ever feels slow (thousands of files), add a small SQLite index that can be deleted and rebuilt from the files | files stay the truth |
| Sync | Syncthing over Tailscale, with staggered versioning on the home server | decided |
| Reading on the side | Obsidian pointed at the vault | your fallback if you ever stop using the app |
| Later: Calendar accounts | read-only calendar feeds (ICS / CalDAV) fetched by the Rust side into `.dashboard/calendars/`, shown through the date spine | no dependence on Google's or Notion's apps |
| Later: Android | Tauri's Android build with the same TypeScript core, starting with capture only; Syncthing-Fork on the phone | |
| Later: AI assistant | a local model served by Ollama (your Arc B580 can run a small one), talking to the app through the command list | no cloud needed; commands are already the tool list |
| Later: Finance | plain Markdown tables or CSV per month in `Finance/` | Obsidian-readable, easy to total |

---

## 15. Module API (decided 16 Nov: option B, "built in, shaped like plugins")
Modules stay inside the app's code, but a module never imports the app's internals. It exports one `setup` function and receives one `api` object; that object is everything it may use.

```ts
// src/modules/finance/module.ts
export default defineModule({
  id: 'finance', name: 'Finance', icon: 'wallet',
  setup(api) {
    api.pages.add({ id: 'month', name: 'This month', panel: MonthPanel });
    api.commands.add({ name: 'finance.addExpense', title: 'Add expense', run: addExpense });
    api.dates.provide(async (from, to) => dueInstallments(await api.files.read('installments.md'), from, to));
    api.search.provide(q => findInFinance(q));
    api.capture.add({ prefix: '/m', label: 'Finance', run: addExpenseFromText });
  },
});
```

| `api.` | What a module can do with it |
|---|---|
| `files` | read · write · list · watch, **only inside its own vault folder** (`Finance/`) |
| `dates` | `provide(...)` its dated items; `get(from, to)` everyone's items; `add(...)` a dated line to a day |
| `commands` | add its commands; `run` any command by name (this is also how it would ask another module to do something) |
| `pages` | its sub-menu pages (Panel, optional Full page, Quick view widget) |
| `search`, `capture` | plug into Search and the capture prefixes |
| `rituals`, `reminders` | things that open by themselves; reminders for its dated items |
| `settings` | its own section and its own stored options |
| `tags`, `clock` | the shared tags; the current journal date and time |
| `ui` | the shared components (Row, OpenLine, Chip, Panel, EmptyState, …) and tokens |
| `toast`, `nav` | show a toast with Undo; open a page |

Rules: a lint rule forbids `modules/x` importing from `modules/y`, `state/`, `platform/` or `features/`. The `api` is expected to change while only Journal and Focus use it; it is frozen for the first time when the third module is built. Moving to real, installable plugins later means loading the same `setup(api)` from a file instead of from the app.

## 16. Fixes from the last review (16 Nov, applied)
- **Duplicate IDs:** if a file has the same `^id` twice (a line copied in Obsidian), the second one gets a new ID on the next save.
- **Moving back:** moving a task back onto a day that still holds its `[>]` original re-opens the original instead of adding a copy, so one file never holds two lines with one ID.
- **History is per device:** `.dashboard/history/2026-11.<device>.jsonl`. One shared append-only file would conflict as soon as a second device writes.
- **After midnight:** entries logged between 00:00 and the day start (04:00) belong to the previous day and sort after 23:59 on the Timeline.
- **Times in text:** a number like `2.50` is only read as a time when it is a valid clock time and the chip is shown; Backspace turns it back into text. Inside files, a time is only read right after `(o)` or as `@hh.mm` at the end.
- **File access:** the vault is outside the app's default folder, so the chosen path is granted and remembered with Tauri's persisted-scope plugin.
- **Syncthing ignore list:** `.*.tmp`, `.obsidian/workspace*`.
- **Archiving a task** takes its indented child lines (focus lines) with it.

## 17. Decisions after the review (16 Nov) and how the build runs
1. **Day files belong to the core.** `Days/` sits at the top of the vault and is the date system itself. Any module adds a line to a day through `api.dates.add`. The Journal module is the pages over the days plus `Journal/Months`, `Future.md`, `Someday.md`, `Routines.md`, `Archive/`.
2. **The Full page (Book) stays in v1**, as its last phase. The reason to postpone it was Chiesa's building time; Claude now builds it, so it is only a question of order.
3. **Blank days are calm.** Red is only for "yesterday not closed". Blank days use ritual purple ("2 quiet days · add a line?"). The Home button turns red only for an unclosed day.
4. **Capture shortcut default: Ctrl+Alt+.** (Ctrl+. is VS Code's Quick Fix). Still configurable.
5. **Journal in Obsidian from now**, in the agreed format; a template is in `app/vault-template/`.
6. **Early usable point:** add a line and tick it from Home before the module menu is built.
7. **Claude builds everything.** Code stays readable without being simplified: small files named after the design's words, a short comment at the top of each file saying what it is for, comments for the "why", no clever tricks, tests next to the logic.
8. **The Calendar is a v1 module**, not a later one: the date spine plus a Calendar module (Month · Week · Agenda, and the small panel from the clock) drawn in the existing design language. It shows everything every module puts on a date and can add events (written to the day files). Email-calendar accounts stay after v1.

**How the build runs**
- Claude writes and tests in its own workspace (automatic tests, type checks, and real-browser screenshots of every screen compared with Figma), then delivers the source to `D:\Project\Personal Dashboard\app`.
- Only Chiesa's PC can run the real window, so each phase ends with a short hand test listed in `app/docs/BUILD-LOG.md` (overlay, shortcut, tray, files in Obsidian).
- One phase per chat, started in this Project, so each chat stays small. `BUILD-LOG.md` and these docs carry the state between chats.

Sources checked for §3.6 and §6: [Syncthing · Understanding synchronization](https://docs.syncthing.net/users/syncing) (conflict files), [Tauri issue 11461](https://github.com/tauri-apps/tauri/issues/11461) (click-through reports on Windows).
