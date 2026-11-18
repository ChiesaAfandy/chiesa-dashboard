# Chiesa Dashboard · Module map (agreed 17 Nov 2026)
_Read with 12-architecture.md. This replaces the old "Journal is half built into the core" layout. Files on disk do not change._

## The idea
The core is a container. Everything you *use* is a module plugged into it: Journal, Calendar, Tools (Focus), later Collection, Finance, AI. A module can be switched off and nothing else breaks: the parts that used it quietly disappear or fall back.

## The four levels (every module gets them, the core owns the frames)
| Level | What it is | Example (Journal) |
|---|---|---|
| **Widget** | a stand-alone card that lives on Home or in the Book's side column | the Today card (Top 3 + "Next · 16.00 …") |
| **Peek** | the small pager under the widget, pages swap with ‹ › | "Today · the rest of the log", 2 / 6 |
| **Panel** | half the screen, tabs for the module's pages | Day panel with Timeline · Day · Month · Future · Someday · Routines |
| **Full page** | everything: the Book with ribbons, the module's widgets inside, menu navigation (compass) | the Day spread |

The core draws the frames (card, pager, panel with tabs, Book with ribbons, compass and side column). A module only fills them. The Journal does it first; Calendar and Focus get the same four levels.

## What lives where
**CORE (the container)**
- Home: the Home button and menu (dock), the clock (bottom left), the date and greeting (top left), the slots modules fill.
- Files: reading and writing, the vault folder structure, backups, "Not saved", the error log.
- Windows: overlay (click-through, never steals focus), tray, notifications, Start with Windows, the Capture window and its key.
- Interaction: Undo, keys, toasts, panels and rituals hosts, the four-level frames.
- Shared services: Settings (each module adds its own section), tags, Search (asks every module), the Capture box (modules say where lines go), reminders (anything with a time, from any module), the **action log** (every change, written by the core).
- The connections board (below).

**JOURNAL module**
- The day files and everything in them: Timeline, Day, Top 3, times, mood, On my mind.
- Month, Future, Someday, **Routines** (they stay in the Journal).
- Close the day, Quiet days / Welcome back, Month start, the evening and late reminders.
- Its widgets, peek pages, panel pages and Book pages; its search results; its capture targets (Today, /f /s /r); its Settings section (close-the-day time, late time).

**CALENDAR module (read-only, the record)**
- Month · Week · Agenda: everything any module puts on a date (today: the Journal's events and open tasks).
- **Activity:** the action log seen with a good visual. Surface level = the actions that matter (done, added, moved, focus sessions, Close the day); a "show all" switch goes deeper (every tick, edit, move).
- It no longer adds events; you add them in the Journal or with Capture.

**TOOLS module**
- Focus: Pomodoro, Timer, Stopwatch (and its four levels).

## Connections between modules (they talk, nothing breaks when one is off)
Modules never import each other. They offer and ask through the core's connections board:
| Offer | Given by | Used by | When the giver is off |
|---|---|---|---|
| dated items ("what is on these dates") | Journal (later Finance, Collection) | Calendar, reminders, clock ring, next-up | Calendar shows only the rest |
| tasks to work on (Top 3, open tasks) | Journal | Focus | Focus runs without a task |
| "write a note under this item" | Journal | Focus ("◷ 25 min focus" under the task) | the session only goes to the action log |
| search results | every module | Search | its results are missing |
| capture targets (Today, /f /s /r) | Journal | Capture box | Capture has no target and hides |
| actions (the log) | core, from every command | Calendar Activity | — (always on) |
| open a place ("open this day") | every module | Search, Calendar, reminders | the link just doesn't show |

## Decisions (17 Nov)
1. Four levels for every module, frames in the core.
2. Search, Capture box and Settings in the core; modules fill them.
3. Reminders in the core, reading dated items.
4. Focus asks the Journal for tasks; modules connect through the board and survive each other being off.
5. Tags and the action log in the core.
6. Routines stay in the Journal.
7. Calendar Activity: important actions by default, "show all" for everything, drawn well.
