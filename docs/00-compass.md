# 00 · Compass: read this before adding or changing anything

_The fixed rules and the way we work, as of 26 Nov 2026. This page decides; the other docs explain. When a rule changes, change it here, add one line to `06-history.md`, and tell Chiesa. Compacted on 26 Nov: the module-skin table and the Figma rules moved to `03` §11–12, the finished restructure plan (R0–R6) to `06`._

## 1. Starting a session (fast)
1. Read this page, `07-status-and-next.md` and the open reports (`feedback/REPORTS.md`, only `- [ ]` lines). That's all the context a session needs; the rest is looked up when a task touches it.
2. **One topic per chat.** A new chat for each batch or feature keeps every step quick (long chats get slow).
3. **Small batches:** 3–5 reports or one feature at a time. Chiesa uses it, then the next.

## 2. How every request is handled
1. **Restate it as a rule,** not a change to one screen ("close the peek on a click outside" → "light surfaces close on a press outside"), and list every screen it touches.
2. **Check it against the principles (§3), the limits (§9) and the decision audit (`reviews/R1-decision-audit.md`).** Think like a tired human with little time: fewer clicks, nothing to remember, calm until something needs you. Research first when it touches how people behave. **A past decision may change when research shows a better way** (Chiesa, 20 Nov): say what was decided, what the research says, the better version.
3. **Ask first** when the affected screens are surprising, the request contradicts a rule here, or there are two reasonable readings. Options always come with a clear pick.
4. **Figma first** for anything new to look at (a page, a layout, a new part): real screens, options, a pick (`03` §11). Small visual fixes in an existing pattern (a colour, a key in an existing row, a wrap) are built straight away and shown as screenshots.
5. **Build it everywhere the rule applies,** with a test.
6. **Check (§8) and look:** screenshot every touched screen and look at each one for overlaps, cut-off text, wrapping and clutter.
7. **Deliver (§10), update the docs** (`02` behaviour, `06` history, `app/CHANGELOG.md`, `app/docs/BUILD-LOG.md`), tick the reports, and say where we are (`07`) with a 📍 line.

## 3. Product principles (from `01-product.md`; they win)
1. **The lazy-day test:** worth opening on a lazy day, or it makes that day easier.
2. **Capture first:** getting something in takes seconds, from anywhere.
3. **Nothing silently disappears:** archive, never delete; everything has Undo.
4. **The data is yours:** plain Markdown that Obsidian opens.
5. **Calm by default, fun on purpose:** motion answers an action; colour only when something needs you.
6. **No punishing streaks.** 7. **Evening is the ritual.** 8. **Left-heavy** on the right monitor. 9. **Design before building.** 10. **Small working steps.**

## 4. Surfaces: what can be open, and how it closes
Everything that opens is one of four kinds, and **the kind alone decides how it behaves**. Code: `src/core/rules/surfaces.ts` (tested); state: `src/state/ui.svelte.ts`.

| Kind | What | Closes on | Never closes on |
|---|---|---|---|
| **Light** | small and expanded sheets, Settings, centre tools (Search, Capture, Help), the add line, the menu, the right-click menu | a press outside (the press still does its job), Esc on top, ✕, a click on the app behind | a press inside or on its own card; **while you're writing in it** |
| **Pinned** | the Focus card | ✕, Esc on top | a press outside |
| **Modal** | rituals, Welcome | finishing, Cancel, Esc | anything else |
| **Page** | the full page (the Book) | Esc or ‹ (brings back what was open) | — |

- The two sides are peers: a press in one side keeps the other open; a press on a card closes only its side.
- **Views (2 Dec, 1.5.1, `core/rules/view.ts`):** **Full** · **Compact** (was Quiet until 1.5.1; in: the Compact key, which closes whatever is open in one press, right-click, Ctrl+K, or the main monitor when at rest (Settings); out: only a click on the small clock or the Full key; remembered; a small clock + Focus key + pill, Home alone, the More key; Home keeps its menu and in Compact pages and sheets open as full pages, closing them comes back to Compact; Focus keeps its sheet and panel) · **Hidden** (a toggle: Hide, tray, Ctrl+Alt+H; only a Show key, bottom right; Show comes back to the view you were in). Nothing ever fades. **No hover-only rows:** Full shows every key; Compact's More key opens its row on a click. **A press outside a sheet only closes it** (overlay: that press doesn't reach the app behind), and a press that closes something never counts as a click behind. Tools, Settings and rituals open over Compact. The Focus card (pinned) also closes on a click on the app behind or empty space. **Two clicks behind** (a double-click is one; counting starts once nothing is open) step into Compact until a few seconds after the last (Settings; chosen Compact stays).
- DOM marks: `data-surface`, `data-module`, `data-side`, `data-neutral` (handles its own clicks), `data-frame="own"` (a `display: contents` wrapper).
- **A new surface:** pick its kind, add it to `openSurfaces` and `closeSurface`, mark its root, add a test.

