# Build log
Newest first. Each entry: what was built, how it was checked, what Chiesa needs to test on Windows.

## Phase 2 · Daily journal (16 Nov 2026) — delivered, waiting for the hand test

**Built**
- **Day panel** (`modules/journal/DayPanel.svelte`): Today / Past day / Planned tag, level dots, heading + meta + intention, ‹ Today › to walk days, Top 3 and Log in a scroll area with the open line pinned under it, empty states.
- **Rows** (`journal/DayRow.svelte`): hover or keyboard focus shows the diamonds ① › ✕ # ✎. Move picker (tomorrow, this week, Future, Someday, or a typed day), tag picker, "Top 3 is full" card, edit in place with Archive.
- **Keys on a row:** ↑ ↓ move between rows · Space done · E or Enter edit · T Top 3 · M move · # tag · double-click edits. ↑ on the empty open line edits the last line. Esc closes only the topmost thing (a picker, then the edit, then the panel).
- **Open line:** day words and dates ("fri", "tmr", "besok", "21 nov", "next week") show a chip "→ Fri 20 Nov" and send the line to that day; × on the chip keeps the words as text. A time in front of a task makes it an event.
- **Commands (each with Undo):** add, done, cancel, tag, edit (a day word in an edit moves the line), archive (to `Journal/Archive/YYYY-MM.md`), move (moving back reopens the original, no third copy), Top 3 add / replace / remove, set mood, close the day, catch up.
- **Undo is safe:** it refuses ("It was changed again since, so nothing was undone.") if the file was changed after, for example in Obsidian.
- **Close the day** (4 steps, purple; red when late): what got done (you can still tick) → mood + "On your mind" → still open: Tomorrow / Future / Someday / Drop → tomorrow's Top 3 (up to 3, in order, from tomorrow's page or new) + tomorrow's intention. Nothing is written until the last button; one Undo takes it all back.
- **Evening states:** the drawer under the Today card and the dock diamond left of Home. From 21:00 purple "Close", after 01:00 red "Late" (Home turns red too), lilac "Closed" after closing. Yesterday used but not closed → red "Late" for yesterday. Days with nothing written → purple "Quiet" / "Welcome back" (3+ days), one optional line each, or Skip all.
- Home: Today card rows and "Open panel ›" open the Day panel; Quick view "+N more · Open panel ›". The Next up chip now knows 01.30 comes after 23.30.

**Choices made while building** (also in decisions.md)
- A focus line (◷) stays on the day it happened when its task moves.
- "next week" = the Monday after.
- Future items don't get a `from:` link; the `[<]` original on the day already points to the month.
- The Full page button shows but is greyed until Phase 5; "Open panel ›" is the way up for now.

