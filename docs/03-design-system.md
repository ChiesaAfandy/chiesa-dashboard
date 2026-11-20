# 03 · Design system (as built, 18 Nov 2026)

_The values here are the ones in `app/src/ui/tokens.css` and `app/src/core/rules/layout.ts`, so this page and the code agree. Figma's "2 · Design System" page holds the drawn version._

## 1. Direction
- **References:** Voez is the skeleton (white canvas, thin line-zones, diamond buttons, one accent, calm fades). Stella Sora and Blue Archive are the behaviour (paper cards that settle in, row patterns, the navy title tag with an offset shadow). Chill with You is the setting (the app often floats over it).
- **Paper inside, glass outside:** your writing sits on warm paper; tools and controls are white glass on a sky wash.
- **Each module has its own material, with one shared anatomy:**
  - **Journal:** a book (paper, ribbons, spread).
  - **Calendar:** glass with Blue Archive / Stella Sora check-in flair.
  - **Focus:** paper card, sky timer.
- **The diamond is the mark:** markers, stand-alone buttons, satellites, calendar days and steps are diamonds. Pills and chips are the only round shapes.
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
| `--ink-placeholder` | #9A9CB8 | placeholders, disabled, done text |
| `--ink-on-fill` | #FFFFFF | text on sky, purple, red |
| `--bg-canvas` | #EEF0F7 | app background behind the wash |
| `--bg-surface` | #FFFFFF | glass, chips, inputs |
| `--journal-paper` | #FBFAF4 | journal panels, cards, the Book |
| `--journal-divider` | #E6E2D6 | hairlines inside paper |
| `--journal-border` / `--line-soft` | #DBDCE8 | paper edge, hairlines on glass |
| `--line-default` | #B9BBD3 | control borders |
| `--line-strong` | #9A9CB8 | strong outlines, empty diamonds |
| `--accent-sky` | #33B9EE | main action, active tab, focus ring, countdown |
| `--accent-sky-soft` | #E4F7FD | hover, selected row, Top 3 rows, info chips |
| `--accent-sky-deep` | #0B8DC2 | link text, text on sky-soft (never sky text on white) |
| `--ritual-purple` / `-deep` / `-soft` | #8A7BEF / #5F51D4 / #EFEDFD | rituals, Focus done, breaks |
| `--signal-red` / `-soft` | #EF4A5B / #FDE4E7 | late, "moved 3×", destructive |
| `--special-gold` | #E3A13B | the sun on the clock, a reached goal |
| `--journal-mood` | #8A3F7F | "=" mood lines |
| `--mood-drained … great` | #EF4A5B · #BC63A5 · #8A7BEF · #5E9AEF · #33B9EE | the 5 mood words |
| Tags (in settings) | FX #2F80C9 · Wo #C9772E · Tm #2E9E6B · Fnb #B8456E · Me #6A6C8C | tag chips: 10 % fill (Me 14 %), 45 % border, text in the tag colour |
| Clock sky | 60 steps, 24 min each (`core/rules/clockface.ts`) | night navy → dawn pink → day sky → sunset orange |

**Contrast:** body and meta text use ink/primary or ink/secondary only (≥ 4.5:1 on paper and white).

## 3. Type
| Class | Font | Size | Use |
|---|---|---|---|
| `.display-clock` | Jost ExtraLight | 72 | big clock, Focus countdown |
| `.display-number` | Jost ExtraLight | 44 | big date |
| `.title-l` | Jost Regular | 30 | page headings |
| `.title-m` | Jost Medium | 21 | card and panel titles, the title tag |
| `.body-m` | Nunito Regular | 16 | rows in panels |
| `.body-s` | Nunito Regular | 14 | secondary rows |
| `.label-m` | Nunito SemiBold | 13 | buttons, chips, tabs |
| `.label-s` | Nunito Medium | 12 | meta, hints, tags (the smallest text allowed) |
| handwriting | Kalam | 20–25 | the intention, On my mind |

- **Line height:** 1.35 for body text, 1.2 for titles.
- **Case and figures:** sentence case everywhere; tabular figures for numbers and times.
- **Times:** 19.00 in rows; 12 h or 24 h on the clock (Settings).
- The main clock's time is Jost 46 (scaled) beside ":ss".

## 4. Size, space, depth, motion
- **Spacing:** 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 72 (`--space-1…9`).
- **Radius:** diamond 4 · chip 6 · row 8 · button 10 · paper 14 · glass 16 · toast 18.
- **Shadows:**
  - `--shadow-card`: cards.
  - `--shadow-panel`: peeks, panels, tools.
  - `--shadow-pop`: menus, toasts.
  - `--shadow-glow`: diamond hover.
- **Borders:** hairline 1 px; controls 1 px line/default; selected 1.5 px sky; the keyboard focus ring is 3 px sky on everything.
- **Targets:** at least 28 × 28 px. Rows are 40 px tall.
- **Motion:**
  - **Speeds:** fast 120 ms (hover, press) · base 200 ms (open/close: fade + 8 px rise) · slow 320 ms (page change, toast in).
  - **Easing:** ease-out when something appears, ease-in when it leaves.
  - **Between levels:** a view transition (the frame grows into the next level).
  - **Reduce motion:** turns all of it off.
  - **Small details:** the Undo toast stays 10 s; diamonds lift 2 px and glow on hover.