## 5. Levels and ways in
- **Three levels for every module:** card (Home) → sheet (small, then expanded) → page (full screen). One way each: the card or Open › opens the sheet, Expand ⤢ grows it, Full page › goes up. A level never invents pages the others lack; new information goes into a view.
- **Module skins:** accent colour + one motif + the module's hero element; layout, parts, words and behaviour are shared (`03` §12).
- **One command list** (`features/shell/commands.svelte.ts`) feeds three doors: right-click (Report this… first, then what's under the mouse, then the common commands), Ctrl+K (commands and pages, then lines, then the typed text) and **?** Help. A new command appears in all three; keys must not clash (`tests/command-list.test.ts`). Global keys: Ctrl+Alt+. Capture · Ctrl+Alt+/ Report · Ctrl+Alt+H Hide · Ctrl+Alt+M main monitor and back · Ctrl+Alt+C Compact ⇄ Full.

## 6. Look and words
- **Tokens only** (`ui/tokens.css`, light and dark); a test allows no raw colours. Shared parts only (`ui/`, `kit/`): anything clickable is one of them and looks clickable. Keycap buttons.
- **Words:** labels say what a thing is, buttons what they do, one name per action everywhere. **No instruction text on screens** (Help has it); an empty state says what's there ("Nothing logged yet"), an error says what happened and how to fix it.
- **Motion:** every press answers on the next frame; transitions 150–250 ms, easing out; input never waits for an animation; Reduce motion turns it off. In the transparent window nothing cross-fades the whole screen.
- **Rule R-clear (Chiesa 30 Nov, replaces R-visible "every action shows its name"):** every action has a visible control that shows clearly what it does: **the icon alone when it can't be misread** (✓ done, # tag, ✎ edit, ↑ ↓, ✕), **icon + word when the icon could mean several things** (Priority, When, Move to…, Month, the kind, Indent). The tooltip names icon-only controls (name + key) and right-click lists everything by name. Still no hover-only actions and no instruction text.
- **Sizes (30 Nov):** anything clickable has a **32 px** area (small-looking things get an invisible 32 px area); controls are 32 px tall (40 px for big ones); icons 12 (beside text) · 16 (in controls) · 20 (keys); numbers optically centred in their shapes; a 4/8 px grid.
- **Readable:** contrast 4.5:1 (white on the bright sky stays, Chiesa 20 Nov), nothing under 12 px, Phosphor icons only, the Tooltip part (name + key).
- **Home:** zones from `core/rules/layout.ts`; the clock corner and the dock hold only their own things.

## 7. Architecture
- The core owns frames, surfaces, verbs, files, settings, the command list, layout, the clock and the dock. Modules fill them.
- Modules register through slots (`05` §4), talk through offers (`ctx.ask`), change data only through commands (logged, with Undo), change the screen only through verbs (`ctx.view` is read-only), and import only `core/`, `ui/`, `kit/` and their own folder.
- Data: one Markdown file per day; Month, Future, Someday, Routines, Archive in `Journal/`; line IDs `^abc123`; unknown lines are never touched; per-PC choices in device prefs.

## 8. Checks
| When | Run (in `app/`) | Time |
|---|---|---|
| **Every change** | `npm run check` (types + 139 tests) | ~30 s |
| Layout or Rust changed | `npm run check:all` (adds `audit:layout`, ~50 Home combinations, and `cargo check`) | ~6 min |
| Anything visible | `npm run visual -- --only <scenes> [--theme dark]`, then look at each picture | ~1 min |
| Windows-only things (tray, overlay, keys, scaling) | Chiesa, `08-release-check.md` | 10 min |

The dev server for `audit:layout` and `visual` runs on port 5199.

## 9. Limits (never, unless Chiesa changes this page)
- No new level, side or surface kind; no feature built for one screen when its rule covers others.
- No instruction text on screens; nothing new to look at without a Figma pick (§2.4).
- No module writing screen state, files outside its folder, or another module's code.
- No deleting user data without a safety copy and Undo (Delete all data zips first).
- No git push from Claude's side; Chiesa pushes. Never share Chiesa's email with outside services.

## 10. Delivery (how code reaches the PC)
1. Claude works in a cloud copy of `app/`, runs the checks and commits there.
2. The changed files go into one `.tgz`, sent to `_to_delete/deliveries/` on the PC.
3. On the PC they are unpacked to a temp folder and **copied** over `app/` (unpacking in place fails on existing files).
4. The checksum of `src/` and `tests/` (`find src tests -type f | sort | xargs md5sum | md5sum`) must match on both sides; then the same commit is made on the PC.
5. Git on the PC leaves lock files when it can't delete them: Claude asks once per session for delete permission on the project folder and removes `.git/*.lock` and `tmp_obj_*`.
6. Chiesa runs `git push`, `npm run tauri build`, and installs.
7. **Version numbers** (Chiesa 3 Dec, option A): every delivery to the PC gets its own number, and a number that reached the PC is closed (later work takes the next one). Fix or polish of something that exists: patch (1.5.1 → 1.5.2). A new feature or a change in how something works: minor (→ 1.6.0). A big rethink or a change in how the data is stored: major (→ 2.0.0). Bump `package.json`, `package-lock.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` and `Cargo.lock` together; the CHANGELOG heading matches.

## 11. Professional app rules (from `reviews/R4c-app-audit.md`)
1. Every window function is granted in its window's capability, and only that (`tests/capabilities.test.ts`).
2. No browser behaviour in the installed app (reload, print, find, zoom, browser menu); a strict CSP.
3. Closing never quits: ✕ or Alt+F4 hides; Quit is in the tray and Settings.
4. The tray: left-click toggles Hidden; menu Show dashboard · ✓ Overlay mode · ✓ Hidden · ✓ On the main monitor · Capture · Settings… · Quit.
5. It fits any monitor and scaling, inside the work area (above the taskbar), and refits when they change.
6. Errors in plain words, details folded away, a log file.
7. Every action reachable by keyboard; a group is one Tab stop with arrows inside.
