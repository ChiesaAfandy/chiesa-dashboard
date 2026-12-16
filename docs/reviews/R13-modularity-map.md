# R13 · How modular the app really is (16 Dec 2026)

_Matches app 1.14.0 (14 Dec 2026). Step 1 of "Rewrite the foundation" (`07`, Now). It maps, from the code at `v1.14.0` (commit 63e88d4), what the rules say against what the code does. Step 2 (the interview) and step 3 (the foundation doc) build on it. Every number here comes from a grep of `src/` on 16 Dec and is approximate where marked ~._

## 0. The gate: the usage report (16 Dec)
`node tools/pc/usage-report.cjs` over `D:\Dashboard\Journal` (view log since 1.12.0: **3 days**, 14–16 Dec, and 14 Dec was mostly the `08` run):
- **Opened:** Journal small sheet (15 opens on 3 days) and expanded sheet (14 on 3 days), the Day full page (4) and Timeline full page (3); Calendar expanded sheet (17 on 2 days), small sheet (6), Month full page (5) and Week full page (1); Settings, Help, Restore and Reports (the `08` run); Search 1; Quiet days 1; the menu 3; Compact 10 times.
- **Not opened as a full page:** Journal Month, Future, Someday, Routines; Calendar Agenda, Activity. **Never opened:** the Capture box (all 46 new lines came through the Today card's add line), the Focus card, sheet and panel (1 session logged).
- **Changes, 12 days:** 168 (entry.done 56, entry.add 46, archive 9, mood 9, edit 8, Close the day 7, routine ticks 5…).
- **Chiesa's call (16 Dec, 10.33): keep everything.** _"The whole reason it exists is to help, not to be cut. The foundation is about having more uniform rules, not cutting for the sake of efficiency."_ So the report is an input to the rules (what's used most should be the most consistent and the quickest to reach), never a reason to hide a built feature. Decision log, 16 Dec; compass §10.6 changed to match.
- **What the view log can't tell yet** (gap G11): which tab of a sheet was open (it writes "peek · journal"), whether the Focus card was showing (it isn't screen state), and a page reached by flipping tabs. A second report after two weeks (~30 Dec) will say more if the foundation fixes that.

## 1. The picture today
```
            ┌────────────────────────── CORE ──────────────────────────────┐
            │ frames: Peek (small sheet) · PanelHost (expanded) · Book     │
            │ verbs: peek · open · openFull · ritual · close · openDay …   │
            │ Home: columns, clock, pill, dock, menu, command list         │
            │ ALSO IN THE CORE (the rules say "module"):                    │
            │   the Journal's lines: format/day.ts, places.ts, dates.ts,   │
            │   entry.* (11), move (3), tag.remove, ctx.day/page/…         │
            │   the Focus engine: state/focus, ctx.focus, settings.focus   │
            │   "Tools": a hand-built module (coreTools()) with 6 pages    │
            └───────▲────────────────▲──────────────────▲──────────────────┘
       slots + verbs│  offers         │ offers           │ offers
            ┌───────┴──────┐  ┌───────┴──────┐   ┌───────┴──────┐
            │   Journal    │  │   Calendar   │   │    Focus     │
            │ core frame + │  │ own frames   │   │ own frames   │
            │ own head;    │  │ at levels    │   │ at levels    │
            │ Book spread  │  │ 2 and 3      │   │ 2 and 3      │
            └──────────────┘  └──────────────┘   └──────────────┘
```
**What holds well.** No module imports another or anything outside `core/`, `ui/`, `kit/` (`tests/modules.test.ts`: 0 problems), and nothing imports a module but `modules/index.ts`. `ctx.view` is read-only by type, so modules change the screen only through verbs. Home's cards, the dock and its shelves, the small-sheet tabs and the pill all come from registrations, not from lists in the core. "Open a day" is one verb (`ctx.openDay`). Cross-module needs go through offers (`tasks`, `closedDays`, `noteUnder`, `editNote`, `focusCard`, `outsideCalendars`) and degrade when the other module is off. The surface kinds (light, pinned, modal, page) are one tested rule. Every module page shows up in Ctrl+K by itself.

