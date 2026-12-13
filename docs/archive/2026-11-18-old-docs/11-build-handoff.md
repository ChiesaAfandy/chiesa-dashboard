# Chiesa Dashboard · Build handoff v1
_16 Nov 2026. Read with 09-flow-and-mechanics.md (behaviour, decisions) and 10-design-system.md (tokens, components). Figma: "Dashboard flow v3 · by journal page" (112 screens, 1568 links, starting points 1–6) and page "Design System"._

## 1. Stack and principles (as decided)
- **App:** Tauri 2 desktop app, UI in Svelte + TypeScript, Windows first, right monitor 1920 × 1080; Android later.
- **Data:** local-first Markdown files, readable in Obsidian. The app never needs the server to work.
- **Sync:** to the home server (method still open, see §8).
- **Scope v1:** Journal (Day, Month, Future, Someday, Routines, rituals) + Tools (Capture, Search, Focus, Calendar view of the journal, Settings). Not in v1: Collection, real calendar accounts, AI companion, dark mode, wallpaper, game layer.
- **Time budget:** about 1 hour a day, so the build goes in thin vertical slices (§7), each usable on its own.

## 2. Screens to build (from the Figma flow)
| Band | Screens (states) |
|---|---|
| 1 Home | default · quick view (Day, class chip) · adding to today · first launch · evening reminder · empty Today · class reminder + snoozed · overlay mode · offline |
| 2 Tools | Menu (Journal, Tools) · Capture panel · Search (empty, typing, no results, result opened, in the Full page bar) · Calendar panel · Focus (idle, pick task, running Pomodoro/Timer/Stopwatch, paused, hidden in clock, done card, break, stopwatch logged, logged in Day) · Settings (main, rituals/notifications, tags, sync failed) |
| 3 Day | Panel: default · adding with reminder · edit in place · hover · Top 3 full · past day · Timeline tab. Full page: default · capture bar · hover · Top 3 full · past day |
| 4 Month | Panel: default · adding (date) · hover · edit · empty. Full page: default · adding · capture bar · hover · empty |
| 5 Future | Panel: default · adding (month) · hover · edit · deleted + Undo. Full page: default · adding · capture bar · hover · edit · deleted |
| 6 Someday | Panel: default · adding · hover · edit · empty. Full page: default · adding · capture bar · hover · empty |
| 7 Routines | Panel: default · adding (rhythm) · hover · edit · empty. Full page: default · adding · capture bar · hover · empty |
| 8 Rituals | Close the day 1–4 + closed · Close the day Full page · Late (next morning, close yesterday Panel/Full page) · Blank days + catch up · Welcome back · Month start 1–3 + pushed to Later |
| 9 Long lists | scrolling behaviour for Panel, Full page and widgets |
| 10 Reference | interaction states board |

