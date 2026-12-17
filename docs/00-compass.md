# 00 · Compass: read this before adding or changing anything

_Matches app 1.14.0 (14 Dec 2026). The fixed rules and the way we work. This page decides; the other docs explain. When a rule changes, change it here, add one line to `06-history.md`, and tell Chiesa._

## 1. Where the truth is
- **What's built:** git (`git log` in `app/`) and `app/CHANGELOG.md`. When a memory, a summary or an old chat disagrees, git wins.
- **What's planned, open, parked or dropped:** only the list in `07`. **Decisions:** the decision log in `06`.
- **The docs:** the repo, `app/docs/` (13 Dec: docs, tools and the skill went into git with the code; the project folder keeps only big or private things outside git). The Claude project holds a copy of only `00-compass.md` and `07` (5 Dec); every other doc is read from the PC, by section.
- **One chat per item** (a report batch, a fix, a feature step); each chat ends by updating `07`. **A merged pull request ends the chat** (10 Dec, as "a landed delivery" until 13 Dec): the next version, even a small follow-up, starts a new chat.

## 2. How every request is handled
**Size it first** (it decides which steps apply; when unsure, ask):
| Size | What | Needs | Version |
|---|---|---|---|
| **S** | a fix or polish in an existing pattern | the rule behind it, a test, check + flows, screenshots of touched screens | patch |
| **M** | a new behaviour or feature | all of S, plus: restate as a rule and list every screen it touches; a short spec from an interview (options with picks); Figma first if anything new is visible; build in a fresh chat from the spec | minor |
| **L** | a new module or a rethink | all of M, plus: research, a review in `docs/reviews/`, a checkpoint first, a fresh reviewer against the spec at the end; the new-module checklist (`05` §8) | minor or major |

