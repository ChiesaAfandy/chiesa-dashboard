# Chiesa Dashboard · Rulebook

_17 Nov 2026. One set of rules for how the dashboard works and looks, so a new module or feature plugs in without fighting what's there. Read with 14-module-map (what lives where) and HOME-LAYOUT (where things go on screen). Part 6 lists what breaks these rules today and the order to fix it._

---

## 0 · Three principles

1. **The core owns frames and verbs; modules fill them.** The core draws every card shell, peek, panel, full page, close button and level control, and owns every verb that changes the screen (open, peek, close, ritual). A module only provides content and asks for verbs.
2. **One way to do each thing.** One way to open a day, one close button, one title tag, one set of words. If there are two ways, one of them is a bug.
3. **Everything is checked by a machine.** Each rule below has a test or a script. A rule nobody checks drifts.

---

## 1 · The module contract

### What a module registers (and nothing else)

| Slot | Registered with | Example |
|---|---|---|
| Pages (levels 2 and 3) | `api.pages.add` | Calendar Month / Week / Agenda / Activity |
| Peek pages (level 1) | `api.peek.add` | Journal Timeline · Day · Month… |
| Home card (level 0) | `api.home.widget` (`side`, or `dock: 'clock'`) | Today card, This week, Focus card |
| What's next (the pill) | `api.home.next` | Journal: next event; Calendar: coming week |
| Dated items | date source | Journal events and tasks → Calendar, clock ring, reminders |
| Search results | search source | Journal lines |
| Capture targets | capture router | Journal: Today, /f /s /r |
| Rituals | rituals | Close the day, Month start |
| Settings | `api.settings.section` | Journal times, Focus goal |
| Offers to other modules | `api.offer` | Journal `tasks`, `noteUnder`; Focus `focusCard` |
| Commands (every change) | command registry | `entry.done`, `focus.log` |

### How modules talk: pick the channel by what you need

| You need to… | Use | Never |
|---|---|---|
| Change data | `ctx.run('command', …)`, which logs itself and can be undone | write files from a component |
| Read something another module owns | `ctx.ask('offer')`, and handle `undefined` (that module is off) | `import` from another module |
| Put something on a date | a date source | write into the Journal's files |
| Show / open / close anything | the verbs in part 2 | write `ctx.view.*` directly |
| React to "a day was picked" | `ctx.linked.day` | your own shared state |
| Say "this is next" | `api.home.next`, with a rank from the rank table (part 2) | your own chip or banner on Home |

**Rule:** a module never imports another module, never writes `ctx.view`, and never assumes another module is on.

### What belongs in the core vs a module

- **Core:** frames, verbs, files, settings storage, tags, search, capture box, reminders, action log, undo, connections board, layout zones, the clock and the dock.
- **Module:** everything you use. Its engine (timers, rules), its state, its settings section and its words.
- **Test:** if switching the module off would leave its code running or its settings in the core, it's in the wrong place.

---

## 2 · Mechanics (how things behave)

### Levels: the same four everywhere

| Level | Opens with | Frame (core) | Rule |
|---|---|---|---|
| 0 card | always there, or shown on demand | card shell | short; ends with **Peek ›**; its **title tag opens the panel** |
| 1 peek | the card, or **Peek ›** | glass pager | its pages are the tabs; ← → flip; reopens on the page you left |
| 2 panel | the title tag, **Open panel ›**, or a link | panel frame | top bar: level control on the left, **Close** on the right |
| 3 full page | **Full page ›** | Book or own | Esc steps back to what was open |

- Every page exists at every level where it makes sense. The level control moves between the levels and stays on the same page (Week peek ⇄ Week panel ⇄ Week full page).
- Peek pages are in the **same order** as the panel's tabs.

### The verbs (the only ways to change the screen)

| Verb | Does |
|---|---|
| `ctx.peek(module, page?)` | opens the peek (on the page it showed last, unless one is given) |
| `ctx.open(module, page, date?)` | opens the panel, or a centre tool when the page has `place: 'centre'` |
| `ctx.openFull(page, date?, …)` | opens the full page; Esc goes back |
| `ctx.ritual(id, …)` | starts a ritual (Close the day…) |
| `ctx.close(module?)` | closes that module's peek or panel |
| `ctx.linked.pick(date)` | the other side follows that day; returns false when nothing follows (then open it yourself) |
| `ctx.level.go(n, module)` | moves between levels |

### Sides, Esc and stacking

These are in HOME-LAYOUT §3–5. In short:
- Each side holds one peek or one panel.
- Centre tools take no side.
- Esc closes the top thing first, and only the Close button Esc will close shows `Esc`.