## 5. Layout (1920 × 1080)
The full layout rules are in `05-rules.md` §1. In short:
- **Columns:** left column x 72–592 (ends at 796, above the clock) · right column x 1328–1848.
- **Centre:** 616–1304, for tools.
- **Clock corner:** x 72, y 816–1056, with the Focus diamond on its upper-right edge and the pill on the bottom line.
- **Dock:** centred at the bottom.
- **Panels:** ≤ 840 × 772 from the top of their side.
- **Peeks:** default 330 tall (they shrink to fit, never below 200).
- **The Book:** spread 1110 × 800, right column 560.

## 6. Anatomy (shared by every module)
```
CARD (level 0)                          PEEK (level 1, glass)
┌───────────────────────────────┐       ┌──────────────────────────────────┐
│ [▣ Title tag] meta · ◇◇◇◇   ✕ │       │ ◆◇◇ [Open panel ›] [⇄]  ✕ Close Esc│
│ content                        │       │ (Tab)(Tab)(Tab)              ← →  │
│                        Peek ›  │       │ page content                      │
└───────────────────────────────┘       └──────────────────────────────────┘
PANEL (level 2, the module's material)
┌────────────────────────────────────────────┐
│ ‹ Peek ◆◆◇ [Full page ›]          ✕ Close Esc│   top bar
│ ▣ Title   ‹ Today ›   (Tab)(Tab)(Tab)       │   header
│ content                                     │
└────────────────────────────────────────────┘
```
- **Title tag:** navy (`--ink-primary`), white Jost Medium 21, with a sky copy offset behind it. Clicking it opens the panel.
- **The card body** opens the peek; "Peek ›" sits bottom right.
- **Known difference:** the Journal panel puts Close in its tab row and the level control next to the ribbon. Calendar and Focus use the top bar above. Unifying them is a design task (see 07).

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
- **Skins:** Focus is violet (`#7366ee`) on its card, sheets and full page; Journal and Calendar are sky.
- **Checks:** `tests/design.test.ts` checks the words, and checks that no raw colours are added in modules or features (the old ones are in `tests/style-baseline.json`, which may only shrink).

| Thing | Where | Notes |
|---|---|---|
| Close button | `ui/CloseButton` (also in `ToolPanel`, `RitualPanel`, Settings) | a Keycap `.btn.small`: "✕ Close" + `Esc` only on the one Esc closes next |
| Level control | `ui/LevelBar` | ◆◇◇ Expand ⤢ · ‹ Smaller ◆◆◇ Full page › · ‹ Smaller ◆◆◆ |
| Tag chip | `ui/Tag` | tag colour tint |
| Diamond | `ui/Diamond` | dock, satellites; hit area = the diamond shape |
| Tool panel / ritual panel | `ui/ToolPanel`, `ui/RitualPanel` | centre tools; rituals under the Today card |
| Popover / menu | `kit/Popover` | fixed to the screen |
| Capture box, date diamonds | `kit/CaptureBox`, `kit/DateDiamonds` | shared by modules |
| Toast, problem card | `ui/Toast`, `ui/Problem` | |
| Rows (journal) | `modules/journal/parts/Row` | all marks, hover diamonds, edit in place |
| Main clock | `features/home/Clock` | given to modules as `ctx.MainClock` |
| *To build when touched:* `TitleTag`, `CardShell`, `PanelFrame`, `Button` | — | today copied locally (see 05 §6) |

**States:** every clickable thing has default · hover (sky-soft fill or sky border) · pressed (sky fill) · keyboard focus (3 px ring) · disabled (placeholder colour). Rows: hover shows the diamonds; selected = sky-soft + 1.5 px sky border.

**Patterns:**
- **Adding:** the open line waits at the end of every list and pins to the bottom when the list is full.
- **Scrolling:** the container never grows; the list scrolls with a fade at the edge and a 4 px scrollbar on hover. Cards never scroll ("+3 more").
- **Archiving:** inside edit only, with an Undo toast. There is no delete.
- **Empty states:** a dashed card with one instruction.

## 8. Words (always the same)
| Where | Words |
|---|---|
| card → small sheet | **Open ›** |
| small → expanded sheet | **Expand ⤢** |
| → full page | **Full page ›** |
| back down | **‹ Smaller** |
| close | **✕ Close** + `Esc` |
| more rows | **+3 more** |
| goal vs cycle | "2 of 4 for today" (daily goal) · "round 2 of 4" (break cycle) |
| durations | "25 min", "1 h 15" |

Decided 20 Nov (option A). On screen, "Peek" and "Panel" are no longer used; `tests/design.test.ts` keeps them out. In code and docs the levels are card → sheet (small / expanded) → full page; old code names (`quick`, `panel`) remain internally until R4.

## 9. Icons
Phosphor Light (MIT): 20 px in panels, 18 px in satellites. Marks are text glyphs: ◇ ◆ ○ – = › ‹ ◷.

## 10. Figma map ("Chiesa Dashboard Design")
| Page | Holds |
|---|---|
| 0 · Read me | how the file is organised |
| 1 · Screens · v1 flow | **every decided screen**: v1 flow 001–112 · Calendar v1 113–116 · Calendar v2 117–121 · Calendar Week/Agenda/level control 122–128 · Focus v2 129–133 · Main clock 134 |
| 2 · Design System | foundations, components and patterns, layout rules |
| 3 · Components | shared parts |
| 4 · Work in progress | options boards: Calendar options, Calendar check-in board (not used), Focus first draft (replaced), Main clock rebuild, **Focus card · round 2 (A strip = built; B, C not used)** |
| 5 · References | moodboard, game references, sketches |
| 9 · Archive | explored and superseded ideas, each with why/when to revisit |

PNG copies of page 1 are in `design/screens/` (index: `design/INDEX.md`).

**Working with the file:** Claude edits it through the Figma bridge. Figma has to be in front (it pauses drawing in the background), and the file key changes each session.
