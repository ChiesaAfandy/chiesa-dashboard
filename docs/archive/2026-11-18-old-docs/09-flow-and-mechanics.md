# Flow + Mechanics (design v2)
Status: **CURRENT** 2026-11-15 · Source: Figma "Chiesa Dashboard Design" + `decisions.md` (15 Nov entries).
This file describes how the dashboard is organised and how every part behaves, as designed on 15 Nov 2026.
Where it disagrees with `07-screen-spec.md`, **this file wins** (07 still holds the journal rules, saving, shortcuts and modes).

---
## 1. The idea in one paragraph
The dashboard is my bullet journal on the right monitor. **Home** shows small widgets I can glance at.
Small things open as a **Panel** (overlay or half screen) without leaving Home.
Reading and writing in detail happens in **the Book**: a full-screen journal with five pages
(Day, Month, Future, Someday, Routines). Everything is built from the journal's own structure, so the menu stays small.

## 2. Three depths
| Depth | What it is for | How you get there | Closes with |
|---|---|---|---|
| **1 · Widgets** (Home) | A glance, no clicks | Always on screen | — |
| **2 · Panel** (overlay / half screen) | Small things; Home stays visible behind | Click the widget it belongs to | Esc, or click the same thing again |
| **3 · The Book** (full screen) | Reading and writing in detail | "Open full page", a Book widget, or (planned) Home | Home · Esc |

Rule: **widgets panel, the Book opens.** Nothing on Home opens a full screen except the ways into the Book.
### Panel versions (drawn 15 Nov)
All Panels use the same glass card as the Book widgets (icon + title, journal-style rows) and open next to what opened them. Esc closes (→ Home).
| Panel | Opened by | Where | Content |
|---|---|---|---|
| Calendar (mini calendar, kept) | click the clock | left margin, above the clock | month grid of date diamonds + the picked day's events; "Open Month in the Book ›" |
| Focus | click Focus | left margin, above the clock | Pomodoro · Timer · Stopwatch, big timer, sessions as diamonds, current task, Pause / Stop / +5 min; keeps running in the clock |
| Quick view | click the class chip | left column under Today | opens on **Rest of today** (the timeline); ‹ › then flips through the **Journal widgets**: Today · Month · Future · Someday · Routines |
| Search | Search button · Ctrl+K | centred above the dock | one field (search or log), Recent, Quick (Capture, Close the day, Hide, Settings). No destination grid: places live in the Book |
| Search results | typing in Search | same card | results grouped by Book page (Day, Routines, Month…); Enter opens it in the Book; last line "Log '…' to today" |
| Capture | Ctrl+. from anywhere | centred above the dock | one line + marks (◇ – = ○) + #tag; Enter saves → toast "Logged to today · Undo" |
| Settings | Search → Settings · Book footer | **half screen** (left half, rest dims) | Look (theme, wallpaper, reduce motion), Overlay, Journal (tags, day starts 04:00, close-day 21:00, Key), Shortcuts, Sync |

## 3. Layout rule (every screen, 1920×1080)
- 8 px grid. Margins: **72 left/right, 24 top/bottom**. Gap between stacked items: **24**.
- **Left column** (x 72, 520 wide), top-down: header (y 24) → Today card (y 220) → quick view / Close-day button (y 480).
- **Time corner** (bottom-left): clock touches the left and bottom margins (x 72, bottom point at y 1056).
  Focus sits on the clock's upper-right edge; the class chip sits on the bottom line, 16 px right of the clock.
- **Dock**: centred on x 960; Home centre at y 956; hint text 8 px under the dock, centred.
- **Panels open next to what opened them**: from the clock → left margin, 16 above the clock;
  from the dock / Ctrl+K → centred, 16 above the dock; full rituals → centred, top 120.
- **Right half stays free** (room for Chill with You).
- Wallpaper is switched off on all screens for now (layers kept; switch back on later).

### Layout rules (16 Nov) · Figma section "Layout rules · sizes, spacing, controls"
- **Spacing (8 px grid):** 4 chips · 8 icon↔text, row gap · 12 small groups · 16 panel↔what opened it · 24 container padding and stacked items · 32 sections in a page · 48 big sections · 72 screen margin.
- **Radius:** 6 chip/tag · 8 row · 14 paper (Book, page, Today card) · 16 glass (widget, quick view, Panel) · 18 pill/toast.
- **Type:** 32 page title (Jost) · 22 panel title (Jost) · 18 row · 15 secondary row · 13 bold labels/buttons · 12 meta.
- **Containers:**
| Type | Used for | Size | Where | Close / up |
|---|---|---|---|---|
| Widget card | header, Today card | 520 × auto | left column x 72, 24 apart | — |
| Drawer | close day, add, late, closed | 504 × 64–72 | under its card | click again / Esc |
| Quick view | Timeline … Routines | 520 × 308 | under Today, y 480 | ●○○ "Open panel ›" · pager · Close |
| Panel · small | Focus | 520 × 320 | left column, y 480 | Close |
| Panel · wide | Calendar, rituals, catch-up | 760 × 320 | left column, y 480 | Close (+ "Open the full page ›") |
| Panel · centred | Search, results, Capture | 760 × ≤ 416 | centred, 16 above the dock | Close |
| Panel · page | journal pages | 680 × 770 | x 72, y 24, tabs inside the header | tabs + Close · ●●○ "Open full page ›" |
| Half screen | Settings | 880 × 1032 | x 72, y 24 | Close |
| Full screen | the Book | 1920 × 1080 | margins 72 / 24 | "Home · Esc" |
| Toast | logged, deleted, closed | auto × 36 | centred, 24 above the dock | fades, Undo inside |
- **Controls (L1 + X2):** every container has a **"× Close  Esc" pill** top-right (bottom-right on the quick view, end of the tab row on journal pages).
  Level = **three small diamonds** (●○○ quick view, ●●○ Panel, ●●● full) next to a button that says what happens ("Open panel ›", "Open full page ›").
  **Esc goes one level down:** full → Panel → quick view → Home. Shared parts: Control / Close · Control / Level + grow · Control / Back.

