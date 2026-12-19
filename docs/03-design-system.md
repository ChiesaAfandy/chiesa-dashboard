# 03 · Design system

_The values here are the ones in `app/src/ui/tokens.css` and `app/src/core/rules/layout.ts`, so this page and the code agree; when they differ, the code wins and this page is fixed. §2 lists the main colours, not every token (the file has them all). Figma's "2 · Design System" page holds the drawn version._

## 1. Direction
- **References:** Voez is the skeleton (white canvas, thin line-zones, diamond buttons, one accent, calm fades). Stella Sora and Blue Archive are the behaviour (paper cards that settle in, row patterns, the navy title tag with an offset shadow). Chill with You is the setting (the app often floats over it).
- **Paper inside, glass outside:** your writing sits on warm paper; tools and controls are white glass on a sky wash.
- **Each module has its own material, with one shared anatomy:**
  - **Journal:** a book (paper, ribbons, spread).
  - **Calendar:** glass with Blue Archive / Stella Sora check-in flair.
  - **Focus:** paper card with a violet accent (light touch, foundation C3.3).
- **The diamond is the mark:** stand-alone keys (dock, Focus, the system strip, the Today +), satellites, calendar days and steps are diamonds, drawn as a **keycap** (sharp corners, a pressed edge, the label under it). Pills and chips are the only round shapes.
- **Each colour has one job:**
  - **Sky:** the day and actions.
  - **Purple:** rituals (and Focus done / breaks).
  - **Red:** late or destructive only.
  - **Gold:** special moments (the sun, a reached goal).
  - **Tag colours:** life areas.
- **Bright, not bland:** a soft cyan wash; grey/lavender canvases were rejected as bleak.
- **Calm motion:** motion only answers an action. No screen wipes or flashes.

## 2. Colour tokens
| Token (CSS) | Hex | Use |
|---|---|---|
| `--ink-primary` | #3E4066 | text, icons, the navy title tag, dark toast |
| `--ink-secondary` | #6A6C8C | meta lines, hints, labels |
| `--ink-placeholder` | #727496 (dark #9194B8) | placeholders, disabled, done text, quiet counts ("1 done", "+n more"); 4.5:1 since 1.8.1 (was #9A9CB8, 2.7:1) |
| `--scroll-fade` | gradient | `mask-image` for a list that scrolls: the last 28 px fade, so a row cut by the edge reads as "more below" (1.8.1) |
| `--ink-on-fill` | #FFFFFF | text on sky, purple, red |
| `--on-sky-edge` | #0877A3 (both themes) | the thin deep-sky edge around white words on sky (D4's exception; the hover list's head) |
| `--hover-list-body` · `-edge` · `-ink` · `-mark-edge` | roles | the hover list: white body, sky edge, navy text, no mark edge; dark: `--fill-strong` body and edge, white text, white mark edges |
| `--bg-canvas` | #EEF0F7 | app background behind the wash |
| `--bg-surface` | #FFFFFF | glass, chips, inputs |
| `--journal-paper` | #FBFAF4 | journal panels, cards, the Book |
| `--journal-divider` | #E6E2D6 | hairlines inside paper |
| `--journal-border` / `--line-soft` | #DBDCE8 | paper edge, hairlines on glass |
| `--line-default` | #B9BBD3 | control borders |
| `--line-strong` | #9A9CB8 | strong outlines, empty diamonds |
| `--accent-sky` | #33B9EE | main action, active tab, focus ring, countdown |
| `--accent-sky-soft` | #E4F7FD | hover, selected row, Top 3 rows, info chips |
| `--accent-sky-deep` | #0877A3 (was #0B8DC2 until 21 Nov) | link text, text on sky-soft (never sky text on white); ≥ 4.5:1 on both. Key edges keep #0B8DC2 (`--action-edge`) |
| `--accent-violet` | #7366EE (dark #8A7FF5) | Focus's skin (`--action` in `[data-skin='focus']`) and Focus's colour on its items in a many-at-once role (foundation B3.2; since 1.15.0) |
| `--ritual-purple` / `-deep` / `-soft` | #8A7BEF / #5F51D4 / #EFEDFD | rituals, Focus done, breaks |
| `--signal-red` / `-soft` | #EF4A5B / #FDE4E7 | late, "moved 3×", destructive |
| `--special-gold` | #E3A13B | the sun on the clock, a reached goal |
| `--journal-mood` | #8A3F7F | "=" mood lines |
| `--mood-drained … great` | #5A4FCF · #8A7BEF · #7F95EC · #5EAAEF · #33B9EE | the 5 mood words, deep purple to sky (no red since R4c: red only means late) |
| Tags (in settings) | FX #2F80C9 · Wo #C9772E · Tm #2E9E6B · Fnb #B8456E · Me #6A6C8C | tag chips: 10 % fill (Me 14 %), 45 % border, text in the tag colour |
| Clock sky | 60 steps, 24 min each (`core/rules/clockface.ts`) | night navy → dawn pink → day sky → sunset orange |

