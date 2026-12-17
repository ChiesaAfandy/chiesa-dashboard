# 05 · Rules: how new things fit without fighting

> **Retired 17 Dec 2026 (foundation step 3b).** Every rule here now lives in `docs/foundation.md`; this copy is kept, unchanged below this note, for its history. Where each part went:
> §0 principles → B1.0, C3.1 and the "Checked by" on every rule · §1 zones → B5.1–B5.2 · §2 levels → C2.1–C2.4, C3.1 · §3 sides, Esc, stacking → B6.3–B6.5, B6.10 · §4 the module contract → C1, C4, B3 (roles replace offers), B6.8–B6.9, B3.5 · §5 shared mechanics → B5.6, B6.6, D10, B2.4, B2.8 · §6 known breaks → `foundation.md` Part G and `07` · §7 checks → each rule's "Checked by" · §8 the new-module checklist → C5.


_Merged 18 Nov from the Home layout rules and the Rulebook. The numbers live only in `app/src/core/rules/layout.ts`; this page explains them._

## 0. Three principles
1. **The core owns frames and verbs; modules fill them.** The core draws every card shell, peek, panel, full page, Close button and level control, and owns every action that changes the screen. A module provides content and calls those actions.
2. **One way to do each thing.** One way to open a day, one Close button, one title tag, one set of words. Two ways means one of them is a bug.
3. **A machine checks every rule** (a test or a script). A rule nobody checks drifts.

## 1. Zones on Home (1920 × 1080)
```
   72        592 616                 1304 1328       1848
 24 ┌─ LEFT ───┐   ┌─ CENTRE ─────────┐   ┌─ RIGHT ───┐
    │ column   │   │ tools: Search,   │   │ column    │
    │          │   │ Capture; Welcome │   │           │
796 ├┄┄┄┄┄┄┄┄┄┄┤   └──────── 836 ─────┘   │           │
    │ CLOCK    │       ┌── DOCK ──┐       │           │
    │ CORNER   │       │ 860–1080 │       │           │
1056└──────────┘       └──────────┘       └───────────┘
```
- **Left column:** 72–592, from 24 down to **796**, never into the clock corner. It is also shortened to sit above a card docked by the clock.
- **Right column:** 1328–1848, from 24 down to 1056.
- **Centre:** 616–1304, up to 836. It holds tools and one-off cards, and is empty on a normal day.
- **Danger areas:** only their own things go there.
  - **Clock corner:** the clock, the Focus diamond, the pill.
  - **Dock:** the dock and the Home menu.
- **Compact** (1.5.1) has no columns: the small clock, the Focus key and the pill in the clock corner, Home alone in the dock zone, the More key bottom right; pages and sheets open as full pages.
- **CSS:** frames use `var(--zone-edge)`, `--zone-top`, `--zone-column-width`, `--zone-left-bottom`, `--zone-panel-height`, `--zone-panel-max-width`, `--zone-centre-left/width/bottom`, `--zone-clock-x/y`, `--zone-peek-min`. Never fixed px positions.

## 2. Levels: where each one goes and how big
| Level | Where | Size |
|---|---|---|
| 0 · card | in its side's column (Settings → Home layout picks the side), in module order | column width; as short as it can be |
| 0 · docked card (`dock: 'clock'`) | just above the clock, growing up | column width |
| 1 · peek | under its card in the same column; for a docked card, above it | its page height (330 by default), shrinking to fit, never below 200 |
| 2 · panel | from the top of its card's side (left if it has no card) | ≤ 840 wide, 772 tall (ends at 796) |
| 2 · centre tool (`place: 'centre'`) | the centre | 688 wide, ends at 836 |
| 3 · full page | the whole screen | — |

- The same page exists at every level where it makes sense, and **peek pages are in the same order as the panel's tabs**.
- **Every panel's top bar:** level control on the left, Close on the right. (The Journal panel still differs; see §6.)