### 3b. Sizes, spacing and controls (decided 16 Nov)
**Spacing (8 px grid):** 4 inside chips · 8 icon↔text, row gaps · 12 small groups · **16 between a panel and what opened it** · **24 container padding and between stacked items** · 32 sections in a page · 48 big sections · 72 screen margin.
**Radius:** 6 chips · 8 rows · 14 paper (Book, page, Today card) · **16 all glass** (widgets, quick view, Panels) · 18 toasts.
**Type:** 32 page title (Jost) · 22 panel title (Jost) · 18 row (Nunito Medium) · 15 secondary row · 13 labels/buttons (Bold) · 12 meta.

| Container | Size | Where | Padding · header · footer | Close / back |
|---|---|---|---|---|
| Widget card | 520 × auto | left column x 72, 24 between | 24 · 56 · 32 | always there |
| Drawer | 504 × 64–72 | under its card, tucked 8 | 16 · one line | click again / Esc |
| Quick view | 520 × 332 | under Today (y 480) | 24 · 40 strip · 40 pager | Close + Esc, "Open panel ›" |
| Panel · small | 520 × 320 | left column y 480 | 24 · 64 · 56 | Close + Esc |
| Panel · wide | 760 × 320 | left column y 480 | 24 · 72 · 56, dividers | Close + Esc, full page link |
| Panel · centred | 760 × ≤ 416 | above the dock, 16 gap | 24 · 64 | Close + Esc |
| Panel · page (journal) | 680 × 770 | x 72 · y 24, tabs in the header row | 24 · 32 tabs + 46 title row | Close + Esc, "Open full page ›" |
| Half screen | 880 × 1032 | x 72 · y 24 | 32 · 72 | Close + Esc |
| Full screen (Book) | 1920 × 1080 | 72 / 24 margins | — | "Home · Esc" top-left, ●●● |
| Shelf (menu) | fits items | 16 above its dock module | 20 × 24 | Close (Home) / Esc |
| Toast | auto × 36 | centred, 24 above the dock | 16 sides | fades after 4 s, Undo inside |

**Header of every container:** [icon] Title · meta ······ [level] [grow] [close]; 24 padding, then a divider.
- **Level (L1):** three small dots show where you are: quick view ●○○ · Panel ●●○ · full ●●● (next to "Home · Esc" in the Book). The grow button says what happens: "Open panel ›" (quick view → Panel), "Open full page ›" (Panel → Book).
- **Close (X2):** a "× Close  Esc" pill, top-right of every container (quick view, every Panel, journal pages, rituals, Settings, Search, Capture).
- **Back:** a container opened from another one shows "‹ Quick view" on the left of its header.
- **Esc always goes one level down:** full → Panel → quick view → Home.
Shared parts: Control / Close · Control / Level + grow (Level 1 · 2 · 2 page · 3 full) · Control / Back.