## 2. Every module at every level
| | Card (Home) | Small sheet | Expanded sheet | Full page | Also registers |
|---|---|---|---|---|---|
| **Journal** | Today card, left | 6 tabs (Timeline, Day, Month, Future, Someday, Routines), one component; Day 420 tall, the rest 330 | **core frame** (`PanelHost`: tabs + Close) **plus** its own `PageHead` (ribbon, LevelBar, title) inside: two head rows | **the Book** (core), 6 pages, each with a right-column widget; watermarks on Day and Future | 4 rituals, dock reminder, settings, capture route, 2 search sources, date source, pill, 4 offers, background job, 23 data commands |
| **Calendar** | This week, right | 4 tabs, 660 tall; tab ids `glance · week · coming · activity` vs page ids `month · week · agenda · activity` | **own frame** (`CalendarFrame`: its own Tabs, LevelBar, CloseButton) | **own** (`FullHead` + board), 4 pages | 2 pill sources, date source (outside calendars), search, settings, 1 offer, background |
| **Focus** | Focus card, **docked by the clock**, only when asked or a session ended | 2 tabs (Today, Week), both pointing at the **one** panel page, 300 tall | **own frame** (`FocusPanel`) | **own** (`FocusFull`) | settings, 1 offer; joins the Tools shelf (`menu: 'tools'`); its engine lives in the core |
| **Tools** (core) | none | none (Settings opens as a side panel) | Settings: side panel, own frame; Capture, Search, Help, Restore, Reports: **centre tools** (`ToolPanel`) | none | built by hand in `features/tools/tools.ts`, not through `defineModule` |
| **Rituals** | the dock reminder | none | `RitualPanel` (used only by Quiet days) or the module's own panel | Book spread + side column (Close the day, Start the month, Close the week) | the Journal's 4 |

**Heads drawn today: 10 kinds.** Peek's own header (its own Expand and Close buttons, not `LevelBar` or `CloseButton`) · PanelHost · Journal `PageHead` · `CalendarFrame` · `FocusPanel` · Calendar `FullHead` · `FocusFull` · `ToolPanel` · Book's top bar · `RitualPanel`. The level control (`LevelBar`) appears in 4 of them.

## 3. The clock, the pill, the dock, the menu and the commands
- **Clock** (core): a click toggles the Calendar's Month (opens it, or closes it when open), or toggles the Focus card while a timer runs. Both are named in `Clock.svelte`.
- **Pill** (`NextChip`, core): suggestions come from modules with ranks from one table (good). But it hides an outside event when a Journal event matches it, and "+N elsewhere" opens the Calendar's Glance tab: both named in the core.
- **Dock and menu:** fully driven by the module list (`def.menu`, `def.side`, pages not `offShelf`, dock reminders). The cleanest part of the app.
- **Command list** (`features/shell/commands.svelte.ts`): core commands, then every module page by itself. Module **actions** have no slot: "Focus / Hide the Focus card", the three outside-calendar commands and "Close the day" are written in the core, reached through offers or `ctx.has('journal', 'day')`.