## 3. Sides, Esc, stacking
_The surface kinds in `00-compass.md` §4 decide closing and Esc; this section describes placement._
- **Each side holds one peek or one panel.** Something new on the same side replaces what was there. The two sides are independent. Centre tools take no side.
- **A panel covers its own column.** A peek whose card isn't first on its side takes the column over (the other cards on that side step aside).
- **Esc:** Welcome → the add line → a ritual → a centre tool → the side opened last → the other side → a full page (it restores what was open) → the Home menu. Only the Close button Esc will close shows `Esc`.
- **Stacking, bottom to top:** cards → peeks → panels → centre tools → rituals → reminder card and toast → Welcome → error screen. A centre tool may float over a panel wider than its column. Nothing covers the clock corner or the dock.

## 4. The module contract
**Register only through these slots:** pages (`api.pages.add`) · peek pages (`api.peek.add`) · a Home card (`api.home.widget`, with `side` or `dock: 'clock'`) · a pill suggestion (`api.home.next`) · date items · search · capture routes · rituals · a settings section · offers (`api.offer`) · commands.

**Talk through these channels:**
| You need to… | Use | Never |
|---|---|---|
| change data | `ctx.run('command', …)`, which logs itself and can be undone | write files from a component |
| put something read-only from outside on a date (1.7.0) | a date source with `outside` set on its items: `between` leaves them out unless asked `{ outside: true }`, so the Journal stays pure | let it reach the Journal's views, reminders or files |
| use something another module owns | `ctx.ask('offer')`, handling `undefined` (that module is off) | `import` from another module |
| put something on a date | a date source | write into another module's files |
| show, open or close anything | the verbs below | write `ctx.view.*` |
| follow "a day was picked" | `ctx.linked.day` | your own shared state |
| say "this is next" | `api.home.next` with a rank from §5 | your own chip or banner on Home |

**Verbs (the only ways to change the screen):**
- `ctx.peek(module, page?)`
- `ctx.open(module, page, date?)`
- `ctx.openFull(page, date?, …)`
- `ctx.ritual(id, …)`
- `ctx.close(module?)`
- `ctx.level.go(n, module)`
- `ctx.linked.pick(date)`: returns false when nothing follows; then open the day yourself.

**"Open a day" means** (one verb, `ctx.openDay(date)`, since 1.6.1; `tests/open-day.test.ts` keeps it the only way):
1. If the other side is open and linked, `ctx.linked.pick(date)`.
2. Otherwise the Journal's Day panel on that date.
3. With the Journal off, the Calendar's Month on that date.

**Core or module?**
- **Core:** frames, verbs, files, settings storage, tags, Search, Capture box, reminders, the action log, Undo, the connections board, layout zones, clock and dock.
- **Module:** everything you use, including its engine, its state and its settings section.
- **Test:** if switching a module off would leave its code running or its settings in the core, it's in the wrong place.

## 5. Shared mechanics
- **The pill:** ranks 10 / 20 / 25 / 30 / 35 / 80 / 90 / 99 in one table (`core/rules/ranks.ts`), as in 02 §7. It opens one place. Little reminders roll over rank ≥ 90.
- **What opens something toggles it (1.5.5–1.5.7):** a second click on the same trigger closes what the first opened. Cards use `ui/cardPress.ts` (`use:cardPress` + `toggleSheet(ctx, module)`); a pill suggestion gives `isOpen()`, `close()` and `module`; the answer to "is it open" is `core/rules/sheets.ts` `sheetOpen()`. **A trigger carries `data-module="<module>"`** so the press on it doesn't light-dismiss the sheet before its click can close it. Exceptions: modal rituals (they cover the screen) and Open › (only opens). If the same module is open on another page, the trigger switches to its own page.
- **Presses answer (1.5.3):** the press tokens in 03 §4; a card is `use:cardPress`, a key is a Keycap or Diamond; hover changes colour and shadow, never position. A press during a sheet's growth animation is ignored (`pressDuringMorph()`), never read as a press on empty space.
- **Changes:** every change is a command that can be undone and describes itself for the log. The toast uses the same words as the log.
- **Settings:** shared things in the core (tags, day clock, 12/24 h, reminders); a module's own settings in its section; per-PC things in device prefs.