### "Open a day" means the same thing everywhere

1. If the other side is open and linked, `ctx.linked.pick(date)`.
2. Otherwise, the Journal's Day panel for that date (`ctx.open('journal', 'day', date)`), behind an `open a place` offer so it survives the Journal being off.
3. Fallback: the Calendar's Month on that date.

### The pill (what's next): one rank table, in the core

| Rank | What | Who |
|---|---|---|
| 10 | an event within the hour | Journal |
| 20 | a ritual due (Close the day) | Journal |
| 25 / 35 | an event within 3 h / later today | Journal |
| 30 | a Top 3 task (start Focus) | Journal |
| 80 | the first thing in the coming week | Calendar |
| 90 | "Nothing else today" | Journal |
| 99 | "All clear" | core |

- Little reminders roll over rank ≥ 90, and every 30 min over the rest (never over rank 10).
- A click puts them away for at least 30 min.
- The pill opens **one** place.

### Changes, undo and the log

- Every change is a command. The command says how to undo it and describes itself for the log (`log: {kind, item, detail, where, matters}`).
- "Small" changes (edits, unticks) have `matters: false`.
- Toast after a change: "✓ Done · Room cleanup  Undo", the same wording as the log.

### Settings

- Shared things (tags, day start, clock 12/24 h, reminders) live in the core.
- A module's own settings live under `settings.modules.<id>` and are drawn by its own section.
- Device-only things (overlay, widget sides) live in device prefs.

---

## 3 · Frontend design system

### Tokens only

- Colours, radii, shadows, motion and type come from `ui/tokens.css`. No hex, no `rgb(…)`, no raw `px` radius or font in components.
- **Allowed exception:** the clock sky palette, in `core/rules/clockface.ts`.
- If a value is missing, add a token; don't hardcode it.

| Kind | Tokens |
|---|---|
| Type | `.display-clock` 72 · `.display-number` 44 · `.title-l` 30 · `.title-m` 21 · `.body-m` 16 · `.body-s` 14 · `.label-m` 13 · `.label-s` 12. Nothing else. |
| Radius | `--radius-diamond` 4 · `-chip` 6 · `-row` 8 · `-button` 10 · `-paper` 14 · `-glass` 16 · `-toast` 18 |
| Space | `--space-1…9` (4 → 72) |
| Shadow | `--shadow-card` (cards) · `-panel` (peeks, panels, tools) · `-pop` (menus) · `-glow` |
| Motion | `--motion-fast` hover · `-base` open/close · `-slow` page; all off with Reduce motion |

### Each module has its own material, and every module shares the same anatomy

| Module | Material | Accent |
|---|---|---|
| Journal | paper (`--journal-paper`, warm border) | sky |
| Calendar | glass (white 96 %, cool line) | sky |
| Focus | paper card, sky timer; purple on breaks and when done | sky / purple |
| Rituals | glass with purple | purple |
| new module | pick a material + one accent, and keep the anatomy | — |

The material changes only the **surface** (background, border). The anatomy below is the same in every module.

### Anatomy

```
CARD (level 0)                         PEEK (level 1, core glass)
┌──────────────────────────────┐       ┌──────────────────────────────┐
│ [▣ Title tag] meta ·· ◇◇◇◇  ✕│       │ ◆◇◇ [Open panel ›] [⇄]  Close Esc│
│ content (rows / controls)    │       │ (Tab)(Tab)(Tab)          ← → │
│                       Peek › │       │ page content (fits ≥ 200 px) │
└──────────────────────────────┘       └──────────────────────────────┘
PANEL (level 2, the module's material)
┌──────────────────────────────────────────┐
│ ‹ Peek ◆◆◇ [Full page ›]          Close Esc│   ← top bar, same in every panel
│ ▣ Title    ‹ Today ›     (Tab)(Tab)(Tab)  │   ← header: title, navigation, tabs
│ content                                  │
└──────────────────────────────────────────┘
```

### One component for each