**Contrast:** body and meta text use ink/primary or ink/secondary only (≥ 4.5:1 on paper and white); checked with axe in light and dark on 21 Nov. Exceptions, decided: white on sky stays (Chiesa, 20 Nov, as in Blue Archive; 17 Dec: a named exception at 2.25:1, Blue Archive style: bold, never small, a thin deep-sky edge, checked in Figma for balance first; foundation D4), and done lines are faded on purpose. Weekend day names are warm #9A5718 in the month table and match on Saturday and Sunday (Sunday isn't red: red only means late). Diamond keys show keyboard focus as a sky ring with a white gap.

**No raw colours (since 20 Nov):** every colour in a component is a token; `tests/design.test.ts` fails on any hex, rgb(), white or black in a component's style or in `controls.css`.

**Dark theme (decided 20 Nov: C · navy glass, warm paper; Figma page 4 "DM · Dark mode"):** `:root[data-theme='dark']` in `tokens.css` changes only base values. Night navy outside (canvas #12142A, glass #1D1F38, text #E9EAF7 / #AEB0CF), the journal stays warm lamp-lit paper (#2A2722), weekends navy with a little warmth. Sky keys and white-on-sky stay; soft fills get darker and text on them lighter (`--accent-sky-deep` #74D3F8) while key edges stay deep (`--action-edge`). Navy fills under white text keep `--fill-strong`; tag text is lifted toward the text colour (`--tag-lift`). Shadows are black; raised surfaces are lighter. Which theme shows: `core/rules/theme.ts`, applied by `ui/theme.svelte.ts`.

## 3. Type
**By job (1.9.0, tokens `--type-read` 16 · `--type-scan` 14 · `--type-label` 13):** comfortable reading needs 16–22 arc-minutes; on the 1080p side monitor at ~85 cm, 12 px is ~10. Read = lines you read (`ListRow` density `read`, 36 px rows); scan = an overview's titles; label = names, counts, hours. The Calendar uses only these (nothing under 13 px; `visual --audit` checks it); the Journal and shared parts keep the table below until their own pass.

| Class | Font | Size | Use |
|---|---|---|---|
| `.display-clock` | Jost ExtraLight | 72 | big clock, Focus countdown |
| `.display-number` | Jost ExtraLight | 44 | big date |
| `.title-l` | Jost Regular | 30 | page headings |
| `.title-m` | Jost Medium | 21 | card and panel titles, the title tag |
| `.body-m` | Nunito Regular | 16 | rows in panels |
| `.body-s` | Nunito Regular | 14 | secondary rows |
| `.label-m` | Nunito SemiBold | 13 | buttons, chips, tabs |
| `.label-s` | Nunito Medium | 12 | meta, hints, tags (being raised to 13: nothing new under 13 px, today's 12s move as each screen's frame is unified; foundation D3, G8. `tests/design.test.ts` blocks anything under 12 px until then) |
| handwriting | Kalam | 20–25 | the intention, On my mind |

- **Line height:** 1.35 for body text, 1.2 for titles.
- **Case and figures:** sentence case everywhere; tabular figures for numbers and times.
- **Times:** one format everywhere (`core/rules/showtime.svelte.ts` `showTime()`): Settings → Time format picks 12 h ("3.00 PM") or 24 h ("15.00") for the clock, rows, chips and sheets. Time columns don't wrap.
- The main clock's time is Jost 46 (scaled) beside ":ss".

## 4. Size, space, depth, motion
- **Spacing:** 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 72 (`--space-1…9`).
- **Radius:** diamond 4 · chip 6 · row 8 · button 10 · paper 14 · glass 16 · toast 18.
- **Shadows:**
  - `--shadow-card`: cards.
  - `--shadow-panel`: sheets, panels, tools; also a card under the pointer.
  - `--shadow-pop`: menus, toasts.
  - `--shadow-glow`: diamond hover.
  - `--shadow-key` / `--shadow-key-sky`: keycap diamonds (white / sky).
  - **Cards (1.5.4, `ui/cardPress.ts` + `[data-card]` in `ui/controls.css`):** hover gives the panel shadow and an accent edge (sky; violet on Focus), only while the pointer isn't on a control inside; a press on the card itself scales it to 0.985. Hover never moves anything.
- **Borders:** hairline 1 px; controls 1 px line/default; selected 1.5 px sky; the keyboard focus ring is 3 px sky on everything.
- **Targets (30 Nov):** at least **32 × 32 px** (an invisible area where the look is smaller). Controls 32 px tall, big ones 40 px. Rows are 40 px tall.
- **Icon sizes:** 12 beside text · 16 in controls · 20 on keys. Nothing else.
- **Motion:**
  - **Speeds:** fast 120 ms (hover) · base 200 ms (open/close: fade + 8 px rise) · slow 320 ms (page change, toast in).
  - **Press (1.5.3):** `--press-in` 80 ms going in, `--press-out` 160 ms coming back, `--ease-press` cubic-bezier(0.23, 1, 0.32, 1), `--press-scale` 0.97. Keys sink onto their edge (face and label together); small parts scale; a done mark pops with a small overshoot and the tick draws in. Hover changes colour and shadow only.
  - **Easing:** ease-out when something appears, ease-in when it leaves.
  - **Between levels:** a view transition (the frame grows into the next level).
  - **Reduce motion:** turns all of it off.
  - **Small details:** the Undo toast stays 10 s; diamonds glow on hover and press down; a small sheet grows or shrinks to its content (`interpolate-size`); a found line in a sheet flashes once.
  - **Nothing fades the screen any more** (1.5.0): Full · Compact · Hidden replaced Stepped back.

## 5. Layout (1920 × 1080)
The whole app is one 1920 × 1080 stage, zoomed to fit the monitor (`main` `zoom`); popovers, menus and tooltips convert screen pixels with `ui/stage.ts` `stageZoom()`. The layout rules are in `foundation.md` B5.1–B5.2. In short:
- **Columns:** left column x 72–592 (ends at 796, above the clock) · right column x 1328–1848.
- **Centre:** 616–1304, for tools.
- **Clock corner:** x 72, y 816–1056, with the Focus diamond on its upper-right edge and the pill on the bottom line.
- **Dock:** centred at the bottom; Home 104 px, the other keys 60 px in a zigzag (`features/home/Dock.svelte` keeps the measured numbers).
- **System strip:** bottom right, on every screen; full-page content ends above it.
- **Compact (1.5.1):** no cards; a small clock (144) bottom left with the Focus key on its shoulder and the pill beside it; Home alone, smaller, in the middle; the More key bottom right.
- **Panels:** ≤ 840 × 772 from the top of their side.
- **Small sheets:** as tall as their content, up to 330 or the room above / below the card; a left sheet stops above the Focus card.
- **The Book:** spread 1110 × 800, right column 560.

## 6. Anatomy (shared by every module)
_The rules (the core draws every frame, the top bar, the four levels) are in `foundation.md` C2–C3; this drawing shows the parts._
```
CARD (level 0)                          SMALL SHEET (level 1, glass)
┌───────────────────────────────┐       ┌──────────────────────────────────┐
│ [◇ Title tag] meta            │       │ (Tab)(Tab)(Tab)   ⇄   ⤢   ✕       │  one header row
│ content                        │       │ page content (as tall as needed)  │
│                        Open ›  │       └──────────────────────────────────┘
└───────────────────────────────┘
EXPANDED SHEET (level 2) and FULL PAGE (level 3)
┌────────────────────────────────────────────┐
│ ‹ Smaller ◆◆◇ [Full page ›]       Close Esc │   top bar
│ Title   ‹ Today ›   (Tab)(Tab)(Tab)         │   header
│ content                                     │
└────────────────────────────────────────────┘
```
- **Title tag** (`ui/TitleTag`): navy (`--ink-primary`), white Jost Medium 21, with a sky copy offset behind it. It is a **label, not a button** (a test keeps it that way); the card body and "Open ›" open the sheet.
- **Small sheet header:** tabs left; ⇄ linked, Expand and Close as icon keys right, each with a tooltip naming it and its key.
- **Full pages** have no footer of their own: the system strip stays bottom right.

## 7. Components
**Since 20 Nov (R2): tokens in three layers and the Keycap controls.**
- **Tokens:** base values (`--ink-primary`…), then roles (`--surface-card`, `--text-strong`, `--action`, `--action-strong`, `--action-soft`, `--attention`…), then component tokens (`--button-*` in `ui/controls.css`). A skin (`[data-skin="focus"]`) or a theme only re-points roles.
- **Controls:**
  - `.btn` (secondary key);
  - `.btn.main`;
  - `.btn.quiet` (soft fill, no edge);
  - `.btn.small`;
  - `.btn.on` (selected);
  - `.segmented > .btn` (switch).
- **States:** hover lightens; pressed pushes the key down (the 3 px edge disappears; 80 ms in, 160 ms out); focus ring; disabled at 45 %.
- **Skins:** Focus is violet (`--accent-violet`, #7366ee) on its card, sheets and full page; Journal and Calendar are sky.
- **Outside calendars (1.7.0, R12 D9–D10): outlined, never filled.** Journal things are filled (a mark, a filled time chip, a tag); an outside calendar's event is drawn hollow: its letter in an outlined chip (`modules/calendar/OutsideMark`), the time chip outlined in its colour (`ListRow` `outline`), hollow cards and hour blocks, a thin clock-ring stroke; free time dashed. Six calm colours, apart from the tag colours, kept as data like the tags (`outside/feeds.svelte.ts` `PALETTE`: Teal `#1F8A96`, Indigo `#5B6CD6`, Rose `#C2577D`, Olive `#7A8A2E`, Amber `#B07D12`, Slate `#5D7186`), lifted in dark mode with `--tag-lift` like tags.
- **Choices from a list (1.7.1):** `kit/Select` everywhere a dropdown is needed (never the browser's `<select>`): closed it reads like a Settings value (sky words + a caret), open it's the popover card with ✓ on the chosen. **Groups of buttons** (colours, days, chips) take one Tab stop with arrows inside: `use:arrowGroup` (`ui/arrowGroup.ts`). A closed-day ✓ in a tight date grid sits on the diamond's corner (`DateMark tight`).
- **Heads with arrows (1.7.1):** controls you press again and again are anchored (right edge) and never move with the title's width.
- **Things at the same time (1.6.1):** side by side in an hour grid (Google's columns, up to 3, then "+n"); a thin sky bracket `[` joining list rows; an inner band on the clock ring; "+1" on the pill.
- **Checks:** `tests/design.test.ts` checks the words, and checks that no raw colours are added in modules or features (the old allowance list, style-baseline.json, reached zero and was removed).

| Thing | Where | Notes |
|---|---|---|
| Icon | `ui/Icon` | Phosphor (regular / bold / fill) from `ui/icons.ts`, generated by `tools/icons.cjs`; the only icons allowed |
| Journal marks | `ui/Mark` | task, done, event, note, mood, moved, cancelled, focus, drawn |
| Diamond / keycap | `ui/Diamond` | dock, Focus, strip, Today +; hit area = the diamond shape; `keycap`, `pressed` |
| Tabs | `ui/Tabs` | segmented, WAI-ARIA (arrows move, one tab stop); no hand-made tab lists (test) |
| Title tag | `ui/TitleTag` | a label |
| List row | `ui/ListRow` | one row for every list: lead (mark / icon / snippet) · time · text · meta · tag · trailing; densities book / sheet / compact |
| Tooltip | `ui/Tooltips` | adopts every `title`: 500 ms, on keyboard focus, keys shown as keys, hides on any key or press |
| Hover list | `ui/HoverList`, shown by `ui/Tooltips` through `use:tipList` (`ui/tipList.ts`), rows from `ui/hoverList.ts` | the tooltip's long form (D16, 1.16.0): 320 wide, 8 px corners, `--shadow-pop`; a sky head (`--action`, white 14 px extra bold, 1 px `--on-sky-edge`); the body `--hover-list-body` (white with a sky edge; navy `--fill-strong` in dark); rows 13 px semibold: time 62 px tabular (or "to do"), a tag diamond (an outside calendar's 4×12 bar; a white edge on navy), the name cut with …; "+N more" in `--accent-sky-deep`. At once (`now`) or after 500 ms; beside an anchor or above/below; any key or press hides it |
| Close button | `ui/CloseButton` (also in `ToolPanel`, `RitualPanel`, Settings) | Keycap; `Esc` only on the one Esc closes next |
| Level control | `ui/LevelBar` | ‹ Smaller · Full page › on expanded sheets and full pages |
| Switch | `ui/controls.css` `button.switch` | on/off settings |
| Tag chip | `ui/Tag` | tag colour tint |
| Tool panel / ritual panel | `ui/ToolPanel`, `ui/RitualPanel` | centre tools; rituals with "Step 1 of 4" and Keycap Next › |
| Popover / menu | `kit/Popover`, `features/shell/ContextMenu` | fixed to the screen, zoom-aware |
| Capture box, date diamonds | `kit/CaptureBox`, `kit/DateDiamonds` | shared by modules |
| Toast, problem card | `ui/Toast`, `ui/Problem` | the problem card: Details, Copy details, Open log folder, Reload, Dismiss |
| Rows (journal) | `modules/journal/parts/Row` | all marks, hover actions, edit in place, `highlight` |
| Main clock | `features/home/Clock` | given to modules as `ctx.MainClock` |
| System strip | `features/home/SystemStrip` | Full: Monitor · Overlay · Compact · Hide · Settings; Compact: a More key that opens Monitor · Overlay · Full · Hide · Settings; a toolbar |

**States:** every clickable thing has default · hover (sky-soft fill or sky border) · pressed (sky fill) · keyboard focus (3 px ring) · disabled (placeholder colour). Rows: hover shows the diamonds; selected = sky-soft + 1.5 px sky border.

**Patterns:**
- **Adding:** the open line waits at the end of every list and pins to the bottom when the list is full.
- **Scrolling:** the container never grows; the list scrolls with a fade at the edge and a 4 px scrollbar on hover. Cards never scroll ("+3 more").
- **Archiving:** inside edit only, with an Undo toast. There is no delete.
- **Empty states:** a dashed card that says what's there ("Nothing logged yet"), never an instruction (foundation D12).

## 8. Words (always the same)
| Where | Words |
|---|---|
| card → small sheet | **Open ›** |
| small → expanded sheet | **Expand** (icon key) |
| → full page | **Full page ›** |
| back down | **‹ Smaller** |
| close | **Close** (icon key with a tooltip on small sheets) + `Esc` |
| more rows | **+3 more** |
| goal vs cycle | "2 of 4 for today" (daily goal) · "round 2 of 4" (break cycle) |
| durations | "25 min", "1 h 15" |

Decided 20 Nov (option A). On screen, "Peek" and "Panel" are no longer used; `tests/design.test.ts` keeps them out. In code and docs the levels are card → sheet (small / expanded) → full page; old code names (`quick`, `panel`) remain internally. One word means one action everywhere (foundation D11).

## 9. Icons
Phosphor only (MIT), through `ui/Icon` at 12 · 16 · 20 px. Icon alone only when it can't be misread, otherwise icon + word (foundation D8). Regular by default, bold for small keys, fill for an "on" state. Journal marks are drawn by `ui/Mark`. Text glyphs as icons (◷ ⤢ ✕ ⇄ ☾ ✎ ▾ …) are not allowed in markup; `tests/design.test.ts` checks it. Arrows inside words (Open ›, ‹ Smaller) stay text.

## 10. Figma map ("Chiesa Dashboard Design", tidied 19 Dec; decision 0022)
| Page | Holds |
|---|---|
| 0 · Start here | what's where, the status words, the rules, what's open |
| 1 · Foundations | colours, type, spacing (16 Nov; the code wins) and the dotted grid |
| 2 · Kit | the shared parts copied from the code (being built, G9 part 2); the hover list's Home pieces as its seed |
| 3 · Home and tools | Home, dock and menu, sheets, Search, Capture, Settings, Focus, Quiet and Hide, dark mode, the hover list |
| 4 · Journal | the Journal's pages and rituals (28–30 Nov boards, 1.2.0–1.4.0) |
| 5 · Calendar | the Calendar since 9 Dec (1.6.1–1.8.0) |
| 6 · References | moodboard, game references, sketches |
| 9 · Archive | old and replaced work by date, newest at the top, each with the reason |

The rules (one page per module, `Status · what · (date)` names, the canvas edge): `foundation.md` E4–E5 and `specs/2026-12-19-figma-tidy.md`. PNG copies of the 16–17 Nov screens are in `design/screens/` (the index is archived: `docs/archive/design-index-2026-11.md`).

**Working with the file:** Claude works in it through the Figma bridge with scripts on (foundation E7; `tools/figma-bridge/README.md`); the Figma connector (fixed key `w2fxBVxdNSQOf6PDcoeq6Y`) is for a rare read, since the free plan allows 20 calls a month. No page is ever deleted.

## 11. Figma rules (how designs are organised and shown to Chiesa)
_The rules are in `foundation.md` Part E (since 17 Dec); this section keeps the details of a decision board._
_From Chiesa's own requests (real screens, concrete examples, a clear pick, never a rearranged version that leaves you guessing what changed, keep the file organised) and from established practice (file structure, recommendation-first presentation, at most three options)._

**File structure**
- **Pages in a fixed, numbered order:**
  - **Cover:** what's decided and what's open, with links.
  - **Foundations:** tokens and module skins.
  - **Components:** every part, with all its states.
  - **Screens · decided:** by module, then by flow.
  - **Decide:** open decision boards.
  - **Flows.**
  - **Archive:** rejected work, kept with the date and the reason.
  - The existing pages 0–9 map onto this; nothing is deleted when they're reorganised.
- **Names:** `R2 · Buttons · B Soft pill`. Screens keep their running numbers (135, 136…).
- **Status:** every frame gets a status chip: Exploring · Picked · Built · Rejected. "Built" means the app matches it.
- **After a decision:** the winner is copied to "Screens · decided"; the other options move to the Archive with the reason. Never deleted.

**A decision board** (one per question, read left to right):
1. **The question and what matters:** one line of question, and 2–4 things the answer is judged on (for example "readable at a glance · feels clickable · calm at rest").
2. **Today:** the current screen, labelled "Today", always first. You compare against what you know.
3. **Options A, B, C, at most three:**
   - Each is a real screen at the same size, with the same day's data at the same moment, so the only difference is the idea.
   - Each has a short name for its direction ("Strip", "Compact", "Quick start").
   - Each change from Today is marked with a numbered callout, so you never have to spot the difference yourself.
4. **My pick:** which one, why (against the criteria), and what you give up by picking it.
5. **Your decision:** an empty box, filled with the answer and the date.

**Flows and states**
- **A flow** is frames left to right, with arrows labelled by what you do ("click the card", "Esc", "click outside"), starting from the frame before the action.
- **A component** shows its states in one row, in the same order every time: normal · hover · pressed · focus · disabled · selected.

**Before showing anything:**
- check it against this compass (behaviour, words, limits);
- look at a screenshot of the board as a whole;
- in the chat, say where it is (page and board name) and what to decide.

## 12. Module skins
_Moved here from the compass on 26 Nov._

- **Module skins (how modules look different but feel like one app).** This is the three-layer token idea from themeable design systems (Brad Frost): a shared core, and themes that change only the visual layer. Persona 3 Reload and Persona 5 are the game version: the same studio grammar, a different world each, and Reload's menu "is" its world (water, bubbles).
  - **Shared by every module, never changed by a skin:** layout and positions, component shapes and states, sizes, type scale, spacing, words, behaviour, motion *timing*.
  - **A skin sets only five things:**
    1. accent colour;
    2. material (paper, glass, board…);
    3. one motif (a small repeated ornament);
    4. one hero element (the thing only this module has);
    5. a motion *character* (the feel of its easing, never the timing).
  - **Decided 20 Nov: A · Light touch.** A skin uses **accent colour and one motif** (plus the hero element the module already has). Every module keeps the shared white/cream card material, so Home and every level stay calm. Full materials (paper, board, night glass) are not used for now. The table below lists accents and motifs; the material column is for a later revisit only.

    | Module | Material | Accent | Motif | Hero element | Motion character |
    |---|---|---|---|---|---|
    | Journal | warm paper, dotted grid | ink navy and sky | ribbon bookmark, handwriting | the open book | page-turn: a soft slide with a slight settle |
    | Calendar | crisp white check-in board | sky and day colours | date diamonds, a stamp or check | the month board | snap: quick, lands exactly |
    | Focus | paper (light touch) | violet | the ring, a breathing pulse | the timer ring | breathe: slow in and out while running, instant on press |
    | Core and tools | neutral glass | sky | — | the clock | neutral |
  - **Rule of thumb:** someone glancing at a screen should know *which module* from the material and accent alone, and *how to use it* from the shared parts alone.