## 6. Where the code breaks these rules today (known, accepted for now)
| # | Today | What the rule wants | Status |
|---|---|---|---|
| A1 | Modules wrote `ctx.view` directly | verbs only | **done 19 Nov (R1):** `ctx.view` is read-only; new verbs `addLine`, `alert` |
| A5 | Pill ranks are numbers scattered in modules | one rank table in the core | **done 20 Nov (R1.2):** `core/rules/ranks.ts` with a test |
| A2 | The Focus engine lives in the core (`state/focus`, `ctx.focus`, `settings.focus`); the Journal reads it | the module owns its engine | parked until another module needs a timer or Focus changes a lot |
| A3 | Focus and reminder settings sit in the core settings type | module settings in the module | parked (with A2) |
| A4 | "Open a day" is coded per place | one way | **done 9 Dec (1.6.1):** the verb `ctx.openDay` (a verb, not an offer: it falls back to the Calendar when the Journal is off) |
| A6 | Peek heights 300 / 330 / 500 (Calendar 500) | 330, more only if needed | parked (peeks shrink to fit anyway) |
| B1 | ~318 raw font declarations, ~206 raw radii, hex values in 18 files | tokens only | parked: fix per module during its next redesign |
| B2–B5 | Title tag copied in 5 files; 6 local close-button styles; Journal panel top bar differs; 12 local button styles | `TitleTag`, `CloseButton`, `PanelFrame`, `Button` | switch over whenever a file is touched anyway; the Journal top bar needs Figma first |
| X5 | "Delete all data" has a red edge and a red button (Settings → Start over) | red only means late (audit X4) | **accepted 22 Nov:** the one destructive action; red there means "this can't be taken back" |
| B6 | "Open full page ›" in the Journal panel head | the words table (03 §8) | with B4 |

Decision (17 Nov evening): **do the checks and A1 + A5 first** (about half a day). Everything else is done "as we go" or parked. A full sweep isn't worth the risk now.

## 7. Checks
| Check | Covers | Status |
|---|---|---|
| `tests/modules.test.ts` | modules import only core/ui/kit and themselves; nothing imports a module | ✓ |
| `npm run audit:layout` | overlaps and off-screen in ~50 Home combinations | ✓ (0 problems on 4 Dec) |
| `tests/design.test.ts` | no raw colours, nothing under 12 px, no glyph icons, no hand-made tabs, no instruction lines, the level words | ✓ (raw px fonts and radii: still B1) |
| view-write check | `ctx.view` is read-only in its type (R1), so a write fails `npm run check` | ✓ |
| `tests/card-toggle.test.ts` | cards and triggers toggle (`toggleSheet`, `sheetOpen`) | ✓ |

## 8. Checklist for a new module
1. **Figma first:** card, sheet, panel, full page, in the existing design language with its own material and accent.
2. **File format and a round-trip test** before any screen (if it stores anything).
3. **Register** only through the slots in §4; talk only through the channels; change the screen only with the verbs.
4. **Layout:**
   - **Card:** declares a side (or `dock: 'clock'`).
   - **Sheet pages:** look fine at 200 px tall.
   - **Card:** `use:cardPress` and a click that calls `toggleSheet` (§5); a pill suggestion with `isOpen`, `close`, `module`.
   - **Own-frame panel:** uses the zone variables (`left: var(--zone-edge); top: var(--zone-top); height: var(--zone-panel-height)`, width ≤ `var(--zone-panel-max-width)`, `.right { left: auto; right: var(--zone-edge) }`).
   - **A tool not tied to a side:** `place: 'centre'`.
5. **Looks:** use the shared components, tokens and words.
6. **Checks:** add a scene to `tools/layout-audit.cjs`, then all checks green.
7. **Switching off:** it ships when it can be switched off again with nothing else breaking.