## 4. Where the code skips the rules (the gaps)
_Each becomes a row in `07` in step 4, after the interview decides the rule._
| # | The rule (compass, `05`) | What the code does | Weight |
|---|---|---|---|
| G1 | Core = frames, verbs, files; a module = "everything you use, including its engine" (`05` §4) | **The Journal's data lives in the core:** its file format (`core/format/day.ts`), its pages (`core/places.ts`: Month, Future, Someday, Routines, Week), its line commands (`entry.*` ×11, `entry.move/redate/unmove`, `tag.remove`), the day-file date source (`core/dates.ts`), and `ctx.day · ensureDay · page · ensurePage · loggedDays · intentionFor`. With the Journal off, all of it still runs. Either "a line" is a core idea that every module can use (then the rule is wrong), or it's the Journal's (then the code is) | high: it decides what a Notes or Finance module could reuse |
| G2 | Same (A2/A3, parked since 17 Nov) | The Focus engine and its settings are in the core (`state/focus.svelte.ts`, `ctx.focus`, `settings.focus`, `Mark = 'focus'`) | medium |
| G3 | "The core draws every card shell, peek, panel, full page, Close button and level control" (`05` §0.1) | Only the Journal's expanded sheet uses the core frame (and adds a second head inside it). Calendar, Focus and every tool use `frame: 'own'`; Calendar and Focus use `fullFrame: 'own'`. 10 kinds of head (§2). PanelHost hard-codes 680 px and the Journal's paper colour, and has a "not built yet" fallback with instruction text | high: the main reason the levels feel different per module |
| G4 | "The same page at every level, peek pages in the panel's tab order" (`05` §2); one level control | The small sheet has its own Expand button, not `LevelBar`; Focus's 2 sheet tabs open 1 panel page; the Calendar's tab ids differ from its page ids; tools have no levels; sheet heights 300 / 330 / 420 / 660 (A6) | medium |
| G5 | Modules fill frames; the core doesn't know them | **~44 lines in ~20 files outside `modules/` name a module** (`'journal'`, `'calendar'`, `'focus'`; a grep finds 53 in 25 files, but ~9 of them are the line mark `'focus'` or the month's `focus:` key, which belong to G1/G2): Clock, Home (Focus pinned, Header fallback), NextChip, ReminderCard, Settings (module notes written in the core), boot (Compact exceptions for Focus, openDay fallback, search hits), surfaces and usage (the add line = Journal), activity kinds, sample data, skins in `tokens.css` | medium: each is a small special case, together they are the "rules that grew per request" |
| G6 | One command list, three doors; a new command appears in all three (compass §5) | True for core commands and module pages; module actions have no slot and are written in the core (§3) | medium |
| G7 | Modules use only the `api` they're handed (`core/modules.ts` header) | Module state kept in file-level variables set from `setup`: the Calendar's files, context and day start (`files.ts`, `outside/write.ts`, `feeds.svelte.ts`), Focus's `focusUi`. It works, but nothing resets it when a module is switched off and on again | low |
| G8 | `ctx.view` read-only (holds) | Modules read the lane model directly (`lanes` 6×, `sheetDay` 2×, `sheetHighlight` 5×), e.g. the Focus card's `shown()` reads both lanes: they depend on how the core stores the screen | low |
| G9 | Four levels, four surface kinds (compass §4–5) | Tools are a fifth placement: centre tools with no card, sheet or full page, and Settings as a side panel without a module card | medium: needs a rule, not necessarily a change |
| G10 | Tokens only (B1–B5, parked) | ~196 raw radii (Journal 78, Calendar 39, features 28, Focus 22, ui 19, kit 9), ~32 raw px font sizes, 10 hex values in `features/` | low, steady |
| G11 | Evidence before L items (compass §10.6) | The view log can't name a sheet's tab, the Focus card, or pages reached by flipping tabs (§0) | low, but it limits the next report |

## 5. What step 2 has to settle
The interview (multiple choice, with picks) needs Chiesa's calls on the questions these gaps raise:
1. **Is "a line" core or the Journal's?** (G1) Whether a future module can hold tasks, events and notes in the same format, with the same Done, Move, Tag and Undo.
2. **Who draws the frame at each level?** (G3, G4) One frame per level for every module, with a module skin (accent, motif, hero), or modules keep their own frames inside a shared head.
3. **What every module must have** at each level (a card? a small sheet? a full page?), and where tools and rituals fit (G9).
4. **How a module adds to the clock, the pill and the command list** without the core naming it (G5, G6).
5. **What the usage log should record** so the next report can speak per page (G11).

_Step 1 done 16 Dec; the gaps become rows in `07` in step 4. Linked from `06`._