| Thing | Component | Replaces today |
|---|---|---|
| Card shell (material, padding, click → peek, Peek ›) | `ui/CardShell` *(to build)* | 3 local copies |
| Title tag (navy, sky offset shadow; opens the panel) | `ui/TitleTag` *(to build)* | 5 local copies |
| Close (✕ Close + Esc when it's next) | `ui/CloseButton` | 6 local versions |
| Level control | `ui/LevelBar` | — |
| Panel frame (top bar + header + body) | `ui/PanelFrame` *(to build)* | Journal / Calendar / Focus each draw their own |
| Button: fill / line / soft, sizes s/m | `ui/Button` *(to build)* | 12 local button styles |
| Tag chip (FX, Wo, Me) | `ui/Tag` | — |
| Menu / pop-over | `kit/Popover` | — |
| Diamond (dock, satellites) | `ui/Diamond` | — |

### Words (always the same)

| Where | Words |
|---|---|
| card → peek | **Peek ›** |
| peek → panel | **Open panel ›** |
| panel → full | **Full page ›** |
| back down | **‹ Peek**, **‹ Panel** |
| close | **✕ Close** + `Esc` |
| more rows | **+3 more** (opens the panel) |
| counts | "2 of 4 for today" (goal), "round 2 of 4" (break cycle) |
| times | 24 h with a dot (18.45), or 12 h by setting; durations "1 h 15", "25 min" |

### Motion

- Opening a frame grows from where it was opened (view transitions between levels).
- Lists don't animate.
- One movement per action.

---

## 4 · Layout and overlap

All in HOME-LAYOUT.md (zones, danger areas, sizes per level, sides, Esc order, stacking). Numbers in `core/rules/layout.ts` only; frames use `--zone-…`.

---

## 5 · How the rules are checked

| Check | Covers | Status |
|---|---|---|
| `tests/modules.test.ts` (module rule) | modules import only core/ui/kit and themselves | ✓ exists |
| `npm run audit:layout` | overlaps and off-screen, ~50 scenes | ✓ exists |
| style lint test | no hex / `rgb()` / raw px font or radius in `modules/` and `features/` | to add |
| view-write test | no `ctx.view.… =` in `modules/` | to add |
| words test | no "Open full page", "Open peek", "Open calendar" anywhere | to add |

### Checklist for a new module

1. Register only through the slots in part 1.
2. Talk only through the channels in part 1.
3. Change the screen only with the verbs in part 2.
4. Pick a material and an accent; use the shared components and tokens.
5. Follow HOME-LAYOUT's checklist.
6. All checks green.

---

## 6 · What breaks the rules today, and the fix order

### A · Mechanism

| # | Today | Rule | Fix |
|---|---|---|---|
| A1 | Modules write `ctx.view` directly in 19 places (Journal: rituals, panel, quick, adding, alert; Calendar: quick) | verbs only | use `ctx.ritual`, `ctx.peek`, `ctx.close`; add `ctx.home.adding` / `ctx.alert(on)` |
| A2 | The Focus engine lives in the core (`state/focus`, `ctx.focus`, `settings.focus`); the Journal reads `ctx.focus` | the module owns its engine | move it into `modules/focus`; the Journal asks a `focus` offer (`busy`, `start(task)`) |
| A3 | Focus and reminder settings sit in the core settings type | `settings.modules.<id>` | move them; keep the old keys readable once |
| A4 | "Open a day" is hardcoded per place (`ctx.open('journal','day',…)` in the Calendar) | one way | an `openPlace(date)` offer, with the fallback order from part 2 |
| A5 | Pill ranks are numbers scattered in modules | one table | `NEXT_RANK` in core (`event.soon`, `ritual`, …) |
| A6 | Peek heights 300 / 330 / 500 | default 330, more only if needed | Calendar Month back to 330, or justify |

### B · Design

| # | Today | Fix |
|---|---|---|
| B1 | 318 raw font declarations vs 87 type classes; 206 raw radii vs 57 tokens; hex in 18 files | sweep to tokens; add the missing ones (`--bg-muted` for #f4f6fb, `--success` for the teal ✓…) |
| B2 | Title tag copied in 5 files | `ui/TitleTag` |
| B3 | Close in 6 local styles (Focus ✕, Settings, ToolPanel, Ritual, Reminder) | `ui/CloseButton` everywhere (the Focus card ✕ becomes its small variant) |
| B4 | Panel top bars differ: Journal has Close in its tab row and the level control lower down; Calendar and Focus use a top bar | `ui/PanelFrame` (draw the Journal one in Figma first) |
| B5 | 12 local button styles | `ui/Button` |
| B6 | Words: "Open full page ›" (Journal PageHead), "+N more · Open panel ›" | the words table |

### Order

1. **Guards first:** add the three checks (style, view-write, words), with today's violations listed as known, so nothing new slips in.
2. **A1 + A5:** verbs and the rank table. Small, and it stops modules fighting over the screen.
3. **B2 + B3 + B5:** TitleTag, CloseButton everywhere, Button. Mechanical, nothing you'll notice changing.
4. **B1:** the token sweep, one module at a time, with screenshots before and after.
5. **A2 + A3 + A4:** move Focus out of the core; the open-a-place offer. The biggest piece; do it when Focus is stable.
6. **B4 + B6:** the Journal panel's top bar (Figma first) and the words.
