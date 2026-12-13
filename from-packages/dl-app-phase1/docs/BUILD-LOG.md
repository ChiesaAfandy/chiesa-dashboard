# Build log
Newest first. Each entry: what was built, how it was checked, what Chiesa needs to test on Windows.

## Phase 1 · Foundation (16 Nov 2026) — delivered, waiting for the hand test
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
