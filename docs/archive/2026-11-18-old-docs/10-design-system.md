# Chiesa Dashboard · Design system v1
_16 Nov 2026 · source of truth for building. Figma: page "Design System", sections "DS v1 · Foundations" and "DS v1 · Components and patterns". Variables: "Color · Light", "Color · Dark" (parked), "Size". Text styles as listed below._

## 1. Principles
1. **Calm by default.** Spacious, quiet, nothing blinks. Colour appears only when something needs you.
2. **The diamond is the mark.** Markers, buttons that stand alone, satellites, calendar days and steps are diamonds. Pills and chips are the only round shapes.
3. **Paper inside, glass outside.** Journal content sits on warm paper (#FBFAF4). Tools and widgets are white glass on the sky wash.
4. **Each colour has one job.** Sky = the day and actions. Purple = rituals. Red = late or destructive. Tag colours = life areas.
5. **Never lose anything.** Moving keeps history, there is no delete (only archive, with Undo), missing a day resets nothing.
6. **Keyboard first, mouse friendly.** Every action has a key. Esc always goes one level back.

## 2. Colour tokens (light)
| Token | Hex | Use |
|---|---|---|
| ink/primary | #3E4066 | Text, icons, dark toast background |
| ink/secondary | #6A6C8C | Meta lines, hints, labels (4.85:1 on paper) |
| ink/placeholder | #9A9CB8 | Placeholders, disabled, done text |
| ink/on-fill | #FFFFFF | Text on sky, purple, red |
| bg/canvas | #EEF0F7 | App background behind the sky wash |
| bg/surface | #FFFFFF | Glass widgets, chips, inputs |
| journal/paper | #FBFAF4 | Panels, cards, the Book |
| journal/divider | #E6E2D6 | Hairlines inside paper |
| journal/border | #DBDCE8 | Paper edge |
| line/soft | #DBDCE8 | Hairlines on glass |
| line/default | #B9BBD3 | Control borders (chips, secondary buttons) |
| line/strong | #9A9CB8 | Strong outlines, empty diamonds |
| accent/sky | #33B9EE | Primary action, active tab, focus ring, countdown |
| accent/sky-soft | #E4F7FD | Hover, selected row, chips with info |
| accent/sky-deep | #0B8DC2 | Link text, chip text on sky-soft |
| ritual/purple | #8A7BEF | Close the day, Month start, Focus done, break |
| ritual/deep | #5F51D4 | Text on ritual-soft |
| ritual/soft | #EFEDFD | Ritual card background |
| signal/red | #EF4A5B | Late, Delete, "moved 3×" |
| signal/red-soft | #FDE4E7 | Late container header |
| special/gold | #E3A13B | Sun on the clock |
| tag/fx · wo · tm · fnb · personal | #2F80C9 · #C9772E · #2E9E6B · #B8456E · #6A6C8C | Life-area tags (FX FXMedia, Wo wedding organizer, Tm Tomodachi, Fnb food business, Me personal = default) |
| mood/drained · low · okay · good · great | #EF4A5B · #BC63A5 · #8A7BEF · #5E9AEF · #33B9EE | Mood picker (filled only when picked) |
| journal/mood | #8A3F7F | "=" mood lines in the log |

**Contrast rules:** body and meta text use ink/primary or ink/secondary only (both pass 4.5:1 on paper and white). Placeholder colour is only for placeholders and done rows. Never put text in sky (#33B9EE) on white; use sky-deep.
Deprecated: accent/teal, accent/coral (old direction, not used in v1).

## 3. Typography
| Style | Font | Size | Use |
|---|---|---|---|
| Display/Clock | Jost ExtraLight | 72 | Clock time, Focus countdown |
| Display/Number | Jost ExtraLight | 44 | Big date (header, Book) |
| Title/L | Jost Regular | 30 | Page heading ("Tuesday 17 November") |
| Title/M | Jost Medium | 21 | Panel and card titles |
| Body/M | Nunito Regular | 16 | Journal rows (Panel) |
| Body/S | Nunito Regular | 14 | Secondary rows, card text |
| Label/M | Nunito SemiBold | 13 | Buttons, chips, tabs |
| Label/S | Nunito Medium | 12 | Meta, hints, tags (minimum size for text) |
| Journal/L · S | Kalam Regular | 25 · 20 | Handwritten intention and notes |
| Journal Sans/L · S | Nunito Medium/Regular | 19 · 16 | Rows in the Book |
Line height 1.35 for body, 1.2 for titles. Sentence case everywhere. Numbers and times use tabular figures. Time format 19.00 in rows, 18:42 on timers.

## 4. Spacing, radius, borders, elevation
- **Spacing:** 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 72 (space/1–9). Panel padding 24 (top/bottom 20). Row height 40, row gap 4, section gap 16.
- **Radius:** chip 6 · row 8 · button 10 · paper 14 · glass 16 · toast 18 · diamond corner 4.
- **Borders:** hairline 1 px; controls 1 px line/default; selected 1.5 px sky; keyboard focus ring 3 px sky (never colour alone).
- **Elevation:** e0 flat (rows, chips) · e1 card/widget 0 8 24 ink 12% · e2 panel 0 8 24 ink 16% · e3 popover/toast 0 8 24 ink 18% · glow on diamond hover 0 4 12 sky 35%.
- **Minimum target:** 28 × 28 px (row diamonds 26 px sit in a 40 px row).

## 5. Layout (1920 × 1080, right monitor)
- Daily things live in the left 600 px (the edge nearest the main monitor).
- Home: header 520 × 172 at x72 y24 · Today card 520 × 236 at y220 · quick view / small panels 520 wide at y480 · clock 240 at x72 y816 · dock centred at y884 · the rest is free for the wallpaper or Chill with You.
- Panel (Journal): 680 × 770 at x72 y24, over the left column; Home's clock and dock stay visible.
- Full page (the Book): spread 1110 × 800 at x72 y120, right column 560 wide at x1288 (clock hub + one widget), capture bar top right.
- Overlays: toast bottom centre above the dock · card above the clock · notification top right · popover next to what opened it.

## 6. Levels and navigation
Home → Quick view (●○○) → Panel (●●○) → Full page (●●●). Level dots + "Open panel ›" / "Open full page ›" go up; Esc goes one down; Close returns to Home. Panels keep the tabs Timeline · Day · Month · Future · Someday · Routines; the Full page has ribbons Day · Month · Future · Someday · Routines (Day's right page is the timeline).

## 7. Motion
Fast 120 ms (hover, press) · Base 200 ms (panel open/close: fade + 8 px rise) · Slow 320 ms (book page change, toast in). Ease-out to appear, ease-in to leave. Undo toast stays 10 s. Diamonds lift 2 px and glow on hover. Reduce motion: everything becomes a 120 ms fade.

## 8. Components (Figma names)
**Rows:** Top 3 row · Event row (time chip in front) · Task · Moved (› + "moved N×", red from 3) · Note (–) · Done (filled ◆, muted, no strike) · Cancelled (struck, stays) · Mood line (=, plum) · Focus log line (◷, sky-soft) · Row hover (diamond actions) · Row edit in place.
**Row actions (diamonds, right of the row, before the tag):** ① to Top 3 (Day only) · › move / plan it · ✕ cancel · # tag · ✎ edit. Routines: II pause · ✎ edit. Archive lives only inside edit.
**Inputs:** Open line (Day: four marks task · event · note · mood; other pages: one mark) · date chip · time chip · month pills · rhythm pills · tag (default Me) · tag picker (#) · mark picker · mood picker · capture preview (where it lands) · search in bar · task picker.
**Controls:** tabs + Close (panel header) · Close pill (Esc) · level dots + open button · buttons (primary sky, secondary outline, ritual purple; red only for late) · Focus mode tabs + length pills.
**Feedback:** toast with Undo ("Archived … · Undo") · card (Focus done, purple) · popover (Top 3 is full) · notification (reminder, Snooze / Open Day) · empty state (dashed card + one instruction) · status chip (offline) · welcome card.
**Containers:** Journal Panel 680 × 770 · small panel 520 (Calendar, Focus, Capture) · Settings half screen · Book spread · Today card · quick view · clock (day / countdown / break / paused) · dock · satellites · scroll fade + scrollbar.

## 9. Interaction states
Every clickable thing: default · hover (sky-soft fill or sky border) · pressed (sky fill, white text) · keyboard focus (3 px sky ring) · disabled (placeholder colour, no hover). Rows: hover shows the diamonds; selected = sky-soft + 1.5 px sky border. See Figma "States · default, hover, pressed, keyboard focus".

## 10. Patterns
- **Adding:** the line waits at the end of every list; when the list is full it pins to the bottom. Enter saves and a new empty line appears.
- **Typed shortcuts:** "fri", "21 nov", "jan" → date/month chip; "15.00" → time; "#wo" → tag; Backspace on a chip turns it back into text.
- **Capture bar (Full page):** goes to the open page; /t /f /s /r override; also searches (Enter adds, ↓ picks a match).
- **Capture panel (Ctrl+.):** from anywhere, always to Today.
- **Editing:** ✎ or double-click → row becomes a field with its chips and Delete; Enter saves, Esc cancels.
- **Archiving (no delete):** inside edit only → the entry moves to the archive, toast "Archived … · Undo" (10 s). Nothing is ever destroyed; Search can show archived entries.
- **Moving:** › keeps the original as "› moved to …" (history kept).
- **Scrolling:** the container never grows; header stays, list scrolls, line pins; fade at the edge with more; 4 px scrollbar on hover; widgets never scroll ("+N more · Open panel ›").
- **Rituals:** purple, red when late; entry is the Today drawer and the dock reminder; Panel steps or one Full page.
- **Focus:** panel opens ready (Top 3 #1 preselected) → running (clock counts down) → hidden (timer lives in the clock ring) → done card (writes "◷ 25 min focus · task" to today) → break (purple ring).

## 11. Icons
Phosphor Light (MIT), 20 px in panels, 18 px in satellites, stroke ink/primary or sky. Marks are text glyphs: ◇ ◆ ○ – = › ◷.

## 12. Accessibility checklist
Text ≥ 12 px; text contrast ≥ 4.5:1 (ink/primary, ink/secondary); focus ring on everything; every action reachable by keyboard; colour never the only signal (late also says "late", moved shows "moved 3×"); reduce motion respected; targets ≥ 28 px.