## 4. Home (depth 1)
| Part | What it shows | What it does |
|---|---|---|
| **Header** (glass) | Date as a journal heading ("Tue 17"), month + greeting beside it, my **intention** handwritten (Kalam) with a pen underline | — |
| **Today card** | Top 3 tasks, "3 open · 7 logged", ribbon bookmark | "Open full page" → Book · Day |
| **Clock** (diamond, bottom-left) | See §7 | Click → calendar Panel |
| **Focus** (small diamond on the clock's edge) | — | Click → focus/pomodoro Panel |
| **Class chip** (under the clock) | Next event: "19.00 Kelas bahasa Jepang · in 15 min" | Click → **quick view** (below); click again or Esc closes |
| **Dock** | Reminder diamond · **Home** · Search | see below |

**Quick view** (opens in the left column under Today, from the class chip): opens on **Rest of today** (day line: now → next event → 21.00 Close the day → lights out); ‹ › flips through the Journal widgets. Its **Today page shows the rest of the log** (everything not in the Top 3: events, other tasks, notes, moved items), so it adds to the Today card instead of repeating it.

**Adding from Home:** a small sky **+ diamond on the Today card's folded corner** (next to the bookmark). It slides out the **Today drawer (State = Add)** with the same open line as the Day page: marks, Tab, #tag, "sat"/calendar, Enter saves (toast "Logged to today · Undo"). Same drawer design as Close the day, in blue (the day). Ctrl+. still opens Capture from anywhere.

**Dock (collapsed)**
- **Reminder diamond** (left of Home): by day "Today · N left" (→ Book · Day); after 21.00 it turns gold "Close the day" (→ evening ritual).
- **Home**: opens the **Menu**. The old wide dock (02), the Search-panel grid (03) and the menu panel are retired (archived 15 Nov).

**Menu = staggered dock + shelf (option C, picked 15 Nov)**
- Clicking Home unfolds the dock into a **zigzag row of diamonds**, each at its own height, joined by a thin line:
  "3 left" reminder · Journal · Collection · **Close** (Home, deep blue, centre) · Calendar · Tools · Search.
  Heights (diamond centres): Home 956 · Collection/Calendar 904 · Journal/Tools 944 · reminder/Search 912. Modules 72 px, ends 56 px, Home 112 px.
- Clicking a module (blue = open) opens its pages on a **glass shelf right above it**, in **one straight line** (56 px diamonds, 88 px apart, bottom at y 852, small pointer to the module). The first page has the focus ring.
- Collection has a small gold "later" badge; **Calendar has no shelf: it opens the calendar Panel straight away.**
- Keys: ← → module · ↑ into its pages · Enter open · Esc or Home closes.

**Modules and their pages**
| Module | What it is | Sub-menu |
|---|---|---|
| **Journal** (default) | what we are building now | Day · Month · Future · Someday · Routines (= the Book pages) |
| **Collection** | later: tracker for the media I consume (watch, read, play) | — |
| **Calendar** | later: the brain of the app, every date and event | no shelf: opens the mini calendar Panel directly |
| **Tools** | the extras | Capture · Focus · Notes (later) · Search · Settings |
- **Search**: Ctrl+K search + capture.

## 5. The Book (depth 3)
Full screen. Same parts on every page:
- **Top-left**: "Home · Esc" button (back to Home) + greeting + intention (small).
- **Top-right**: one **search + capture bar** — type to find, Enter logs it. (The old **Index is merged into search.**)
- **Left/centre**: the open-book **spread** (two pages, centre fold, dotted paper, blue bookmark). All pages are the same size.
- **Ribbon tabs** on the book's top edge: Day · Month · Future · Someday · Routines. The current page's tab is blue and taller. Click a tab to jump.
- **Page tag** at the top-left of the page: "◇ Today / Month / Future / Someday / Routines" (tells where you are).
- **Right column**: the **compass** (clock in the middle, four diamonds around it) and below it a **Book widget** (§6).
- **Footer**: Settings · Ctrl+K search · Hide. (Mood is no longer a separate place: it lives in the log as `=` and in Day's mood row.)

### Compass (also works with arrow keys)
| Page open | ↑ up | ← left | → right | ↓ down |
|---|---|---|---|---|
| **Day** | Someday | Month | Future | Routines |
| **Month** | Someday | Day | Future | Routines |
| **Future** | Someday | Day | Month | Routines |
| **Someday** | **Month** | Day | Future | Routines |
| **Routines** | Someday | Day | Future | **Month** |
Logic: up = Someday (whims/wishlist), down = Routines, left/right = the other two time pages.
On Someday and Routines, their own slot is taken by Month.

### Pages (all in the Day page's design language)
- **Day**: Top 3 (highlighted rows), Log (journal lines with signifiers), This week (date diamonds), Today's schedule (time line with "now"), On my mind, Mood row, Close the day / Later.
- **Month**: left — calendar made of date diamonds (today blue, dots = logged entries), Coming up (events); right — This month top 3, Also this month, From the Future log ("put on today"). Unfinished month tasks are offered again when the next month starts.
- **Future**: last month (done / moved), this month, next months, empty months ("Nothing yet"). Each month's items move into that month when it starts.
- **Someday**: idea list, each with "plan it" (moves it into a month) and its tag; Picked lately; nothing here expires.
- **Routines**: every routine with its rhythm; This week "4 of 6 on track"; last 14 days as small diamonds (filled = done), today's column highlighted. Missing a day never resets anything.

### Journal pages as a Panel (16 Nov, trying it out)
Three levels for the journal, same pages in the same order everywhere:
| Level | Pages |
|---|---|
| **Full page** (the Book) | Day (with its schedule) › Month › Future › Someday › Routines |
| **Panel** (one page) | **Timeline** › Day › Month › Future › Someday › Routines |
| **Quick view** (under Today) | Timeline ("Rest of today") › Day ("the rest of the log") › Month › Future › Someday › Routines |
| **Widgets** (shared parts) | Day · Month · Future · Someday · Routines: used in the bottom-right of every Book page (the widget loop) and as the quick view's pages |
**Timeline Panel:** today's log on a time line (08.20 → 23.30): logged moods/notes/done tasks with their time, events, the blue **now** line, the next event highlighted ("in 15 min"), 21.00 Close the day (purple), lights out. Full page → Book · Day.
**Opening the quick view:** the class chip opens it on Timeline; **clicking the Today card (Top 3) opens it on Day** (screen 01d). Each quick-panel page opens its Panel.
- **Where:** a flat paper container over the left column (header + Today), x 72 · y 24 · 680 × 770. Clock and dock stay; the right half stays free.
- **Look:** same paper, border and shadow as the Today card. No ribbon, back sheet or side arrows (see §3c).
- **Moving:** page tabs sit in the header row (Timeline · Day · Month · Future · Someday · Routines, active = sky), Close on the right. **Esc** goes up to the quick view or Home. "Open full page ›" opens the Book on that page.
- **What each page shows:** Day = Top 3 + Log + open line · Month = calendar + Coming up · Future = this month + the next months · Someday = ideas + Picked lately · Routines = every routine + "This week". The rest stays in the full page.
- **What opens it:** Menu → Journal → a page, the quick view's journal widgets, the mini tabs. The Today card's "Open full page ›" and the Book's own widgets still go to the Book.

## 6. Book widgets (bottom-right of every Book page)
Loop: **Routines → Day → Month → Future → Someday → (Routines)**. Each page shows the widget of the page **before** it:
| Page open | Widget shown | Widget content |
|---|---|---|
| Day | Routines | routines with progress + tick |
| Month | Day ("Today") | top 3 + next event |
| Future | Month ("November") | month tasks with progress + next event |
| Someday | Future ("Coming months") | next months' items |
| Routines | Someday | 4 ideas with "plan it", shuffle |
Clicking a widget opens its page. All five are one shared part ("Dashboard / Book widget", Page = …).

## 7. Clock (A + C)
- 24-hour ring around the diamond: top 00, right 06, bottom 12, left 18.
- The part of the day already gone is **coloured by the sky**: navy night → pink dawn → bright day → orange dusk.
- **Horizon** in the bottom corner: the sun rises and sets on it during the day; a crescent moon at night.
- **Events** from the calendar sit on the ring as dark blocks (e.g. 13.00 meeting, 19.00 class).
- Gold dot = now. Small ink diamond = 21.00 Close the day.
- Time big (Jost), date as numbers ("17 / 11").

## 8. Journal controls (decided 15 Nov)
**Marks and states**
| Mark | Meaning | Look |
|---|---|---|
| ◇ | Task | open = outline diamond |
| ◆ | Done | filled diamond + muted text, **no strike** |
| › | Moved | muted, "moved to tomorrow" / "moved N×" (red after 3) |
| ~~text~~ | Cancelled | **struck through**, stays visible |
| ○ | Event | time as a small blue **chip in front of the text**: ○ [19.00] Kelas bahasa Jepang |
| – | Note | |
| = | Mood moment | plum line |
| 1 2 3 | Top 3 | highlighted rows with a numbered diamond |

**Adding (1 A+B):** an **open line** always waits at the end of the Log ("write the next line…").
It starts with **four small mark diamonds** (task · event · note · mood): click one to pick, the active one is blue.
Power-user: **Tab** cycles the mark, **#** opens the tag list, **Enter** saves and a new empty line appears.
Typing a time ("19.00 …") on an event puts it on the clock ring and Today's schedule.

**Changing (2 C):** click the mark = **done** (click again = undo).
Hover a row = small diamonds on the right: **› move · ✕ cancel · # tag · ✎ edit** (delete lives inside edit, never one click).

**Editing (E1):** ✎ on hover or double-click turns the row into an input in place: mark, text, tag and day ("Today · Tue 17"). **Delete lives here** and shows a toast "Deleted … · Undo" instead of an "are you sure?" box. Esc cancels, Enter saves.
**Tag from the row (E2):** hover the row, click its tag: the chip expands and the same tag list opens under it.
**Another day (E3 C):** type it ("sat", "tomorrow", "12 dec", "next week") and a chip shows where it lands ("→ Sat 21 Nov · 19.00"), or click the **calendar diamond** on the line for a mini month. Today's Log keeps "› Sat 21"; it also appears in the Future Log when it's next month or later.

**Mood (4 A + icons + gradient):** the mood row = how the whole day felt; "=" lines = moments.
Five diamonds with a face icon and a word, coloured **red → purple → blue** (bad → good):
drained #EF4A5B · low #BC63A5 · okay #8A7BEF · good #5E9AEF · great #33B9EE. Picked = filled.
Note: red here is a feeling, not a warning; it only fills when picked, so it doesn't compete with "late".

**Tags (5 C):** type **#** while writing (list under the line) or hover a row and click the **tag spot**; same list. "+ new tag" gets the next free colour.
**Default = Me:** every new task, event or note gets **Me** unless I type another tag (the open line shows a faint "Me" chip until then). Mood lines get no tag.
**Hover a tag** = the chip itself expands, same styling, to show its full name ("FX · FXMedia", "Wo · Wedding organizer", "Tm · Tomodachi", "Fnb · Food business", "Me · Personal"); it grows to the left so the right edge stays put.
FX blue #2F80C9 (FXMedia) · Wo orange #C9772E (wedding organizer) · Tm green #2E9E6B (Tomodachi) · Fnb rose #B8456E (food business) · Me grey #7A7C9C (personal).

Shared parts (Figma, section "Journal controls · shared parts"): Journal / mark picker · open line · row actions · tag (Default / Expanded) · tag picker · mood, plus a row-states reference card.

## 9. Rituals (panel + full Book page; purple, red when late)
**Colour ladder:** sky blue = the day · **purple #8A7BEF** = rituals (deep #5F51D4, soft #EFEDFD) · **red #EF4A5B** = late.
Anything late is red everywhere: the dock reminder (solid red), the **Home button**, the Today drawer and the ritual container itself (red border + soft red header).
Late rules: a day not closed by **01.00** is late. **1 blank day** (nothing logged) is enough. Welcome back (away 3+ days) stays calm purple.

**Entry: the Today drawer** (shared part "Today · evening drawer"): a strip that slides out from under the Today card.
States: Close the day (purple, from 21.00) · Late "Close yesterday" (red) · Blank days "N blank days" (red) · Closed "✓ Day closed · good night" (soft purple).
No floating button anymore. The dock reminder does the same job (purple "close" / red "late" / red "N days" / soft ✓ "closed").

**Container 1 · Panel** (glass panel in the left column, x 72 · y 480 · 760 × 312, like the Calendar Panel). Home stays visible, no grey screen.
Header: diamond + title + meta, steps as small diamonds on the right ("2 of 4 · On your mind"). Footer: Not now / Later / Skip all · "Open the full page ›" (Close the day only) · ‹ Back · diamond Next (or the final ✓ button).

**Container 2 · Full page** (the Book, Day page in evening mode): the **Day tab turns purple** (red when late), page tag "◇ Close the day".
All four parts on one spread: left = Done today + On my mind + mood; right = Still open (› tomorrow · future · someday · drop) + Tomorrow's top 3 + intention.
Big purple diamond "Close the day ✓" + small "Later". For when I want to see or change more.

**Close the day** (Panel steps): 1 Done today · 2 On your mind (saved as `=`, mood) · 3 Still open (moving keeps history, original marked ›) · 4 Tomorrow's top 3 + intention → "Close the day ✓" → **24 Day closed** (toast, drawer + reminder "closed" until midnight).
**Late** → 26 (red Home/drawer/reminder) → 27 Close yesterday Panel (red) or 28 full page (red) → Home back to blue.
**Blank days** → 29 → 30 Catch up Panel (red): one optional line per blank day, Done / Skip all. Nothing resets.
**Month start** (Panel, 3 steps): Last month (carry over · someday · drop) · Future Log (events land on their day; this month · pick a day · not yet) · Welcome (routines keep · change rhythm · pause + the month's intention) → "Start December ✓".
**Welcome back** (Panel, 1 step): one optional line per missed day, Done / Skip all. Runs before Month start if both are due.

## 10. Open / next (checked 15 Nov, after the flow clean-up)
**Journal controls: done (see §8 and §4).** Edit/delete, tag from the row and the day chip are drawn as reference cards in "Journal controls · shared parts"; adding from Home is screen 01c.

**Screens or states not drawn yet**
- Month start pushed to "Later": what the reminder shows until I do it.
- Focus: running (timer in the clock) and finished.
- Search: no results; opening a result (the entry highlighted on its page).
- Calendar Panel: clicking another date (a past or future Day page).
- Book pages when empty (new month, empty Someday).
- Settings: add the ritual rules (close-the-day time 21.00, late at 01.00) and check the rest is current.
- Hover / pressed / keyboard-focus looks (menu, Panel buttons, rows).

**Reminders from Chiesa (15 Nov, bring these up after the journal-controls step):**
- A **scrolling system for overloaded lists** (Log, Top 3, Panel lists, widgets): what happens when there are more items than fit.
- **Three levels for every part, like Home → Panel → Book:** widget (mini view) → Panel (contained view) → fullscreen. Journal pages: **Panel done 16 Nov (try-out, see §5)**; still to do for the other parts (Collection, Calendar, Tools) when they are designed.

**Later (parked)**: Collection module, Calendar module (the brain), Notes tool, dark mode, wallpaper back on, overlay mode details, distinct dock icons, Dailies rework.

**Small fixes**: the ☾ in the Panel header reads like a "c" (swap for the moon icon); the web snapshot page shows the old menu and rituals (re-export when the design settles).

## 11. Visual language (short)
Bright, never bland; no grey/lavender. Sky #33B9EE (soft #E4F7FD, deep #0B8DC2), red #EF4A5B signals, gold #E3A13B special moments, ink #3E4066.
Jost (titles, time), Nunito (text), Kalam (handwriting: intention). Diamonds = navigation and marks; warm dotted paper = my writing; glass = controls; blue ribbon/bookmark = signature.

## 12. Where things are in Figma (Main Project page)
| Section | What |
|---|---|
| **Interaction map · read me first** | 14 rows, one per thing you do (glance, open a Journal page, use a tool, calendar, focus, rest of today, search, capture, settings, move in the Book, widget loop, close the day, opens by itself, other states). Screens repeat on purpose; arrows say what you click |
| **Dashboard flow v2 · Home → Panel → Book** | the current flowchart: columns Home (01, 20 evening, 21 empty, 23 overlay) · Panel (7) · the Book (5 pages) · Rituals (19, 18, 14–17) |
| Components · shared parts | Header · journal page, Next up · chip, Dock · collapsed (Reminder = Today / Close day), Clock (Time variants), Quick view (3 pages), Book widget (5 variants), Today card, Focus |
| Archive | decided or replaced work, dated: flow v1 (wide dock, old pages 06–12, old popups 03–05, 11, 13, 22), menu options, Book navigation options, Home idea boards |
Prototype start points: "Home", "The Book · Day", "Evening · Close the day", "App start · Welcome back".

## 13. Tools note
The Figma bridge in `tools/figma-bridge/` is a patched Hopp bridge: screenshots come back as images; if Figma is in the
background a screenshot stops after 45 s with "bring Figma to the front" (Figma pauses rendering when hidden).
Undo: see `tools/figma-bridge/README.md`.


## 3c. Naming and the journal panel container (16 Nov, late)

**Three levels, final names.** Quick view (small, under the Today card) → Panel (the container, over the left column) → Full page (the Book). Buttons: "Open panel ›" (quick view), "Open full page ›" (panel), "‹ Quick view" (back). Close is always "× Close Esc". Old words (peek, full spread, quick panel) are gone from labels, layer names and this doc.

**Journal panel = flat container**, not a booklet. Same paper, border and shadow as the Today card. No ribbon, no back sheet, no side arrows (the tabs switch pages).
- Size: 680 × 770, x 72, y 24. Padding 24 (top and bottom 20), content width 632, gap 16.
- Header row: six page tabs (76 × 30, gap 4, active = sky) on the left, Close on the right, a hairline divider under it.
- Title row: page tag on the left (wide enough for its word), level dots and "Open full page ›" on the right.
- Heading: Jost 30 title + 13 meta. Body below: rows are 40 high, full width, tags 8 from the right edge.
- Timeline: time column 56, rail column 44, row 46, "now" line fills the width; the next-up row has a soft highlight.
- Month: calendar spread across the width (pitch 90 × 54). Routines: 14-day strip inside each routine row. Future: one column, rows tight (40) so all four months fit. Content past the bottom is for the scrolling system.

**Fixes in this round:** Day-closed toast grows to fit and Undo is a button; clock sun and horizon stay inside the gradient ring (all five times); timeline margins rebuilt with auto layout.

## 14. Journal in detail (16 Nov, feature-complete pass)
Flow band 5 holds screens 31–55. Rule: every journal page can add, edit, delete and be empty.

**Adding (31–34, 53)**
- Every panel page has a pinned add line at the bottom (plus the global capture bar, Ctrl+.).
- Month: click a date diamond, the open line gets that date as a chip. Future: month chip, default next month; typing "jan" also works. Someday: one ◇ mark, no date. Routines: name + rhythm chips (Every day · N a week · Set days · Whenever).
- Events get a remind chip, default "15 min before" (53).

**Row actions (35–41)**
- Hover a row: → Top 3 · Edit · Delete (Day). Month and Future: Edit · Delete (Future also Move month). Someday: Plan it · Edit · Delete. Routines: Pause · Archive, click the name to edit.
- Top 3 full: a replace card lists the three slots, Esc keeps it as is (36).
- Delete shows "Deleted … · gone in 10 s · Undo" toast (41).

**Other day and empty states (42–45)**
- Calendar date opens the Day panel for that date, tag reads "Past day", prev/next day chips, banner says adding writes to that day.
- Empty Month, Someday and Routines each show a dashed empty card with one instruction.

**Search, focus, month start (46–51)**
- Search no result: offers Enter to add as a Someday idea. Enter on a result opens the Full page with the entry highlighted.
- Focus running: timer pill by the clock while the panel is hidden (Esc). Finished: toast with Start break.
- Month start: prompt on the 1st ("Plan December?", Later / Plan). After Later a reminder pill stays and the toast says we ask again tomorrow.

**Settings, reminders, states (52–55)**
- Ritual times: close-the-day prompt 21:00, day closes by itself 01:00. Tag management (rename, colour, add). Notifications section (event reminders, close-the-day).
- Event reminder card: "Kelas bahasa Jepang · in 15 min" with Snooze 5 min / Open Day.
- States board: default, hover (soft sky), pressed (sky fill), keyboard focus (3 px sky ring) for rows, chips, tabs, Close pill, dock and date diamonds.

**Still open:** scrolling for long lists (Month Coming up, Future, Day Log), pinned add line on the empty-state pages.

**Wiring (16 Nov, night):** 38 new links, 824 total, all resolve (the 4 'unknown' targets are Quick view component swaps). Entry points: Day row and open line, Month date 21 and Coming-up row, Future and Someday and Routines rows and headings, Calendar date 10, Search field and result, Focus Esc, Settings Tags row. Inside band 5: Top 3 chip, Delete to Undo toast, Replace back to Day, empty pages chained by tab, Later to Plan December, Open Day and Snooze on the reminder. Event-driven screens with no click-in: 50 month start, 52 reminder, 55 states board (plus old 19, 21, 23). Self-links are not allowed in Figma, so Pause on a routine and the prev/next day chips are not wired.

**Full page versions (16 Nov, night, screens 56–67):** everything in the panel also exists on the Full page (Book).
- Add lines pinned at the bottom of the left page: Month (date chip), Future (month pills + chip), Someday (single mark), Routines (rhythm pills). Day already had its line.
- Hover actions on the left page: Day (→ Top 3 · Delete, click the name to edit), Month (Edit · Delete), Future (Move month · Edit · Delete), Someday (Plan it · Edit · Delete), Routines (Edit · Pause · Archive).
- Empty states: Month (new month), Someday, Routines, each with a dashed card on the left page and a hint on the right page.
- Links: 1005 total, all resolve. Entry from the Book pages by date 21, rows and headings; empty pages chain by their ribbon tabs. Not wired on the Full page: Delete toast, Top 3 full card, past-day view (the panel versions cover those).
- Open: add line on the empty Full pages.

## 15. Figma tidy-up (16 Nov, night)
- Page order, top to bottom on the left: Input system options (to decide), Layout rules, Journal controls (final), Dashboard flow v2, Archive · superseded or unused, Playground, Archive · explored ideas. Components sits left of the flow, Interaction map right of it. No section overlaps another.
- The flow section was too short for band 5 and overlapped Playground and the old Archive; it now covers all five bands.
- Archive · superseded or unused holds: the decided Journal controls options (E–G), and three components with no instances (Greeting, Dock expanded, Back).
- Components were repacked into a grid and the Journal controls left half was spread out so parts no longer overlap.
- Input system on the Full page: seven decisions with visual options are in the new section; my picks are 1A 2A 3A 4A 5A 6A 7A, not decided yet.

## 16. Decided 16 Nov (late night) · input on every page, flow v3
**Row hover = the 15 Nov diamonds everywhere.** › move · ✕ cancel · # tag · ✎ edit, right of the row, before the tag. Day adds a ① diamond in front (to Top 3; when full it opens the replace card). Someday: › = plan it into a month. Routines: II pause · ✎ edit (archive inside edit). Delete only inside ✎ edit, then the "Deleted · Undo" toast. Long titles truncate with "…" while hovering. The text-chip version (Top 3 · Edit · Delete) is dropped.
**Add line = end of the list, pins when full.** Right after the last item on the page; when the page is full and scrolls, it sticks to the bottom. Full page: Day on the left page, Future on the right page after the last month, Someday and Routines on the left page.
**Capture bar on the Full page = goes to the open page.** A preview under the bar shows where it lands before Enter: Day → Today's log, Month → the typed date ("fri 15.00"), Future → the typed month or next month, Someday → an idea (dates ignored), Routines → a routine (every day). Prefixes send it elsewhere: /t Today · /f Future · /s Someday · /r Routine.
**Edit in place (Future example):** ✎ or double-click, the row becomes a field with its date chip and Delete; Enter saves, Esc cancels.
**Still default, not asked:** right page = read and pick, rows edit in place, no extra add lines. After Enter = sky flash on the new row + "Added · Undo" toast.

**Flow v3 (Figma section "Dashboard flow v3 · by journal page")**
Bands: 1 Home · 2 Tools · 3 Day · 4 Month · 5 Future · 6 Someday · 7 Routines · 8 Rituals · 9 Reference.
Each page band = Panel row on top, Full page row under it. Columns: 1 default · 2 adding · 3 capture bar (Full page) · 4 hover a row · 5 edit or extra (Day: Top 3 full; Future: edit in place) · 6 empty or after (Day: past day; Future: deleted · Undo) · 7 Day only: Timeline tab.
Screens renamed "Page · Panel/Full page · state". 83 screens, 1105 links, all resolve. Not linked on purpose: empty Today, overlay mode, Welcome back, class reminder, states board.
Archived: the old "Plan December?" prompt (Month start already opens by itself; its Later now leads to the reminder state) and the first input-options board.

## 17. Focus (decided 16 Nov: 1A 2A 3A 4A)
- **Click Focus = the panel opens ready** (new container style: ◷ Focus + Close in the header, divider). Tabs Pomodoro · Timer · Stopwatch, length 25 / 50 / custom, today's Top 3 to pick from (#1 preselected), "Start 25 min". Any log row can also be picked.
- **Running:** big time left, "break at 19:03", session diamonds "2 of 4", the task, Pause · Stop · +5 min. The clock counts down at the same time.
- **Hidden (Esc or Close):** the timer lives in the clock. The ring becomes the countdown (blue = time left), the big number is the time left, the small line reads "left · Focus · 6.45 PM". Clicking the clock reopens Focus (the Calendar opens from the clock only when nothing is running).
- **Session done:** a purple card above the clock: "◷ Focus done · 25 min, on Finish Glow Up · session 2 of 4", "✓ written in today's log", Start 5 min break · One more · Done. The log line is "◷ 25 min focus · <task>".
- **Break:** the ring and numbers turn purple and count the break down ("4:12 break left").
- **Timer:** one countdown of any length, no sessions. **Stopwatch:** counts up from Start; "Stop & log" writes the time in today's log (card: Start again · Edit time · Done).
- Flow: Tools band, rows "Clock and Focus (Pomodoro)" and "Focus · Timer and Stopwatch". Old pill and toast screens and the decision board are archived. 88 screens, 1170 links, all resolve.
- Not built yet: a paused state, Focus started from a log row, the log line itself shown in the Day page.

## 18. Completed list (16 Nov, night) · my picks
- **Focus:** paused state (ring dims, Resume), pick any task from the log (type to filter), the session line "◷ 25 min focus · <task>" shown under its task in the Day page.
- **Empty states now have the add line** (Month, Someday, Routines; Panel and Full page). Placeholder text says what to write; Month's first line defaults to the 1st of the month.
- **Edit in place on every page:** Day (day chip + Delete), Month (date and time chip + Delete), Future (date + Delete), Someday (Plan it › + Delete), Routines (rhythm chip + Pause + Archive). Full page has Future as the example (+ deleted · Undo toast).
- **Full page:** Top 3 is full card, past day (‹ Sun 9 · Today · Tue 11 › in the tag row, meta says adding writes to that day). No Timeline tab on the Full page on purpose: Day's right page already is the timeline.
- **Capture:** the Capture panel (Ctrl+.) is the capture bar for Home and always goes to Today; same /f /s /r prefixes. On the Full page the bar also searches: "Enter adds it to Today's log" is first, matches are listed under it (↓ to pick, Enter opens).
- **New states:** first launch (empty Today + welcome card: three things to know, Got it / Show me around), reminder snoozed ("snoozed · back 18:55"), offline chip top right ("saved on this PC, syncs when the home server is back"), sync failed in Settings (red "couldn't sync · last 18:20 · Retry"), tag manager (rename, colour dot, delete moves items to Me, + New tag).
- **Consistency pass:** Calendar, Search, Settings and Capture panels got the header divider; the Calendar month arrows are now real ‹ › buttons. Ritual panels keep their own purple style on purpose.
- **Housekeeping:** Rituals screens lost their old numbers; the old Interaction map is archived (the flow is now the map). The Full page keeps the book look on purpose (it is "the Book"); only panels are flat.
- Flow: 105 screens, 1421 links, all resolve, no overlaps. Not linked on purpose: empty Today, overlay mode, Welcome back, class reminder, first launch, offline, states board.

## 19. Scrolling (Claude's pick, 16 Nov)
- **Rule:** the container never grows. Header (tabs, title row, heading) stays; only the list scrolls; the add line stays pinned at the bottom once the list is full.
- **Signals:** a 28 px paper fade at the edge where there is more (bottom = more below, top = more above after scrolling); a 4 px scrollbar inside the right padding that shows on hover or while scrolling (sky thumb 70 %, faint track). On the Full page a small "N more below" count sits above the list.
- **What scrolls:** Day panel = the whole body (Top 3 + log). Month panel = only the Coming-up list; the calendar stays. Future / Someday panels = the body. Full page = each page scrolls on its own (Day: the log under Top 3; Future: the right page). Settings = its body.
- **Widgets on Home never scroll.** A quick view shows up to 5 rows, then "+ N more · Open panel ›".
- **Keys:** ↑ ↓ move between rows, PgUp / PgDn and Home / End jump, the wheel scrolls the list under the cursor.
- Figma: band "9 · Long lists (scrolling)": Day / Month / Future / Someday panels, Day and Future Full page, Home quick view. The scroll areas really scroll in the prototype. 112 screens, 1531 links, all resolve.

## 20. Last analysis (before handoff)
Still open, in order of importance:
1. **Contrast:** secondary grey #7A7C9C on paper #FBFAF4 is 3.9:1, under the 4.5:1 needed for small text (meta lines, hints, tags). Fix: darken ink2 to #6A6C8C (4.85:1) or #66688A (5.1:1).
2. **Components:** the new pieces (row actions with ①, edit-in-place row, capture preview, empty card, Focus panels, done card, scroll fade and scrollbar) are one-offs. Turn them into components before building.
3. **Patterns shown once:** Undo toast (Future), edit in place on the Full page (Future), past day (Day). The spec says they apply everywhere.
4. **Prototype limits:** a timer can't run out on its own (click the Focus diamond), self-links (routine Pause, ‹ › day steps) can't be wired, sticky month labels while scrolling are not possible in Figma.
5. **Parked on purpose:** dark mode, wallpaper, overlay details, Collection, Notes, distinct dock icons.

## 21. Writing on every page + overlap fixes (16 Nov, late)
- **Every Month, Future, Someday and Routines screen now shows its add line**, not only the "adding" screens (Panel and Full page, 45 screens). It sits right after the list; when the list is full the line pins to the bottom and the list scrolls. Placeholders: Month "write a plan · click a date to pick the day…", Future "write a plan for a later month…", Someday "write an idea…", Routines "name a new routine…". Clicking the line opens that page's "adding" screen. Single-mark pages show one ◇ and an Enter key.
- **Overlaps fixed:** the floating "Close the day" + "Later" diamonds were removed from the Day Full page and its copies (the evening entry is the Today drawer and the dock reminder, as decided; the big diamond stays only on the Close-the-day Full page). Edit-in-place hint no longer covers the next row on the Future Full page. Ritual Full page subtitles no longer touch their titles.
- By design, not overlaps: the Focus diamond tucked on the clock's corner, the page tabs tucked behind the book, the back sheet under the book.

## 22. Closing pass (16 Nov, 03:xx)
- Every screen checked automatically (text collisions, duplicates, colours, sizes). Fixed: duplicate add lines on 6 screens, long placeholders shortened, stale wording ("quick panel", "gold diamond", "the Book" in labels).
- Contrast fix applied everywhere: ink/secondary #7A7C9C → #6A6C8C (and near-duplicate greys merged: #6B6D94, #6F7194 → #6A6C8C; #9A9CB0, #8E90B0 → #9A9CB8; #DADBE8 → #DBDCE8). Variables updated to match; ritual, mood, divider, toast and placeholder colours added; radius and size tokens added.
- Tools screens renamed "Search · Panel …", "Settings · Panel …", "Calendar · Panel …". Prototype starting points: Home, Day panel, Full page Day, Focus, Evening, First launch.
- Design system v1 built on the "Design System" page (old sections renamed "Old · …" and moved down). Docs: 10-design-system.md, 11-build-handoff.md.

## 23. Data decisions (16 Nov)
- **No delete, only archive.** "Delete" in edit is now "Archive" (neutral, not red); toast "✓ Archived … · Undo for 10 s". Archived lines live in Journal/Archive/YYYY-MM.md with their source, restorable, searchable.
- **Files:** one file per day + Months, Future, Someday, Routines, Archive.
- **Sync:** Syncthing over Tailscale (Tailscale = private network to the home server, Syncthing = copies the folder).
- **Reminders:** only while the app runs (v1).
