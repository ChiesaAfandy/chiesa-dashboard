# Design · local copy of the Figma file

_Saved 16 Nov 2026 from "Chiesa Dashboard Design". Figma stays the source of truth; this folder is a snapshot so building doesn't need Figma open._
_When a design changes in Figma, re-export that screen here (same file name) and note it below._

## What is where
- `screens/` — every screen of **1 · Screens · v1 flow** as a 1920 × 1080 PNG, numbered in flow order (001 Home … 112 States). The name is the Figma frame name.
- `system/` — DS v1 Foundations, DS v1 Components and patterns, Layout rules, Components · shared parts, Journal controls.
- Figma pages (organised 16 Nov): 0 Read me · 1 Screens · v1 flow · 2 Design System (+ Layout rules) · 3 Components · 4 Work in progress · 5 References · 9 Archive.

## Measured specs (from the Figma nodes, Panel = 680 × 770 paper at x72 y24)
| Part | Spec |
|---|---|
| Panel | fill #FBFAF4, 1px #DBDCE8, radius 14, padding 25 left/right |
| Tabs row | y+22, tabs 76 × 30, radius 8, white 92% + 1px #B9BBD3, label Nunito SemiBold 12 #6A6C8C; active sky fill, Bold white. Order: Timeline · Day · Month · Future · Someday · Routines. Close pill 101 × 30 radius 15 on the right |
| Divider | y+69, 1px #E6E2D6 |
| Page tag | y+86: dark ribbon 150 × 40 #3E4066 radius 8 with a sky copy offset 4,6 behind; "◇ Today" Jost Medium 21 white |
| Level + grow | right of the tag: three 9 px diamonds (sky, sky, outline) + pill 128 × 30 sky-soft, 1px sky 60%, "Open full page ›" Nunito 12 #0B8DC2 |
| Heading | y+148: Jost Regular 30 #3E4066; meta under it Nunito SemiBold 13 (Day) / Medium 12 (other pages) #6A6C8C |
| Section label | Nunito SemiBold 13 #6A6C8C ("Top 3", "Log", "Coming up", "Every routine") |
| Row | 630 × 40, gap 4; text Nunito Medium 19 #3E4066; mark at x+15: task = 12 px outline diamond (1.5 #3E4066), done = filled #9A9CB8, event = 11 px ring, note/moved/mood = Jost Medium 21 glyph |
| Top 3 row | fill #E4F7FD radius 10, 22 px sky diamond with white number (Nunito Medium 12) |
| Time chip | 44 × 20 #E4F7FD radius 6, Nunito Bold 12 #0B8DC2 |
| Tag | 20 high, radius 6, fill tag colour 10% (Me 14%), stroke tag colour 45%, Nunito Medium 12 in the tag colour |
| Open line | 630 × 40, dashed 1px #B9BBD3 radius 8; mark picker = four 18 px diamonds (active sky); placeholder Nunito 16 #9A9CB8; right side: default tag chip "Me", 22 px calendar diamond, key chip ("Tab"/"Enter") |
| Small panel (Calendar) | 760 × 320 glass (white 94%) at x72 y480, 1px #B9BBD3, radius 16, under the Today card (header and Today stay visible) |
| Ritual panel | glass panel at x72 y480 (760 wide): diamond icon + title (Jost) + meta, steps as a line of diamonds "1 of 3 · Last month", Close pill; choices as text links (chosen = purple underlined); footer "Later" left, "Next ◆›" right |

## Where the built app differed from Figma (found 16 Nov, all fixed in Phase 3b, 17 Nov)
1. Panel header: app uses a small sky tag + plain "Open full page"; Figma has the dark ribbon tag, the 9 px level diamonds and the sky "Open full page ›" pill. No ‹ Today › on the default page in Figma (it appears on "another date").
2. Tabs: Figma starts with **Timeline** (3b).
3. Rows: Figma text is 19 px Medium (app 17 px); tags are tinted with a coloured border (app: grey chip); open line has the "Me" chip, a calendar diamond and the key chip.
4. Month panel: Figma = big calendar (full width, ~40 px diamonds) + Coming up only. App adds Top 3 / Also this month (Figma has those on the Full page).
5. Future panel: Figma = a quarter (last month with what happened, this month, next month…), dated items inline ("Cousin's wedding · 18 Oct"). App = next six months.
6. Someday: Figma shows "plan it" on every row and "now in November" on Picked lately.
7. Routines: Figma = big "4 of 6 on track", weekday letters over the 14-day strip, today's column highlighted, rhythm in sky text on the right.
8. Rituals (Close the day, Month start, Catch up): Figma = glass panel at y480 under the Today card with a step line and text-link choices; app = purple-header card anchored lower that hides the left column.