**Checked here:** 50 automatic tests pass (all commands and their undo, move and move back, Future/Someday, archive, Top 3 full/replace, close the day end to end, catch-up, evening phases, quiet days, day words). Type check clean. In a real browser at 1920 × 1080 with a fake clock: Day panel, hover diamonds, move picker, edit, open line chip, planned day, 21:30 drawer, all four Close-the-day steps, the closed state and 01:30 late state.
**Not checked:** the Rust side (no Rust changes this phase, so Phase 1's build should still compile as is).
**Not yet in:** the Full page (Phase 5), Month/Future/Someday/Routines pages (Phase 3), Backspace on a chip (× does it for now).

**Your hand test** (`npm run tauri dev`)
1. Home → Journal → Day, or "Open panel ›" on the Today card. Your real day shows with Top 3 and Log.
2. Type `Dentist fri 15.00` in the open line: chip "→ Fri …" and "○ 15.00". Enter: the toast says where it went; `Days\2026\…-20.md` has it as an event. Undo removes it.
3. Type `Plan fri dinner`, press × on the chip, Enter: it stays today, words kept.
4. Hover a task: the diamonds show. › → Tomorrow. Today shows "› … → Wed …", tomorrow's file has it with `moved:1`. On tomorrow (› in the header) move it back to today: the original opens again, no copy left.
5. Move one task three times over days: "moved 3×" turns red.
6. Double-click a line (or E): change the text and add `#wo`, Enter. Then edit again → Archive: gone, toast "Archived … · Undo"; check `Journal\Archive\2026-11.md`, then Undo.
7. With three in Top 3, press ① (or T) on another task: the "Top 3 is full" card. Replace one: it goes back to the log.
8. Keyboard only: click a row once, then ↑ ↓, Space, E, Esc, M, #. Click the open line and press ↑: the last line opens for editing.
9. Edit today's file in Obsidian, then press Undo on an earlier toast: it refuses and says why.
10. ‹ to yesterday: the tag says "Past day"; add a line there.
11. After 21:00 (or, to test now, set `"clock": { "closeFrom": "14:00" }` in `.dashboard\settings.json` and restart): purple drawer + "Close" diamond. Do all four steps. Check today's file (`mood:`, `= …` line, `closed:`) and tomorrow's file (Top 3, intention). Undo once: both files are back.
12. Red state: leave one day used but not closed (or use Undo after closing). Next day: red "Late" diamond, red Home, drawer "… is still open"; Start closes yesterday. (After 01:00 the same red shows for today.) Put `closeFrom` back afterwards.
13. Quiet days: rename yesterday's file away (or test on a copy of the vault), restart: "Quiet" diamond → one line or Skip all.
14. Report anything that looks off against Figma, plus any error text.

**Next:** use it daily for a week (milestone), then Phase 3 (Month, Future, Someday, Routines, the date spine, the Calendar panel).

## Phase 1 · Foundation (16 Nov 2026) — DONE, hand test passed
**Built**
- **File format** (`src/core/format/`): line-by-line reader and writer for day files. Every line is kept as written; only a changed line is rewritten. Line IDs, repair of copied IDs.
- **Day clock** (`src/core/rules/time.ts`): a day runs 04:00 → 04:00.
- **Commands + Undo + history** (`src/core/commands/`, `src/state/ui.svelte.ts`): `entry.done`, `entry.add`. Each change is one line in `.dashboard/history/<month>.<device>.jsonl`.
- **Files** (`src-tauri/src/files.rs`, `src/platform/`): safe writes (temp file, then swapped in), vault folder picked on first launch.
- **Home** (`src/features/home/`): header, Today card with the real Top 3, add line (+), Quick view of the rest of the log, clock with the sky ring, next-event chip, dock.
- **Modules** (`src/core/modules.ts`, `src/modules/`): Journal and Calendar registered through `setup(api)`; the Home menu, shelf and Panel tabs are drawn from that list. Pages are empty shells until Phases 2–3.
- **Shell**: tray (Show/Hide, Overlay on/off, Quit), only one copy of the app can run, files changed outside the app are picked up within 2 seconds.

**Checked here:** 26 automatic tests pass (round trip on messy hand-edited files, one change = one line, every command and its undo, the day clock, modules can't reach outside their folder or import each other). Type check clean. Home, the add line, the menu and a Panel were run and looked at in a real browser at 1920 × 1080.
**Not checked:** the Rust side (files, tray, single instance, folder picker) could not be compiled here. A first-compile error is possible; paste it and it gets fixed.
**Not yet in:** window position is not remembered (the window always goes to the side monitor); Search and Focus diamonds are placeholders; the sun/horizon in the clock.

**Your hand test**
1. In `app`: `npm install`, then `npm run tauri dev` (the first compile takes a few minutes again: new Rust parts).
2. First launch asks for the journal folder. Choose `D:\Dashboard` (create it first; copying `vault-template` into it is optional).
3. Home appears on the right monitor. Check `D:\Dashboard\Days\2026\` has today's file and `.dashboard\settings.json` exists.
4. Press **+** on the Today card, type `Try the new app #wo`, Enter. Tab changes the mark; add a note and a mood too. The lines show under "the rest of the log" and in the file.
5. In Obsidian (or Notepad), add three tasks under `## Top 3` in today's file and save. They appear on the Today card within 2 seconds. Look at the file again a moment later: each line got a small `^id`.
6. Click a task's diamond: it turns grey, the file shows `[x]` and `@time`. Click again to untick.
7. Add a line, then press **Undo** on the toast: the line is gone from the file.
8. **Home** → the menu shows Journal and Calendar → Journal → Day: an empty Panel with five tabs opens. Esc closes it.
9. Close the app, set `"calendar": false` in `.dashboard\settings.json`, start again: Calendar is gone from the menu. Set it back.
10. Tray icon: Show/Hide, Overlay on/off (over Chill with You: empty space and diamond corners click through), Quit. Starting the app twice shows the running one.
11. Report anything that looks off against the Figma Home, and any error text.

**Next:** Phase 2 (Day panel: rows, hover actions, move, edit, archive, Top 3, keyboard, Close the day).

## Phase 0 · Prepare (16 Nov 2026) — DONE, overlay test passed
**Result (Chiesa, 16 Nov):** compiled, sits on the right monitor, see-through, clicks pass through empty space, button and text box work. One fix: a diamond's empty corners were clickable; diamonds are now marked `data-hit="diamond"` and only the diamond shape counts. Tauri is confirmed.

**Built**
- Project: Tauri 2 + Svelte 5 + TypeScript + Vite (no SvelteKit), Vitest, bundled fonts.
- `src/ui/tokens.css`: every design token as a CSS variable, text-style classes.
- Overlay test screen (`src/App.svelte`) and the click-through loop (`src-tauri/src/overlay.rs`, `src/platform/overlay.ts`).
- The window is borderless, transparent, always on top and fills the side monitor (`src-tauri/src/lib.rs`).

**Checked here:** type check and UI build pass; the test screen was looked at in a browser.
**Not checked:** the Rust side could not be compiled in the build environment (it needs Windows). First compile on your PC may show an error; send it and it gets fixed.

**Your test (5 minutes)**
1. `npm install`, then `npm run tauri dev`.
2. Start Chill with You in borderless window mode on the right monitor.
3. Follow the five points on the card.
4. Report: did it compile · does the window sit on the right monitor · is the background see-through with Overlay on · do clicks on empty space reach the game · do the button and the text box work · any flicker or slowdown.

**Next:** Phase 1 (Home, file format, first command, module shell).
