# Chiesa Dashboard · Roadmap (phases and steps)
_16 Nov 2026. Read with 12-architecture.md (how it's built) and 11-build-handoff.md (what each screen does). One step ≈ one 1-hour session. Week counts are rough guesses at 1 hour a day, 5–6 days a week; they will move._

> **Update 16 Nov (after the review):** Claude builds every step; Chiesa runs the hand tests at the end of each phase. So "one step ≈ one hour of yours" no longer applies; a phase is one or two chats. Changes to the plan below: (1) Phase 1 is reordered so "add a line and tick it from Home" comes before the module menu; (2) a **Calendar module** (Month · Week · Agenda + the clock's panel, on the date spine) is added to Phase 3 and is part of v1; (3) day files are core (`Days/` at the vault root); (4) blank days are purple, not red; (5) the capture key is Ctrl+Alt+.; (6) the Full page stays in v1 as the last phase. Details: 12-architecture.md §17. Progress: `app/docs/BUILD-LOG.md`.

## How to use this
- Work top to bottom. One step per sitting; commit when its "done when" is true.
- Each phase ends with something you can use. Don't start the next phase until you have used the current one for a few real days.
- New ideas go to `parking-lot.md`, not into the current phase.
- The app is "v1" at the end of Phase 5. Everything after that is a module added through the module contract (architecture §13).

## Overview
| Phase | What you get at the end | Rough size |
|---|---|---|
| 0 · Prepare | tools installed, overlay proven in Tauri | 1 week |
| 1 · Foundation | Home on the right monitor showing today's real Top 3; module shell in place | 2–3 weeks |
| 2 · Daily journal | the Day panel + Close the day: **usable every day from here** | 4–5 weeks |
| 3 · Whole journal | Month, Future, Someday, Routines, Month start, the date spine | 4–5 weeks |
| 4 · Tools | Capture from anywhere, Search, Focus | 3 weeks |
| 5 · Finish v1 | the Full page (Book), Settings, reminders, overlay mode, sync, backups | 4–5 weeks |
| 6 · Live with it | 3–4 weeks of real use, fixes only | 3–4 weeks |
| 7+ · Modules | Calendar, Notes, Collection, phone capture, Finance, AI assistant | one at a time |

---

## Phase 0 · Prepare (before any feature)
| # | Step | Done when |
|---|---|---|
| 0.1 | Install Rust, C++ Build Tools, check Node, WebView2, Git; run `prep/check-my-pc.ps1` | `prep/inventory.txt` shows everything green |
| 0.2 | Create the Tauri + Svelte 5 + TypeScript project in `app/`; private GitHub repo; ESLint, Prettier, svelte-check, Vitest wired | `npm run tauri dev` opens a window; `npm test` runs one dummy test |
| 0.3 | **Overlay test A:** borderless, transparent, always on top, on the right monitor | over Chill with You you see the game, can type in a box, 60 FPS |
| 0.4 | **Overlay test B:** click-through on empty areas (mouse loop + one rectangle) | clicks on empty space reach the game, the button still works, no flicker |
| 0.5 | Write the result in `decisions.md`. If B failed: try the several-small-windows fallback (one more session), then talk before anything else | Tauri is confirmed, or we have decided what replaces the approach |
| 0.6 | Create the vault folder (`D:\Dashboard`), open it in Obsidian, write one day file by hand in the agreed format | the hand-written file is the first test fixture |

**Gate:** don't start Phase 1 until 0.4 has an answer.

## Phase 1 · Foundation
| # | Step | Done when |
|---|---|---|
| 1.1 | `tokens.css`, bundled fonts, text-style classes, a throwaway swatch page | matches "DS v1 · Foundations" in Figma |
| 1.2 | `ui/` first primitives: Diamond, Button, Chip, Tag, with the four states | match the states board |
| 1.3 | Home static: Header + Today card (made-up data) | matches "Home · default", left column |
| 1.4 | Home static: Clock (time, date, plain ring), Focus diamond, Dock | all of Home is in place |
| 1.5 | `core/format`: line splitter + entry parser for a day file | round-trip test passes on 5 fixtures, one messy |
| 1.6 | Serializer, "change one entry", ID maker | "one change = one line" test passes |
| 1.7 | `platform/storage`: pick the vault on first launch, read today's file, create it if missing; day clock (04:00) | empty vault → today's file appears |
| 1.8 | Command system + Undo stack + first command `entry.done`; Today card shows the real Top 3 | tick in the app → `[x] @time` in the file; Undo works |
| 1.9 | History file written by every command | one line per change in `.dashboard/history/` |
| 1.10 | File watcher | edit in Obsidian → the card updates within a second |
| 1.11 | Module registry (`core/modules.ts`, `modules/index.ts`); Journal registered as module one with an empty page list | the app starts with the module list read from settings |
| 1.11b | The module `api` object (files limited to the module's folder, pages, commands, dates stub) + the lint rule against cross-module imports | Journal registers through `setup(api)`; importing another module fails the lint check |
| 1.12 | Home menu and shelf drawn from the registry (Journal → Day · Month · Future · Someday · Routines, pages still empty) | switching Journal off in settings.json removes it from the menu |
| 1.13 | Live clock, journal date in the header, window position remembered, tray (Show/Hide, Quit), single instance | page turns by itself at 04:00; restart → same place |

## Phase 2 · Daily journal (first usable version)
| # | Step | Done when |
|---|---|---|
| 2.1 | Panel container (680 × 770), tabs + Close, level dots, Esc; `nav` state | Menu → Journal → Day opens an empty panel; Esc closes |
| 2.2 | Row component: all marks and states, tag chip | the Day panel shows a real day file correctly |
| 2.3 | ScrollArea (fade, scrollbar, pinned footer) | a long log scrolls, the line stays put |
| 2.4 | OpenLine: type + Enter adds a task; marks with Tab | new line lands in the file with an ID |
| 2.5 | Typed shortcuts part 1: time, `#tag`, tag picker | "19.00 Kelas #me" becomes an event with a chip |
| 2.6 | Typed shortcuts part 2: day words and dates → writes to that day's file | "dentist fri 15.00" lands in Friday's file |
| 2.7 | Row hover actions: done, cancel, tag | diamonds work, each with Undo |
| 2.8 | Move (› and M): original `[>]` + copy with `moved:n`; red from 3 | history kept on both days |
| 2.9 | Edit in place (✎, double-click, E) + Archive with Undo toast | archived line is in `Archive/…`, restorable |
| 2.10 | Top 3: add (① / T), replace card when full, ranks | max 3 holds; replaced one returns to the log |
| 2.11 | Keyboard: ↑ ↓ rows, Space, Enter, ↑ on empty line edits last | a full day can be logged without the mouse |
| 2.12 | Today card + Quick view (Day, "+N more") + the + drawer on Home | Home reflects the file live |
| 2.13 | Past day: open another date, ‹ › day steps | yesterday opens and can be edited |
| 2.14 | Close the day ritual, steps 1–2 (Done today, On your mind + mood) | mood and `=` line saved |
| 2.15 | Close the day, steps 3–4 (still open → tomorrow/future/someday/drop; tomorrow's Top 3) + "Day closed" | tomorrow's file has its Top 3 |
| 2.16 | Evening states: drawer + dock reminder from 21:00, late (red) after 01:00, Close yesterday | the right colour at the right time (fake clock test) |
| 2.17 | Blank days + Catch up, Welcome back (3+ days) | nothing resets, one optional line per day |
| 2.18 | Empty and first-launch states | a brand-new vault looks like the Figma first launch |

**Milestone: use it daily.** Stop here for a week and only fix what annoys you.

## Phase 3 · Whole journal
| # | Step | Done when |
|---|---|---|
| 3.1 | Formats + tests: Month, Future, Someday, Routines files | round trip on fixtures for each |
| 3.2 | `core/dates.ts`, the date spine; Journal's `dateSource` (events and dated tasks from day files) | "what's between two dates" returns the right items |
| 3.3 | Month panel: calendar of date diamonds with dots, Coming up from the spine | click a date → that day opens |
| 3.4 | Month: add with a picked date, Top 3 of the month, Also this month | the dated plan is in that day's file |
| 3.5 | Future panel: quarter view, add with month chip, move month | items sit under the right `## month` |
| 3.6 | Someday panel: add, plan it (→ month or day) | planned idea shows in "Picked lately" |
| 3.7 | Hover/edit/archive on Month, Future, Someday (reusing Row) | same behaviour as Day |
| 3.8 | Month start ritual steps 1–3 + Later (reminder stays) | Future items land in the new month |
| 3.9 | Routines panel: add with rhythm, pause, archive | Routines.md correct |
| 3.10 | Routines due today + ticking (Today card / Day) + 14-day strip + "4 of 6 on track" | ticks land in the day file; strip is right |
| 3.11 | Timeline tab (needs `@time`) + clock ring events from the spine | the 19.00 class is on the ring and the timeline |
| 3.12 | Calendar panel (click the clock): month grid + the day's items from the spine | works with Journal as the only source |
| 3.13 | Quick view pages for Month, Future, Someday, Routines | ‹ › flips through all |

## Phase 4 · Tools
| # | Step | Done when |
|---|---|---|
| 4.1 | Global shortcut Ctrl+. + Capture panel (always to Today), toast with Undo | works while another app is focused |
| 4.2 | Capture prefixes /f /s /r through each module's `captureTargets` | "/s pottery class" lands in Someday |
| 4.3 | Search panel: scan files through each module's `searchSource`, grouped results | typing finds entries across pages |
| 4.4 | Open a result with the entry highlighted; no-results state; "show archived" | Enter lands on the exact line |
| 4.5 | Focus module: idle panel (modes, length, Top 3, task picker) | registered as a module under Tools |
| 4.6 | Focus running, paused, hidden in the clock (countdown ring) | survives sleep and restart |
| 4.7 | Focus done card + log line under the task + break; Timer and Stopwatch | "◷ 25 min focus" is in the day file |

## Phase 5 · Finish v1
| # | Step | Done when |
|---|---|---|
| 5.1 | Book spread container, ribbons, compass, "Home · Esc", level ●●● | Open full page works from the Day panel |
| 5.2 | Day Full page (log left, week + schedule + On my mind + mood right) | matches Figma |
| 5.3 | Month, Future Full pages | match Figma |
| 5.4 | Someday, Routines Full pages + corner widgets loop | match Figma |
| 5.5 | Capture bar on the Full page: goes to the open page, preview, also searches | preview shows where it lands |
| 5.6 | Close the day Full page (and late version) | one-spread ritual works |
| 5.7 | Settings panel: look, journal times, shortcuts list from the keymap, modules on/off | switching a module off hides it everywhere |
| 5.8 | Tag manager (rename, colour, add, remove → Me) | names change without touching files |
| 5.9 | Reminders: in-app card, snooze, default 15 min | fires from the spine while the app runs |
| 5.10 | Overlay mode for real: rectangles from every clickable thing, mode switch in tray and Settings, never steal focus | usable over Chill with You for a whole evening |
| 5.11 | Daily backup zip + "Not saved" and error states + log folder | pull the disk-full test: nothing lost |
| 5.12 | Tailscale + Syncthing on PC and home server, versioning on, ignore patterns; sync status chip and Settings row (Syncthing's local status) | offline chip appears when the server is off |
| 5.13 | Conflict files detected and parked; autostart switch | a fake conflict file shows "two versions" |
| 5.14 | Reduce motion, focus rings everywhere, a pass against the accessibility checklist | checklist in 10-design-system §12 is all ticked |
| 5.15 | Build the installer, install it like a normal app, tag v1.0 in Git | it starts with Windows and you're using the installed one |

## Phase 6 · Live with it
- Use v1 for 3–4 weeks. Keep a `friction.md` list: what you skipped, what felt slow, what you never opened.
- Fix only bugs and friction. No new features.
- At the end, one review: what to cut, what to polish, which module is first. This is also when you do your own final visual pass if you want one.

---

## Future modules (after v1, one at a time, each through the module contract)
Order is my suggestion; change it after Phase 6.

| # | Module | What it adds | Depends on | First small version |
|---|---|---|---|---|
| 7 | **Calendar** (the brain) | one calendar across your email accounts, shown on the clock, Timeline and Month through the date spine | date spine (Phase 3) | read-only: one calendar feed appears on the clock ring and the Calendar panel |
| 8 | **Notes** (knowledge writing) | free notes in `Notes/`, linked to days with `[[date]]`, found by Search | search source | a notes list page and a plain editor; Obsidian stays the heavy editor |
| 9 | **Phone capture** (Android) | Ctrl+.-style capture and today's page on the phone | Syncthing on the phone, conflict merge by line ID | capture only, writing to today's file |
| 10 | **Collection** | what you watch, read and play, with status and dates | date spine (release dates) | one list with status chips |
| 11 | **Finance** | spending, installments, debts; due dates on the calendar | date spine | a monthly table and "due on the 25th" on the clock |
| 12 | **AI assistant** | the companion that can read and drive the dashboard | command list, history file, local model (Ollama) | "what's on today?" and "add this to tomorrow" through commands, every action in Undo |
| 13 | **Look and play** | dark mode, wallpaper, your own visual pass, the game layer if you still want it | tokens | dark tokens only |

**Rules for adding a module**
1. Design its screens in Figma first (Quick view → Panel → Full page), using the existing design system.
2. Write its file format and a round-trip test before any screen.
3. Fill in the module form (pages, commands, date source, search source), register it, switch it on.
4. It ships when it can be switched off again with nothing else changing.

## Risks to watch
| Risk | Sign | What to do |
|---|---|---|
| Overlay doesn't work well in Tauri | 0.4 flickers or lags | fallback windows; then talk about Electron |
| The project stalls (your stated fear) | a week without a commit | cut the current phase to its smallest usable end and use the app as it is |
| Scope creep | a step grows past two sessions | split it, or park the extra |
| A file gets damaged | an entry looks wrong after a save | history file + daily zip + server versions; add the case as a test fixture |
| Hand edits in Obsidian confuse the app | plain-text lines where rows should be | the line is still safe; adjust the parser and add a fixture |