## Calendar module (decided 17 Nov, Figma page 1 · section "Calendar module · v1")
- 113 Month: small glass panel 760 × 320 at x72 y480 (under the Today card), tabs Month · Week · Agenda, ‹ Today ›, Close. Left: date diamonds 28 px every 44 px (dot = written), right: the picked day in time order; second click opens the day.
- 114 Week (default): seven day columns (~102 px), each a short list of 42 px cards (time or "to do", title, tag-colour bar); today's column sky-soft; "+N more"; "Show hours ›".
- 115 Week (hours): tall glass panel 680 × 770 at x72 y24, hours 08–24, events as blocks (tag colour 14%), to-dos on the top row, now line; "‹ Back to the list".
- 116 Agenda: days grouped in two columns, empty days skipped.

## Decisions for the realignment (17 Nov)
- Journal Month panel: Figma's full-width calendar + Coming up first, then the month's Top 3 and "Also this month" under them (scrolling).
- Journal Future panel: Figma's quarter (last month · this month · next months), dated items inline.
- Everything else in the drift list follows Figma.

## Calendar module v2 (decided 17 Nov, Figma page 1 · section "Calendar module · v2"). Replaces 113 (Month panel); 114–116 Week/Agenda stay until redrawn in v2 style.
- 117 Widget: white glass 520 × 236 at x1328 y24 (Home, top right; the Journal keeps the left). Navy "This week" tag with sky offset (like Today). Week table: day-name band (sky-soft, weekend gold-soft, today sky), 30 px diamond date, dots (event sky, task hollow diamond, ritual purple), "n planned" / "free"; today's column sky-soft; closed day = small purple ✓. Footer: Next · … and "Open calendar ›".
- 118 Peek: glass 520 × 500 under the widget, Journal-peek header (page diamonds, Open panel ›, Close Esc), pager 1/3. Page 1 Coming up: days as light bands (today sky-soft) with lines below; 2 This week's activity; 3 Month at a glance.
- 119 Panel · Month: glass 840 × 790 at x1008 y24 (right half). Title ◇ November 2026, tabs Month · Week · Agenda · Activity, ‹ Today ›, Close. Month table: day-name band, cells 90 high with diamond date, first 2 lines, "+n more", ✓ closed, TODAY chip, picked = 2 px sky-deep ring. Strip below: picked day + its lines, "Open … in the Journal ›".
- 120 Full page · Month: no Book, no clock hub. "November 2026" Jost Light 60 at x72 y104, segmented tab bar (Month · Week · Agenda · Activity) + ‹ Today ›. Month table card 1240 × 800 at x72 y212 (cells 120 high, 4 lines). Right: picked day card 512 × 520 (big date Jost ExtraLight 104, weekday, chips, lines, On this day, Open in the Journal), widget below at y756.
- 121 Full page · Activity: left card 400 wide (month at a glance with activity shades + ✓ closed, totals, Export month as Markdown, Copy day as text). Main log card 1352 wide: What matters / Everything, kind filters (Done, Added, Moved, Focus, Rituals, Mood, Edits & ticks), filter field; day headers (✓ Day closed at …); one sentence per action: time · icon · sentence with the item in bold · where · tag.

## Calendar v2 · Week, Agenda, level control (decided 17 Nov, Figma page 1 · "Calendar module · v2 · Week, Agenda, level control")
- 122 Panel · Week (list): panel 840 × 834. Header row 1: level control (‹ Peek ◆◆◇ Full page ›) + Close; row 2: title, ‹ Today ›, tabs. Seven columns: day band with name + diamond date (✓ closed, today white on sky), cards (time or "to do", title wraps to 2 lines, tag-colour bar), now line in today's column. "Show hours ›".
- 123 Panel · Week (hours): same panel. 08–24, events as tag-colour blocks (14% fill + bar), "to do" row on top, now line. "‹ Back to the list".
- 124 Panel · Agenda: two columns of days from today (bands: today / tomorrow / in n days), lines below; empty days skipped and named at the bottom.
- 125 Full page · Week: hour grid card 1240 × 800; picked day + widget on the right. Top bar: Home · Esc ◆◆◆ ‹ Panel.
- 126 Full page · Agenda: next 4 weeks in three columns (This week · Next week · In 2 weeks).
- 127 Peek · Week (page 2 of 4): level control + a row of page names (Month · Week · Agenda · Activity), one line per day.
- 128 Level control: peek ◆◇◇ Open panel ›; panel ‹ Peek ◆◆◇ Full page ›; full page ‹ Panel ◆◆◆. Diamonds are clickable. Same page at every level; pages in the same order everywhere. Journal Timeline's full page = Day.
- Note: two more frames in that section ("Full page · Agenda" with 14 days/30 days/3 months, "Level switch" with Ctrl+↑/↓) were not drawn by Claude; not part of the decision unless Chiesa says so.