## 3. Behaviour rules the code must follow
- **Day boundary:** a new day starts at 04:00. Close-the-day prompt from 21:00. A day not closed by 01:00 becomes late (red). One blank day is enough to show "blank days".
- **Moving:** a moved entry stays in its original place as "› moved to <date>" and appears on the new day; after 3 moves the label turns red ("moved 3×").
- **Future → Month:** on the 1st, Future items of that month move into the Month page (Month start step 2 lets you place them).
- **Routines:** missing a day never resets anything; rhythm = every day · N a week · set days · whenever; the 14-day strip shows filled diamonds for done days.
- **Top 3:** max three per day; a fourth asks which one to replace (the replaced one goes back to the log).
- **Delete:** only from edit, with a 10 s Undo toast (what "deleted" means on disk is open, §8).
- **Capture:** Ctrl+. anywhere → Today. Full page bar → the open page (/t /f /s /r override); Enter adds, ↓ selects a search match.
- **Typed shortcuts:** day words (today, tomorrow, mon…sun, "21 nov"), month words (jan…dec), times (15.00, 15:00), tags (#fx #wo #tm #fnb #me, new tags allowed). Parse live, show chips, Backspace undoes a chip.
- **Focus:** Pomodoro 25/5 (4 sessions, long break 15), Timer any length, Stopwatch counts up. While running the clock shows the countdown; on finish a card appears and a log line "◷ 25 min focus · <task>" is written under the task in today's log.
- **Reminders:** events can have a reminder (default 15 min before); Snooze 5 min.
- **Scrolling:** containers have fixed sizes; lists scroll inside; the add line pins once the list is full; widgets never scroll ("+N more").
- **Offline:** everything works offline; the status chip shows when the home server is unreachable; Settings shows the last sync and Retry on failure.

## 4. Keyboard map
| Key | Action |
|---|---|
| Ctrl+. | Capture (from anywhere) |
| Ctrl+K | Search |
| Esc | One level back (Full page → Panel → Home), close popovers, cancel edit |
| Tab (in the line) | Next mark: task → event → note → mood |
| # | Tag list |
| Enter | Save line / open selected result |
| ↑ on an empty line | Edit the last entry |
| ↑ ↓ | Move between rows; PgUp/PgDn, Home/End jump |
| Space (on a row) | Done / undo done |
| E or double-click | Edit in place |
| T (Day) | To Top 3 |
| M | Move (date picker) |
| ← → (Full page) | Previous / next page tab; Alt+← → previous / next day |

## 5. Data model (proposal, Obsidian-compatible)
```
Journal/
  Days/2026/2026-11-17.md      one file per day
  Months/2026-11.md            month plan and Coming up
  Future.md                    sections per month: ## 2026-12
  Someday.md
  Routines.md                  routine definitions (name, rhythm, tag, paused, archived)
  .dashboard/settings.json     ritual times, tags and colours, notifications, sync
```
Day file:
```
---
date: 2026-11-17
intention: Be actionable with my tasks, so that I don't waste my life.
mood: okay
closed: 2026-11-17T21:15
---
## Top 3
- [ ] Prepare MoE interactive meeting #fx ^t1
- [ ] WO closing and planning #wo ^t2
- [ ] Room cleanup #me ^t3
## Log
- (o) 19.00 Kelas bahasa Jepang #me remind:15m ^e1
- [ ] Finish Glow Up Boutique phase 2 #fx ^t4
  - ◷ 25 min focus 18:20–18:45
- [>] Request reimbursement #me → 2026-11-18 (moved 3) ^t5
- – Phaser fits the dress-up game #fx ^n1
- [x] Pay the venue deposit #wo ^t6
- [-] Cancelled thing (stays struck)
- = Tired after the meeting, but okay
## Routines
- [x] Water the plants
- [x] Vitamins
```
Marks map to Markdown task states so Obsidian Tasks can read them: `[ ]` task, `[x]` done, `[>]` moved, `[-]` cancelled, `(o)` event, `–` note, `=` mood, `◷` focus. `^id` block IDs keep links between the original and a moved copy.

## 6. Components to build (Svelte)
Tokens first (CSS variables generated from the Figma variables), then: Diamond, Row (all marks and states), RowActions, OpenLine (with chip parsing), Chip, Tag, TagPicker, MarkPicker, MoodPicker, Button, Tabs, ClosePill, LevelDots, Toast, Card, Popover, EmptyState, ScrollArea (fade + scrollbar + pinned footer), Panel (680 and 520), Book spread, Clock (day, countdown, break, paused), Dock, Satellite, Header, TodayCard, QuickView, CaptureBar, FocusPanel, Notification.

## 7. Build order (thin slices)
1. **Skeleton:** Tauri + Svelte, tokens, fonts, Home static (header, Today card, clock, dock), file read/write of one day file.
2. **Day panel:** rows, open line with marks/tags/time parsing, done/move/cancel, edit in place, Top 3, Undo toast. Usable daily from here.
3. **Close the day ritual** (Panel steps) + late and blank-day states.
4. **Month, Future, Someday** panels + moving between them + month start ritual.
5. **Routines** + 14-day strip.
6. **Search + Capture (Ctrl+.)**.
7. **Focus** + clock countdown.
8. **Full page (the Book)** + capture bar routing.
9. **Settings, reminders, sync status, overlay mode** (click-through, always on top).
10. **Sync to the home server.**

## 8. Decisions still needed before coding
1. **What Delete does on disk:** A move to `.dashboard/trash/` for 30 days, recoverable (my pick, fits "never lose anything") · B real delete after the Undo toast · C no delete at all, only cancel.
2. **Files:** A one file per day + month/future/someday/routines files (my pick, Obsidian-friendly, small files) · B one file per month holding all its days.
3. **Sync with the home server:** A Syncthing folder sync (my pick: no server code, works on Android later) · B a small API on the home server · C Git.
4. **Reminders when the app is closed:** A only while the app runs (my pick for v1) · B a tray/background process that notifies even when closed.

## 9. Known limits of the Figma prototype
Timers can't run out on their own (click the Focus diamond); self-links (routine Pause, ‹ › day steps) can't be wired; sticky month labels while scrolling aren't shown.