**Always:**
1. **A rule, not a screen:** restate it as a rule ("light surfaces close on a press outside") and build it everywhere it applies.
2. **Check it against** the principles (§3), the limits (§9) and the decision log (`06`). Think like a tired human with little time: fewer clicks, nothing to remember, calm until something needs you. A past decision may change when research shows a better way: say what was decided, what the research says, the better version.
3. **Research first** for M and L items that change habits, rituals or how something is used (decided 17 Dec, R15 §10); not for S fixes.
4. **Ask first** when the affected screens are surprising, the request contradicts a rule, or there are two readings. Options always come with a clear pick. **A report:** before any code, say in one line what happened as you read it ("you logged a class that had already finished, and…") and ask if it could mean two things (5 Dec: a misread report cost a whole fix).
5. **Figma first** for anything new to look at (`03` §11); small visual fixes in an existing pattern are built straight away and shown as screenshots.
6. **Done means checked:** `npm run check` and `npm run flows` pass, every touched screen looked at, the result shown as evidence (the command and its result lines, the screenshot).
7. **Few, big steps:** every step re-reads the whole chat, so the count of steps is the cost. One PC call for several PC things, one shell call for several checks, screenshots only of touched screens.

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
- **Views (1.5.0–1.5.1, `core/rules/view.ts`): Full · Compact · Hidden.** Nothing ever fades; no hover-only rows; a press outside a sheet only closes it (in overlay mode that press doesn't reach the app behind), and a press that closes something never counts as a click behind; two clicks behind step into Compact for a few seconds. The details are in `02` §1 and §10.
- DOM marks: `data-surface`, `data-module`, `data-side`, `data-neutral` (handles its own clicks), `data-frame="own"` (a `display: contents` wrapper).
- **What opens something toggles it** (1.5.5–1.5.7): a second click on a card, the clock or the pill closes what the first opened (`05` §5). Modal rituals and Open › are the exceptions.
- **A new surface:** pick its kind, add it to `openSurfaces` and `closeSurface`, mark its root, add a test.

## 5. Levels and ways in
- **Three levels for every module:** card (Home) → sheet (small, then expanded) → page (full screen). One way each: the card or Open › opens the sheet, Expand ⤢ grows it, Full page › goes up. A level never invents pages the others lack; new information goes into a view.
- **Module skins:** accent colour + one motif + the module's hero element; layout, parts, words and behaviour are shared (`03` §12).
- **One command list** (`features/shell/commands.svelte.ts`) feeds three doors: right-click (Report this… first, then what's under the mouse, then the common commands), Ctrl+K (commands and pages, then lines, then the typed text) and **?** Help. A new command appears in all three; keys must not clash (`tests/command-list.test.ts`). Global keys: Ctrl+Alt+. Capture · Ctrl+Alt+/ Report · Ctrl+Alt+H Hide · Ctrl+Alt+M main monitor and back · Ctrl+Alt+C Compact ⇄ Full.

## 6. Look and words
- **Tokens only** (`ui/tokens.css`, light and dark); a test allows no raw colours. Shared parts only (`ui/`, `kit/`): anything clickable is one of them and looks clickable. Keycap buttons.
- **Words:** labels say what a thing is, buttons what they do, one name per action everywhere. **No instruction text on screens** (Help has it); an empty state says what's there ("Nothing logged yet"), an error says what happened and how to fix it.
- **Motion:** every press answers on the next frame (press tokens, `03` §4: snap in 80 ms, settle back 160 ms, scale 0.97); hover changes colour and shadow, never position; transitions 150–250 ms, easing out; input never waits for an animation; Reduce motion turns it off. In the transparent window nothing cross-fades the whole screen.
- **Rule R-clear (Chiesa 30 Nov, replaces R-visible "every action shows its name"):** every action has a visible control that shows clearly what it does: **the icon alone when it can't be misread** (✓ done, # tag, ✎ edit, ↑ ↓, ✕), **icon + word when the icon could mean several things** (Priority, When, Move to…, Month, the kind, Indent). The tooltip names icon-only controls (name + key) and right-click lists everything by name. Still no hover-only actions and no instruction text.
- **Sizes (30 Nov):** anything clickable has a **32 px** area (small-looking things get an invisible 32 px area); controls are 32 px tall (40 px for big ones); icons 12 (beside text) · 16 (in controls) · 20 (keys); numbers optically centred in their shapes; a 4/8 px grid.
- **Readable:** contrast 4.5:1 (white on the bright sky stays, Chiesa 20 Nov), nothing under 12 px, Phosphor icons only, the Tooltip part (name + key).
- **Home:** zones from `core/rules/layout.ts`; the clock corner and the dock hold only their own things.

## 7. Architecture
- The core owns frames, surfaces, verbs, files, settings, the command list, layout, the clock and the dock. Modules fill them.
- Modules register through slots (`05` §4), talk through offers (`ctx.ask`), change data only through commands (logged, with Undo), change the screen only through verbs (`ctx.view` is read-only), and import only `core/`, `ui/`, `kit/` and their own folder.
- Data: one Markdown file per day; Month, Future, Someday, Routines, Archive in `Journal/`; line IDs `^abc123`; unknown lines are never touched; per-PC choices in device prefs. Two logs in `.dashboard/`: `history/` what changed, `usage/` what was on screen (1.12.0).

## 8. Checks
| When | Run (in `app/`) | Time |
|---|---|---|
| **Every change** | `npm run check` (types + 285 tests, no warnings) | ~1–2 min |
| **Every pull request** (CI runs it too) | `npm run flows` (116 click-through checks in the browser preview: cards, clock, pill, Compact, the journal pages, Close the day, the Calendar and outside calendars; `-- <word>` runs one file) | ~3 min |
| Layout or Rust changed | `npm run check:all` (adds `audit:layout`, ~50 Home combinations, and `cargo check`) | ~6 min |
| Anything visible | `npm run visual -- --only <scenes> [--theme dark] [--audit] [--size 1536x864]`, then look at each picture; `--audit` lists text cut off, things sticking out of their box, things on top of each other and text under 13 px anywhere (E) | ~1 min |
| Windows-only things (tray, overlay, keys, scaling) | Chiesa, `08-release-check.md` | 10 min |

`flows`, `visual` and `audit:layout` start the dev server on port 5199 themselves when none is running (10 Dec); `npm run dev:bg` leaves one running.

## 9. Limits (never, unless Chiesa changes this page)
- No new level, side or surface kind; no feature built for one screen when its rule covers others.
- No instruction text on screens; nothing new to look at without a Figma pick (§2.5).
- No module writing screen state, files outside its folder, or another module's code.
- No deleting user data without a safety copy and Undo (Delete all data zips first).
- No new version past an unticked `08` section, and no L item without a usage report (§10.6).
- No push to `main` and no merge from Claude's side (13 Dec): Claude pushes branches and opens pull requests; Chiesa merges. Never share Chiesa's email with outside services.

## 10. Shipping and versions (13 Dec: replaces deliver, land, seed and `Push and build.cmd`; the steps are in `CLAUDE.md`)
1. **Every change is a branch and a pull request** on GitHub. Nothing reaches `main` any other way: the pre-push hook (`tools/hooks/pre-push`, set up by `npm install`) refuses pushes to `main`, because GitHub Free can't protect a private branch.
2. **CI decides "it works", and a separate reviewer reads every change** (13 Dec, audit L3): before asking for the merge, a fresh subagent that never saw the work reviews the diff against `CLAUDE.md` (and the spec); its findings fill the pull request's "Independent review" section, each fixed or answered. An automatic GitHub reviewer (Claude Code's GitHub Action) was weighed and skipped for now: a one-person app where Chiesa reads every pull request. On every pull request CI runs check + flows on Linux and check, cargo test, clippy (any warning fails, since 1.11.0) and the installer build on Windows. Both green before Chiesa merges; the Windows job's installer can be tried before merging. Claude never merges.
3. **Releases come from GitHub:** after the merge Chiesa runs Actions → Release → Run workflow. It refuses mismatched version files or a version already released, builds and signs the installer and publishes it with the CHANGELOG notes, and the update files to the public `chiesa-dashboard-updates` repo; since 1.14.0 the app finds it within 6 hours (or Settings → Check now) and installs it when he presses Restart. Every release is its own tag `v<version>`.
4. **Version numbers** (Chiesa 3 Dec): every release that changes the built app gets its own number, and a released number is closed. Fix or polish: patch. A new feature or a change in how something works: minor. A big rethink or a change in how the data is stored: major. `npm run version -- <kind>` changes all five version files together and refuses until the CHANGELOG and BUILD-LOG name the new number. **No number** for changes that don't change the built app: docs, dev scripts, flow checks.
5. **Checkpoints** before a big change or a new module: the release tag is the checkpoint (git keeps everything, so no snapshot files), plus a review in `docs/reviews/`.
6. **Two gates (Chiesa 13 Dec, instead of the audit's two-week feature freeze, H4):** work keeps its pace, but nothing runs ahead of its checks.
   - **The Windows gate:** a new version isn't started until Chiesa has ticked the previous version's section of `08` on Windows (✗ items become the next fix). The backlog is cleared by one full run of `08` on **1.12.0**, the one exception: 1.12.0 (the view log, which the evidence gate needs) is built before that run, and the run clears 1.7.0–1.12.0. A fix for something that hurts his data or blocks use may go first, and is checked with the version it fixes.
   - **The evidence gate (every L item, a new module or not):** before an L item starts, Claude runs `tools/pc/usage-report.cjs` over the view log and the action log (1.12.0) and reads it with Chiesa. It shapes the work (what's used most gets the most consistent rules and the quickest way in) and **never hides or removes a built feature** (Chiesa 16 Dec: "the whole reason it exists is to help, not to be cut"). S and M work isn't gated by it.

## 11. Professional app rules (from `reviews/R4c-app-audit.md`)
1. Every window function and app command is granted in its window's capability, and only that (`tests/capabilities.test.ts`; app commands since 1.10.0: `build.rs` names them all). Rust owns where files go (`places.rs`): the page never sends a path to read, write, delete or open.
2. No browser behaviour in the installed app (reload, print, find, zoom, browser menu); a strict CSP.
3. Closing never quits: ✕ or Alt+F4 hides; Quit is in the tray and Settings.
4. The tray: left-click toggles Hidden; menu Show dashboard · ✓ Overlay mode · ✓ Hidden · ✓ On the main monitor · Capture · Settings… · Quit.
5. It fits any monitor and scaling, inside the work area (above the taskbar), and refits when they change.
6. Errors in plain words, details folded away, a log file.
7. Every action reachable by keyboard; a group is one Tab stop with arrows inside.

## 12. Keeping the docs right
**The repo is the truth** (`app/docs/`, with history). The Claude project (`personal-dashboard/`) keeps a current copy of only the compass and `07`, refreshed when they change (5 Dec: copying all ten docs each time cost a tenth of a chat). Its other docs are older copies; read them from the repo.

**Every doc's first line under the title says which app version it matches** (`_Matches app 1.14.0 (14 Dec 2026)._`). A release isn't finished until every doc matches the new version: either the doc was updated, or it was checked and nothing in it changed, and only its line moves.

**Which doc each kind of change touches:**
| The change | Update |
|---|---|
| Any new version | `app/CHANGELOG.md` (what you'd notice) · `app/docs/BUILD-LOG.md` (how, checked how, what to test) · `07` (the version, what's next) · the "Matches" line everywhere |
| Something you'd see or do differently | `02` (that screen's section; keys in §11) |
| A colour, size, motion or part | `03` |
| Folders, files, the data format, commands, the window | `04` (data format change = major version) |
| Layout zones, the module contract, shared mechanics | `05` |
| A rule or a way of working | this page |
| The why, the journal's marks or rituals | `01` |
| Something only Windows can check | `08` |
| A decision | a line in the decision log in `06` (a changed decision supersedes, never edits) |
| A release, something tried and reverted | one line in `06` |
| An idea, a plan, a leftover, something parked or dropped | a row in `07`'s list, with its status |
| A report fixed | tick it with its version, move it to `D:\Dashboard\Reports\done\<month>.md` |
| A review or a big discussion | a file in `docs/reviews/`, linked from `06` |

**`07` holds only the present:** the state and the one list. History and decisions go to `06`, never to `07` (it misled a chat on 4 Dec).

**One list (5 Dec):** everything "later", "parked", "not now" or "to decide" lives only in `07`'s list. A review or a discussion doesn't keep its own leftover list: when it ends, its open items move to `07` and the review says "open items moved to `07` on <date>". (R9's leftovers sat in the review after the work they depended on was built, and came back on 5 Dec as a question about something mostly done.)

**Check before asking (5 Dec):** before an item goes into a question, a plan or a "next" list, check it against `app/CHANGELOG.md` and the code (grep). If part of it is built, say what's built first, then exactly what's left.

**The doc check** (`node app/tools/pc/doc-check.cjs` in the project folder, in every pull request): lists every doc whose "Matches" line is behind `app/package.json`, a CHANGELOG or BUILD-LOG without the version, finished reports still in `REPORTS.md`, links to files that don't exist, a `07` list that isn't in shape (its five sections, one item in Now), and leftover "later" lines in reviews. It must say "All docs match" before a pull request is ready to merge.
