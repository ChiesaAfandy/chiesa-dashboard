# 06 · History: how we got here

_Day by day, from the restart to now. One line per decision or release; the detail is in `app/CHANGELOG.md` and `app/docs/BUILD-LOG.md`. Full original logs: `docs/archive/2026-11-18-old-docs/decisions.md` (9–17 Nov) and `app/docs/BUILD-LOG.md` (the builds). Add one line here whenever something important changes._

## Before 9 Nov · the first attempt
- A ChatGPT-era brief and an "Alpha" prototype: a unified-calendar "super app", too many widgets, bloated. Both became references only (`original-brief-chatgpt.md` in the archive).

## 9 Nov · Reset
- **Restart from a blank canvas** (Reset Canvas). The real goal is to beat the paper bullet journal and not abandon it.
- **Desktop-first** on the PC; the home server for storage and sync; not Notion; plain Markdown that Obsidian can open.
- **Visual references:** game home screens (Blue Archive, Stella Sora, Nikke, Chill with You), not the ChatGPT mockups.
- **The calendar/date is the spine;** tools are modules on it.
- **The loop:** the BuJo daily ritual felt like a gacha daily. No punishing streaks; no gamification system in v1.
- **The journal itself:**
  - Own signifiers: • task, X done, > migrated, o event, - note, = feeling.
  - Tags: FX, Wo, Tm, Fnb, Personal.
  - Evening is the main ritual.

## 10 Nov · The overlay idea
- **Placement:** the app lives on the unused right monitor (1920 × 1080) as a transparent, click-through overlay over Chill with You.
- **Experiment 01** (Electron) proved it: on top, click-through, typing, 60 FPS, blur.
- **Keep Chill with You's own pomodoro** for now.

## 11 Nov · Scope and look
- **The app is standalone and always open;** the overlay is an extra mode.
- **v1 re-scoped** to the full notebook (Daily, Month, Future, Someday, Routines, Intention, Index), built in slices.
- **History principle:** cross out, edit trail, archive; no silent delete.
- **Routines** = daily reminders + habits with a rhythm.
- **Visual direction D:** A's softness + B's paper interaction + Stella Sora / Chill with You patterns. No score / XP in v1. Calm motion.

## 12 Nov · Master plan
- **Plan:** a Master Plan (milestones M0–M9), and an HTML prototype v2.
- **Simplifications:** Top 3 + Routines in one Today card; Ctrl+K quick jump; capture with date words; Month start; Welcome back.
- **Rules at the time:** day ends 01:00 (later changed to 04:00), Close day at 21:00.
- **Tech:** Tauri (pending a test), Markdown as truth with line IDs and a side history.

## 14 Nov · Design in Figma begins (D1–D3)
- **Figma file** "Chiesa Dashboard Design"; references and moodboard migrated in; the Figma bridge set up (the official connector's limit was hit).
- **Look:**
  - Voez is the skeleton, Stella Sora the behaviour.
  - Fonts: Jost for display, Nunito for text, Kalam for handwriting.
  - Icons: Phosphor Light.
- **Colours:** sky blue chosen as the accent (over coral or teal); a lighter cyan #33B9EE.
- **Explored and parked:** PARA navigation, the ring menu, the long search bar.

## 15 Nov · Home and the three depths
- **Navigation:** a dock with Home + Search + a reminder diamond. Home opens a menu (the final form: a staggered dock with an inline shelf).
- **Layout rule:** margins 72 / 24, left-heavy, right half kept free. The background will be your own wallpaper.
- **Home layout chosen:**
  - Date + handwritten intention, then the Today card.
  - The clock bottom-left with the Focus satellite, the "next" chip under it.
- **Clock:** a 24-hour ring coloured by the sky, a horizon with sun and moon, events on the ring.
- **Three depths:** Widgets on Home → Peek → **the Book** (a full-screen journal with ribbon tabs and a compass around the clock).
- **Rituals:** purple (red when late); Close the day as a glass panel or a full Book spread.
- **Journal controls:** the open line, hover diamonds, the time chip, 5 moods, tags (default Me).
- **Home menu modules:** Journal · Collection · Calendar · Tools.

## 16 Nov · Finished design, architecture, Phases 0–3a built
- **Naming:** Quick view → Panel → Full page; Journal panels are 680 × 770.
- **Design passes:**
  - A feature-complete journal pass (screens 31–67).
  - Focus decided: the timer in the clock ring; the done card writes to the log.
  - Scrolling rules.
- **Design system v1 and the build handoff** written.
- **Data decisions:** archive instead of delete; one file per day; Syncthing over Tailscale; reminders only while the app runs.
- **Architecture (all 9 decisions = A):**
  - Modules are built in but shaped like plugins: `setup(api)`, their own folders, no cross-imports.
  - Stack: Tauri 2 + Svelte 5 + TypeScript.
  - Day files are core (`Days/`); the capture key is Ctrl+Alt+.; the Calendar module is part of v1.
- **How the build runs:** Claude builds everything.
- **Phase 0:** the Tauri overlay test passed on the PC (fix: diamond-shaped hit areas).
- **Phase 1:** file format, day clock (04:00), commands + undo + history, Home with the real Top 3, the module shell, tray.
- **Phase 2:** the Day panel, rows and keys, move / edit / archive, Top 3, Close the day, evening states, quiet days.
- **Phase 3 kick-off:** Chiesa skips the "use it a week" pause.
- **Phase 3a:** places, Month, Future, Someday, Routines, Month start, the date spine.
- **Figma organised** into pages 0–9, with a local PNG snapshot (`design/`).

## 17 Nov · v1 finished, then a day of revisions
**v1 (morning)**
- **Calendar v1** decided in Figma (113–116).
- **Phase 3b:** the app was brought back in line with Figma, plus the Timeline, the Quick view, and the Calendar (Month, Week, Agenda).
- **Full page (the Book)** moved forward and built: the spread, capture bar, compass, widgets, Close the day as a spread.
- **Paper journal style tried and reverted** the same day (kept in `archive/old-tools/paper-journal.tgz`).
- **Phase 4:** Capture (Ctrl+Alt+.), Search, Focus.
- **Phase 5a:** Settings, tag manager, reminders, overlay keyboard, backups, Not saved, error log. Sync postponed until after v1.
- **Phase 5b:** Start with Windows, first launch, Welcome back, the accessibility pass, app icon, installer 1.0.0.
- **v1.0 is built** (the installer still has to be made and installed on the PC).

**Revisions (afternoon and evening)**
- **Modules, step 1:**
  - The core becomes a container; Journal, Calendar and Focus become modules; the connections board is added.
  - Modularity is for future modules to talk correctly, not mainly for switching modules off. Approach: build what's at hand with the most features, then review and refactor later.
- **The chip beside the clock (the pill)** becomes core: modules suggest, and little reminders roll in.
- **Action log v2** (commands describe themselves) → **Calendar v2:**
  - Home: the This week card on the right.
  - Peek, plus a panel with the Month table and Activity.
  - Its own full pages, and Export as Markdown.
  - Home layout: cards can sit on either side.
- **Level control everywhere** (◆◇◇ / ◆◆◇ / ◆◆◆, the same page at every level); Calendar Week and Agenda v2.
- **Main clock rebuilt as designed:** sky ring, event blocks, sun / moon, seconds, 12 / 24 h.
- **Focus v2** (Figma 129–133): card, peek, panel, full page.
- **Two sides (lanes):** a peek or panel per side, both open together, the Esc order. Focus additions: a note after each session, time per task, the daily goal, break reminders.
- **Tidy-up:** peek tabs + ← →; the Esc badge on one side only; "Peek ›" on every card and the title opens the panel; peeks remember their page; grow / shrink between levels; Esc from a full page goes back; the linked day ⇄.
- **Restart** moved into Settings.
- **The pill rework:**
  - One place per suggestion.
  - The Calendar suggests the coming week.
  - The Agenda starts from tomorrow.
  - Reminders are put away for 30 min; "All clear" when nothing suggests anything.
- **Focus card:**
  - "Grows into its peek" was tried and reverted (screens 135–137 are in `_rejected`).
  - Round 2 drawn in Figma (A strip · B compact · C quick start); **A was built.**
  - The card docks just above the clock and its peek opens above it.
  - The left column gives way above it.
- **Home layout rules:**
  - An audit of ~50 combinations; the fixes: the left column stops at 796, panels are 772 tall, Search and Capture became centre tools, Settings became a normal left panel.
  - Zones in `core/rules/layout.ts`; `npm run audit:layout`.
- **The Rulebook** (module contract, mechanics, design system, checks, fix order). Decided: checks + verbs + rank table next; the rest as we go or parked.
- **Advice taken on board:** stop building for a while; install v1.0 and live with it (Phase 6).

## 18 Nov · Documentation rebuilt
- All docs rewritten from the code and the logs into seven current files (`docs/01–07`) plus a new README.
- The old docs were moved untouched to `docs/archive/2026-11-18-old-docs/`. The Claude project docs were replaced the same way (old ones under `archive/`).
- **Checkpoint `2026-11-18-checkpoint-v1`:** the whole project (README, docs, archive, app code without build folders, design) saved to `archive/snapshots/2026-11-18-checkpoint-v1.tgz` (then in tools/snapshots). Next: install v1.0 and live with it.

## 19 Nov · Report from anywhere
- **Ctrl+Alt+/** takes a screenshot under the mouse and saves a Bug/Idea line to `D:\Dashboard\Reports\REPORTS.md`, replacing a hand-written friction list for Phase 6. Right-click → "Report this…" does the same inside the dashboard, naming what was clicked. Reports take several pictures and videos (paste, drop, Add files…, the latest screen recording).
- **Checkpoint `2026-11-19-checkpoint-v2`** (snapshot + git commit `331fd69`, tag `checkpoint-2026-11-19`): all revisions since v1.0 committed in one go.
- **First impressions** (18 reports) triaged into `docs/reviews/TRIAGE-2026-11-19.md`. **Batch A built:** no hint line under the dock; click on empty space closes peeks (also through the overlay); overlay hides itself while you use the app behind; Report toast Open/Undo; clickable shortcut rows; Reports folder in Settings; version number; better "Right-clicked" names. The right-click menu became a quick menu (Report this, Capture, Search, Focus, Overlay, Settings, Shortcuts) and **?** opens a shortcut sheet.
- **Review after first use** (`reviews/R0-review-after-first-use.md`): compared with established practice (light dismiss, ≤2–3 levels, game-hub budget, command palette, components with states, Game Bar overlay, VS Code-style manifests, explicit screen state). Root cause: requests built per screen instead of as rules. Restructure plan R0–R6 proposed.
- **Decisions D1–D4** (19 Nov): three levels (card → sheet → page) with views and module skins; one command list with three doors (right-click, Ctrl+K, ?); Home budget decided in Figma; R1 first. Written into **`00-compass.md`**, the page every request is checked against (also `app/CLAUDE.md`).
- **R1 built:** the surface model (light / pinned / modal / page) in `core/rules/surfaces.ts` with tests; light dismiss everywhere; Esc from one order; modules can't write the view any more (A1 done).
- **20 Nov · Decision audit** (`reviews/R1-decision-audit.md`): each decision since 9 Nov checked against research. Result: keep the data and rituals; panels now close on a blank click (kept while writing); the overlay steps back into an **ambient mode** (clock and pill stay, smaller) instead of disappearing. Proposals placed in the plan: type to capture, quick close, reminders at natural breaks, bigger targets.
- **20 Nov · Mechanics audit** (`reviews/R1-decision-audit.md` §E): correct five ways to change level → one; red for lateness kept by Chiesa (red = missed and doable now, clears on action); the 3rd move asks instead of turning red; Search's hidden save → explicit; add Ctrl+Z; sheets float instead of pushing cards; reminders only at breaks.
- **20 Nov · R1.2 built:** Ctrl+Z undoes the last 20 changes one by one, and the toast names what was undone; Search saves typed text only from a row you pick; little reminders only at natural breaks; pill ranks in one table (`core/rules/ranks.ts`, test).
- **20 Nov · Compass additions:** module skins (a shared core, plus 5 things a skin may set: accent, material, motif, hero element, motion character), motion and responsiveness rules (from research on the Persona menus and on response times), and **Figma rules** (page structure, status chips, decision boards: Today first, at most 3 options with numbered change callouts, my pick, your decision box).
- **20 Nov · R2 decisions:** buttons **C · Keycap** (title tags keep the offset shadow); module skins **A · Light touch** (accent + motif only, shared card material). Dark mode: not designed now; R2 builds semantic tokens so it can be added later as a theme.
- **20 Nov · R2 built:** tokens in three layers; **Keycap** controls in `ui/controls.css`; Focus skin (violet); level words decided (**Open › · Expand ⤢ · Full page › · ‹ Smaller**; Peek and Panel are gone from the screen); every Close button, the level control, the Open › buttons and the Settings controls switched to Keycap; `tests/design.test.ts` checks the words and that no raw colours are added.
- **20 Nov · R3 decided in Figma** (boards on page 4, built from real screenshots):
  - **Home B:** the date card goes; the Today head shows a big thin "20" with "Friday, November" and the greeting; the intention is the first line of Today.
  - **System strip:** Hide · Overlay · Settings on the bottom-right edge.
  - **Dock B:** Chiesa's staggered diamond design plus Keycap, bolder icons and modules only (Tools = Capture + Focus). The Home key gets a centred sky ring at rest that pulls into the key when the menu opens.
  - **Sheets A:** they float over their own column, so nothing moves.
- **20 Nov · R4a built:** the Today card carries the date and greeting, the intention in handwriting; the staggered Keycap dock with its line and Home ring, measured against the Figma board at 1:1; the system strip; Search on the dock; one red key for "late".
- **20 Nov · R4b built:** small sheets float from their card (the Focus sheet rises from its card by the clock); no card steps aside any more, and a left sheet stops above the Focus card. Title tags are labels (the card or Open › opens the sheet, Expand ⤢ grows it, Full page › goes up: one way each). One Tabs part (the segmented switch) in every sheet, panel, page and widget; one TitleTag part.

- **20 Nov · R4c:** Figma reorganised (Cover · Foundations · Components · Screens decided · Decide · Flows · References · Archive, status chips); a 13-point review and a full app audit (shell, visibility, interaction, visual, accessibility). Chiesa: white on sky stays; Hide is a toggle; Phosphor icons. **Built in one swoop:** window permissions with a test, no browser behaviour, CSP, close hides, a proper tray, Ctrl+Alt+H, fit to any monitor, a log file; Shown / Stepped back / Hidden; Phosphor everywhere; nothing under 12 px; tooltips; Keycap parts; one-row sheets that fit their content; one evening signal; one time format; a friendly error card. Rules in compass §11.
- **20 Nov · R4d:** one list row (`ui/ListRow`) for every list; the interaction-flow review (`reviews/R4d-flow-review.md`); a time after a day word makes an event; ticking shows a toast and a stale Undo can't undo the wrong change; S1 (a week-card day opens the small sheet) and S2 (Search Enter opens the small sheet, Shift+Enter the full page).
- **20 Nov · R4e:** checkpoint `checkpoint-2026-11-20` and snapshot v3; `npm run visual` takes 24 screens with a contact sheet; docs 02 and 03 updated to the app after R4; the Windows release check (`08-release-check.md`).
- **20 Nov · Dark mode:** every component colour became a token (a test allows none); a Figma board with the real app in three night looks (A navy, B charcoal, C navy glass with warm paper). Chiesa picked **C**; Settings → Theme: **Day and night** (default, light 06.00 / dark 18.00) · Follow Windows · Light · Dark, fading over a second.
- **21 Nov · Fixes:** the Book's compass lost its frame and hint lines; in overlay mode every control takes its own click (the Book's ribbons fell through).
- **21 Nov · R5 and R6:** one command list feeds the right-click menu, the Ctrl+K palette (commands and pages, then lines) and the **?** Help sheet; the Capture box works like the add line (marks, time chip) and typing on Home starts a capture. Every permanent instruction line is gone (a test keeps them out); their explanations are on Help; Settings holds only settings.
- **21 Nov · Run-through before the checkpoint:** every time follows the 12/24 h setting; undo names the change ("Undone: Day closed"); contrast fixed where axe found it (deeper sky text, ritual label, weekend names; Sunday no longer red); diamond keys show a focus ring; the palette reads right to screen readers.
- **21 Nov · Release 1.1.0:** version 1.1.0 with a changelog (`app/CHANGELOG.md`); tags `v1.1.0` and `checkpoint-2026-11-21`; snapshot `2026-11-21-release-1.1.0.tgz`. The installer is built on Windows.

- **22 Nov · Bug round 1 (1.1.1):** in overlay mode Settings and the other own-frame sheets step back and hide too; the Focus card became a pinned surface; + opens Today's log with the add line at its foot; Done and Top 3 on hover and a right-click menu for lines; Delete all data (a safety zip first, settings reset).
- **23 Nov · Sync research:** Syncthing's Android app is gone and its fork changed hands; leaning to **Git built into the dashboard** (line merges, full history) with phone capture as a page on the home server. To decide after the trial run.
- **26 Nov · Main monitor and back** (Ctrl+Alt+M, the Monitor key, the tray); **1.1.1 tagged**. Pocket Journal, a claude.ai phone page whose lines Claude imports. The figma bridge zipped for a friend (`archive/old-tools/figma-bridge-patched.zip`).
- **26 Nov · First evening of real use** (filling in September): 12 reports → **1.1.2**: no grey flash in the overlay, a full page never steps back, the window above the taskbar, a compact add line with time and tag pickers, change a line's kind, clear done, wrapping lines, ‹ › on every Book page and the week row, old days don't get today's clock time.
- **26 Nov · Compacted for speed:** the compass cut to the rules and the way we work (session start, check tiers, delivery); `npm run check` / `check:all`; the build log split (`app/docs/build-log/`); finished reports moved to `feedback/done/`.
- **26 Nov evening · 1.1.2 finished:** Line rows (pick a line for its buttons, drag / Alt+↑↓ to reorder, notes under a line), priority without a limit (Top 3 = the first three, marked in place `- [ ] *`), intentions as a Settings list (an Intentions page was built and taken out the same hour: "one input that only shows on Home"), reports in the app, Settings with a rail and cards. Built without Figma at Chiesa's call.

- **26–27 Nov · 1.1.3–1.1.5 (filling in October by hand):** the dashboard grows to any monitor's shape; Future walks a quarter at a time; one When picker; moving counts from the line's own day (Bring back, Change date); done vs cancelled look different (done readable, only cancelled struck with ✕); events can be ticked.

## 27 Nov – 4 Dec · The Journal walkthrough, then the interaction round
- **27–28 Nov · R7 and 1.2.0 "See it, do it"** (`reviews/R7-close-day-reports.md`, from 14 Close the day reports): rule **R-visible** (anything you can do has a button where it applies); Close the day rebuilt as a Book spread with "When you close"; a time keeps a task a task; When and Kind on every line; ranked priorities; the day turns at midnight once closed. 1.1.6 hotfix the same evening.
- **28 Nov · The Timeline (1.2.1–1.2.4):** split at now (option C), its own full page with Anytime today, the clock in the Book's compass opens it, the ribbons start from the spine.
- **28–29 Nov · R9, walking through the rest of the Journal with the method** (`reviews/R9-month-future-someday-routines.md`, discussion before decisions, Figma page 4 mocks): **1.2.5** the Month as a record ("To the month"); **1.2.6** Future by quarter, the month's Focus and Targets, Start the month as a book; **1.2.7** Someday (Plan it, Let go, "Still wanted?"); **1.2.8** Routines as daily reminders and habits; **1.2.9** the pages work together.
- **30 Nov · 1.3.0 Close the week** (Sunday 18:00 → Wednesday; toward / away from the month's focus; option A for the week ahead). **1.3.1:** rule **R-clear** replaces R-visible (icon alone when it can't be misread, icon + word otherwise; option D line panel) and 32 px targets. **1.4.0:** repeating tasks; a synergy check across the Journal; moods on the Month page.
- **30 Nov · Sync parked** (Batch D): the Pocket Journal covers the phone until phone capture is wanted.
- **2 Dec · 1.4.1–1.4.2** (reports 30 Nov – 1 Dec): repeats show only once written; reminders are dots on the clock; hover names a clock mark; Done inside Close the day; one **Journal** box on the Day page and in Close the day, **How it felt** holds the mood and the = line.
- **2 Dec · 1.5.0–1.5.1 Full · Compact · Hidden** (Figma page 4 "Hide · Quiet · Overlay", rounds 1–3): the fade is gone; a press outside a sheet only closes it; no hover-only rows; Quiet renamed Compact, which became a reading room; two clicks behind step into Compact; Ctrl+Alt+C.
- **3 Dec · 1.5.2** videos behind keep playing (the overlay is a tool window to browsers). **1.5.3–1.5.4** click effects (research: Emil Kowalski's animation standards, Material state layers; tokens `--ease-press`, `--press-scale`) and Home cards that answer. **Version rule** (compass §10.7): every delivery gets its own number. **1.5.5–1.5.6** quick clicks never close the Focus card; cards, the clock and the pill toggle what they open.
- **4 Dec · 1.5.7** the clock toggles the Focus card during a session; in Compact it always brings Full back. Chiesa tested 1.5.2–1.5.7 on Windows. **Closed:** the "fighting the interactions" report (the last open one), Chiesa's reorganisation of the Journal module. **Dropped:** see-through Compact, Lock in Compact. **Later:** Finance.
- **4 Dec · Checkpoint and docs reorganisation:** tags `v1.5.7` and `checkpoint-2026-12-04`, snapshot `archive/snapshots/2026-12-04-checkpoint-1.5.7.tgz`; every doc brought to 1.5.7 with a "Matches app" line, the doc check and the which-doc table (compass §12); finished reports moved to `feedback/done/`; the R10 checkpoint review (`reviews/R10-checkpoint.md`).
- **9 Dec · 1.9.1 "3 planned"** (Chiesa 20.32): the crowded block counts with the dashboard's own word and shows its span where it fits ("3 planned · 1.30–3.30 PM"), only whole title lines.
- **9 Dec · 1.9.0 the Calendar, one system** (Chiesa 17.02: "lets execute the 1.9.0 plan now"; spec `specs/2026-12-09-calendar-readability.md`): type by job (16 · 14 · 13 px), overview + the picked day, a crowded hour as one block, the picked day's column wide, Month cells without times and as tall as the month's weeks, the expanded Month's day in full, the Week list one thing per line, the small sheet to the dock, the full page's day the whole height (no second This week), a Journal chip. Tried and changed: the now line under the blocks (over a crowded block it read as a strike-through); the This week card's "11 planned" → "11".
- **9 Dec · 1.8.1 the Calendar, readable** (Chiesa 15.58 and 16.11: research, then the quick fixes and every cut-off or overlap found): the ✓ gets its own room (report 14.35), the faint ink passes 4.5:1, date numbers ≥ 12 px, half-hour blocks on one line, nothing runs off the hour grid, one bottom row in Month cells, Activity times on one line, lists fade at the bottom (`--scroll-fade`), whole titles; `visual --audit` checks all of it. The bigger layout changes (crowded hour, Month cells, Week list, a Journal chip) go to Figma.
- **9 Dec · 1.8.0 the reference point, finished off** (Chiesa 10.30: "lets do your suggestion too", items 7–10 of the 1.7.0 look-back): a journal line and the same outside event show once (`core/rules/copies.ts`); Ctrl+K finds outside events; a crowded hour-grid block opens the day's list; **Remind me** for outside events (off by default).
- **10 Dec · Workflow tightened (tools only, no version; Chiesa 12.14 "optimize all of the workflows"):** `Push and build.cmd` now starts `tools/pc/push-and-build.cjs`, which lands every package waiting in `_to_delete\deliveries\` (listed in `landed.txt` once landed), pushes, runs `npm install` only when `app\` needs it (`tools/pc/npm-state.cjs`, the PC's own truth; it replaces the false "new libraries" warning) and builds; `flows`, `visual` and `audit:layout` start the dev server themselves (`app/tools/dev-server.cjs`, `npm run dev:bg`); the visual audit's E (text under 13 px) covers the whole app; specs from `docs/specs/_template.md` list their words on screen (doc check enforces it for specs from 10 Dec) and are now part of deliveries; the doc check warns about read-only docs; a landed delivery ends the chat.
- **9 Dec · 1.7.1 things stay where your mouse is:** reports 09.44–09.50 (Calendar heads anchored right, the ✓ on the corner, `kit/Select` for every dropdown) and the six gaps from the 1.7.0 look-back (deliver warns on new libraries, check:all + dark, commands + Help, one Tab stop per group, split by the journal's day start). Tried and changed: a fixed title width (cross-month week titles didn't fit) → anchored right.
- **13 Dec · 1.11.0 safe saves and a year of backups** (cleanup step 9, audit M1 + C1b): a save never writes over a change made in Obsidian since the read, saves are flushed before they count, backups kept 7 days · 4 weeks · 12 months, clippy blocking in CI.
- **13 Dec · 1.12.0 the view log** (cleanup step 10, audit H4; `specs/2026-12-13-view-log.md`): no feature freeze, two gates instead (compass §10.6); `.dashboard/usage/` records shown/hidden, Full/Compact and what was opened; `tools/pc/usage-report.cjs` reads it with the action log. Built in the same chat as its spec (Chiesa's call, 23.24).
- **14 Dec · `08` run in full on 1.12.0** (Claude on the PC with computer use, Chiesa the rest): one ✗ (Back up now), fixed in **1.12.1**; the Windows gate is clear. Next: restore from a backup in the app.
- **14 Dec · 1.13.0 restore from a backup** (spec `specs/2026-12-14-restore.md`; Chiesa's picks: one day or everything, in Settings, `.dashboard/` kept; built in the same chat as its spec, his call): file by file with roll-back, not a folder swap (Windows won't rename a folder Obsidian watches).
- **14 Dec · 1.13.1** Restore polished after Claude tried 1.13.0 on the PC with computer use (all three restore paths worked; nine small things fixed). Next on Chiesa's road: small fixes, auto-update, robot tests on Windows, then the usage report (~27 Dec) and the big items.
- **14 Dec · 1.13.2 small fixes** (step 1 of Chiesa's road): the clock's clash groups share one hover (the last open report), Undo names via `Result.undoName`, audit L2 done and new warnings fail `npm run check`.
- **14 Dec · 1.14.0 auto-update** (spec `specs/2026-12-14-auto-update.md`; Chiesa's picks: a public updates-only repo, ask first, a backup before, at start + every 6 hours). 1.13.2 wasn't installed on its own (Chiesa's call): its check goes with 1.14.0's.
- **17 Dec · Windows check of 1.14.0** (Chiesa): Settings → Updates says up to date (`08` 49) and the clock's overlapping marks are one easy target (1.13.2's fix); the gate for 1.12.1–1.14.0 is clear. `08` 50–51 (an update arriving and installing) wait for the first release after 1.14.0, G2. His note on the wording ("2 planned" says nothing) became the hover-list spec.
- **17 Dec · 1.15.0 G2 roles** (spec `specs/2026-12-17-roles.md`; Chiesa's picks: one system, labels now and the hide switch with G4, "Used for…" drawn with the Focus rebuild, one pull request): `core/roles.ts` holds the one list, `CONTRACT = 1` and the role board; the offers board and the four separate slots are gone; the clock, the pill, Home, the reminder card, Settings, Open a day, Search's open, the Focus engine's note and the Calendar's day links ask for roles. Nothing visible changed (pictures identical to 1.14.0). Two new guards: no offers board, and a module never quotes another module's id.
- **18 Dec · 1.17.0 G3 actions** (spec `specs/2026-12-18-actions.md`, decision 0020, every pick Chiesa's): modules add their actions through `api.actions.add`; Focus's toggle, the Calendar's three and Close the day moved into their modules; a line's and an outside event's right-click items come from the one list (item kinds declared in the core, `pointAt`), identical to 1.16.0's; Ctrl+K lists the selected line's actions under "The selected line"; Help has one group per module; a key test over every module set up; the temporary `outside-calendars` role removed, the contract 2.
- **18 Dec · 1.17.1–1.17.2** a second Ctrl+K closes Search, a second Ctrl+Alt+. closes the Capture box (Chiesa's reports); `08` 57–62 ✓ on 18 Dec, the Windows gate clear.
- **19 Dec · 1.18.0 G6 boot split** (spec `specs/2026-12-19-boot-split.md`; Chiesa's picks: split by job as in the picture, three front doors now, a short plan and the build in the same chat): `boot.svelte.ts` is start-up only (733 → 173 lines); its jobs are services in `state/` (modules, journal, commands) and shell pieces (`features/shell/` navigate, settingsActions, listeners, context); modules reach the core only through `core/format`, `core/commands`, `core/rules` and the files directly in `core/` (B1.3 true); boot's module names became role asks. Nothing visible changed (pictures identical but for the clock's seconds).
- **19 Dec · G9 part 1, the Figma file tidied** (no version; spec `specs/2026-12-19-figma-tidy.md`, decision 0022): pages renamed one per module, every group named by status and moved to its module's page or the Archive, the Archive pulled back inside the canvas edge (it ran to about +133,000) and folded into two blocks by date, a Start here page; nothing deleted or restyled. The bridge needed a restart so the copy with scripts on held Figma; the connector ran out (20 calls a month on the free plan).
- **19 Dec · 1.19.0 G7 dates and logs** (spec `specs/2026-12-19-dates-and-logs.md`; Chiesa's picks: the log keeps a line's ID and Activity looks the words up, old logs stay, a test file with an end time, one dates front door with everything moved): `core/dates` (today, the week's start, `writeDate`, the spine); the Capture box and This week use the journal day; one event log `.dashboard/events` (every open and action, how and where, own · test · dev) replaces the view and action logs for new events; Activity reads words from the journal; the usage report counts own sessions per page and tab. `08` 63–66 ✓ on 19 Dec.
- **18 Dec · 1.17.3 module state reset** (R13 G7, foundation C1.4): each module resets its own file-level state first in setup (`reset.ts` in the Journal and the Calendar, `resetFocus` in Focus's state file); the outside calendars are read from disk again; `modules.test` sets each module up off then on. Nothing visible changed.
- **18 Dec · 1.16.0 the hover list** (spec `specs/2026-12-17-hover-list.md`, Figma pick 17 Dec: C's sky head, the body by theme): a count on Home shows what it is (foundation D16): the clock's clash at once beside the clock, This week's days after the tooltip's delay or at once on keyboard focus; one shared part (`ui/HoverList` through `ui/Tooltips`), rows from the pure `ui/hoverList.ts`. The other counts stay a Later row in `07`.
- **17 Dec · Figma bridge 0.0.29** (tools, no version): upstream v0.0.29 (Figma variants, prototype reactions, a safer image download) with our three patches re-applied; its README gets the path after the 13 Dec move into `app\`, which had stopped Claude starting the bridge.
- **17 Dec · G1 the guards** (tests only, no version): `tests/guards.test.ts` holds three lists that only shrink: imports that go up a layer (17, all shared parts reading services), names of modules written outside `modules/` (62 in 25 files) and core insides modules reach instead of a front door (17); `tools/flows/everyday.cjs` (13 checks) covers the everyday loop: adding, ticking and undoing a line, a routine, the month's focus and a target, Close the day with a mood. Docs the same day: decisions 0016–0018 (Focus first, Finance after the organizing, links between modules, `reviews/R16-links-between-modules.md`) and a recheck of the docs setup.
- **17 Dec · Foundation step 3: the rules rewritten and the docs reorganised** (3a `foundation.md`, pull request #18; 3b the docs reorganised around it: compass, `05` retired, `03`, `04`, `01`, decisions as files, the doc check, pull request #19; 3c Claude's side: `.claude/rules/` per folder, `CLAUDE.md`, the skill, code comments pointing to the foundation, pull request #20).
- **17 Dec · Foundation step 4: the rewrite finished.** Part G's work order (G1–G10) and the two R13 gaps it didn't cover (G7 module state reset, G8 reading the screen's inner state) became rows in `07`, G1 the guards in Now; R13 G1 (the Journal's data in the core) closed by the 16 Dec decision that the core owns the data; the Next and Later rows they absorbed (white on sky, sheet heights, the Focus engine, style debt, `boot` split, the Journal type scale) folded in.
- **16 Dec · Foundation step 2: the interview** (`reviews/R14-foundation-interview.md`, docs only): rounds 1–3 in one chat (modules, levels, roles, actions, the usage log, the core plan, the docs and the design bridge); 9 decisions in `06`.
- **16 Dec · Foundation step 1: the modularity map** (`reviews/R13-modularity-map.md`, docs only): the usage report over 3 days of the view log (Chiesa: keep everything); every module at every level, 10 kinds of head, 11 gaps (G1 the Journal's lines live in the core, G3 only the Journal uses the core frame, G5 ~44 lines outside the modules name one…) and the five questions for step 2.
- **13 Dec · Independent audit and the workflow cleanup** (the doc "Chiesa Dashboard: independent audit" on claude.ai; 16 findings, a 12-step plan): `pre-cleanup` tag; **1.9.2** (a moved journal folder asks where it went, Change… journal folder, backups in `Backups`); data reorganised into `D:\Dashboard` (App, Journal, Backups, Reports), every file checksum-verified; backups synced to Google Drive and a restore tested (87/87 files); docs, reviews, specs, the PC scripts and the skill moved into the repo; line endings fixed (`.gitattributes`); CI on Linux and Windows for every pull request; the Release workflow publishes the installer (1.9.2 the first); deliver, land, seed and `Push and build.cmd` retired for branches and pull requests, with a pre-push hook guarding `main` and `npm run version` for the five version files.
- **9 Dec · 1.7.0 outside calendars** (`reviews/R12-calendar-decisions.md`, all 25 picks taken by Chiesa at 01.55, built overnight in one run): any iCal link (Outlook, Google, holidays), read-only, fetched in Rust, the link in Credential Manager, the last copy offline; outlined in their own colour on the Calendar's pages, This week, the clock ring and the pill; Show on Home (always · work hours · never), a chip per calendar; right-click → Write in today's log; "12 done" on the Month; Focus time and meetings in Close the week. Tried and changed the same night: "+n Work" chips on the Month (a daily meeting put one on every weekday) → a letter beside the date.
- **9 Dec · 1.6.1 things at the same time, one way to open a day** (R12 D16–D19, D23): side by side in the hour grid, a bracket in lists, an inner band on the clock ring, "+1" on the pill; `ctx.openDay` everywhere (A4).
- **9 Dec · Checkpoint before the Calendar iteration:** tags `v1.6.0` and `checkpoint-2026-12-09`, snapshot `archive/old-tools/snapshots/2026-12-09-checkpoint-1.6.0.tgz` (1.5.7's moved to `archive/snapshots/`); the plan in [`reviews/R11-calendar-reference.md`](reviews/R11-calendar-reference.md).

- **5 Dec · Streamlining the way of working** (`reviews/R10-checkpoint.md` §6–7): research on working with Claude (Anthropic's best practices, cost guide, long-running-agent harness), decision records, Now/Next/Later and Diátaxis. Built in the same chat: the click-through checks in the repo (`npm run flows`, 70 checks), `deliver` / `land` / `seed` scripts, `07` as the one list, this decision log, the compass slimmed to rules, the "dashboard" skill. R0–R9 swept for leftovers (one found: the morning look).
- **5 Dec · 1.5.8** (report 10.12): an open task whose time has passed stays on the Timeline (Rest of today, Still to come) instead of showing nowhere.
- **5 Dec · 1.6.0 the Timeline as a schedule** (`docs/specs/2026-12-05-timeline-schedule.md`; the report was misread in 1.5.8): a line with a When sits at its time, ticked or not; a range going on shows start · now · ends. No Figma board (Chiesa's call).

## Decision log
_One line per decision that still shapes the work, newest first. A decision is never edited: a new line **supersedes** it. **Since 16 Dec each decision also has a file in `docs/decisions/`** (the question, the options, the pick, why): 0001 the foundation first · 0002 usage informs · 0003 the core owns the data · 0004 roles · 0005 the core draws every frame · 0006 four levels as zoom · 0007 one-level tools · 0008 uniform = works the same · 0009 docs practices · 0010 Home in Settings · 0011 Figma first from a kit · 0012 rules settled · 0013 the docs reorganised · 0014 right-click: the item's own actions · 0015 after the foundation · 0016 Focus first through the recipe · 0017 Finance after the organizing · 0018 links between modules · 0019 the order reworked · 0020 modules bring their actions · 0021 the next-chat brief · 0022 the Figma file, one page per module. Older reasoning: the reviews and the days above._
| Date | Decision | Supersedes |
|---|---|---|
| 19 Dec | **The Figma file: one page per module** (Start here · Foundations · Kit · Home and tools · Journal · Calendar · References · Archive), groups named `Status · what · (date)`, replaced work to the Archive with the reason, everything within 60,000 px of the centre; Claude works through the bridge with scripts on (decision 0022, `specs/2026-12-19-figma-tidy.md`) | 0011's Kit · Decided · Open · Archive plan; E7 "through the Figma connector" |
| 18 Dec | **Every chat ends with a written brief for the next one** (`docs/next-chat.md`, its shape in the skill §5): state since the last commit, files by section, where it starts and its traps, the steps, done-when with evidence, what's out of scope and why; plus a draft for the chat after (decision 0021) | the one-line "Next from 07: …" sentence |
| 18 Dec | **Modules bring their own actions (G3):** an `actions` slot, item kinds in the core, a line's and an outside event's right-click items from the one list, Help grouped by module, a key test over every module; the temporary `outside-calendars` role removed and the contract raised to 2 (decision 0020, `specs/2026-12-18-actions.md`) | nothing |
| 17 Dec | **The order reworked by dependencies:** G2 → the hover list → G3 → module state reset → G6 → G7 → G9 → G4 → G8 → Focus rebuilt (G5 + G10) → G11 → M4 → Finance part 1 → part 2 (decision 0019) | the orders in 0015–0018; the hover list first in Next |
| 17 Dec | **Links between modules:** mentions (`[[name]]`) and relations (`project:[[website]]`), a links index rebuilt from the files, renames as one command, change announcements; roles "what links here", "capture into", "pick an item to link" reserved in G2; **G11 · Links** after G6 with the file watcher, before Finance (decision 0018, `reviews/R16-links-between-modules.md`) | M2 in Later (the 14 Dec audit row) |
| 17 Dec | **Finance waits until the organizing is done:** after the Focus rebuild come G6–G9 and M4, then Finance part 1 and part 2 (decision 0017) | 0016's place for Finance (right after the Focus rebuild) |
| 17 Dec | **Focus is the first module through the recipe, Finance second:** after G4 (and the inner-state row), Focus is rebuilt through the recipe (G5 and G10 together, one L item, so Chiesa can compare old and new), then Finance part 1 and part 2, then G6–G9 (decision 0016) | 0015's order: Finance first through the recipe, Finance part 1 before G4 |
| 17 Dec | **After the foundation: G1 guards → G2 roles → G3 actions → module state reset → Finance part 1 (spec and Figma) → G4 one frame → Finance part 2 (the build, sample data only) → the rest**; G1's checks cover the everyday loop first; the usage report reads the whole history; the log marks test sessions; the review stays on every pull request (decision 0015) | Part G's order (the 17 Dec step 4 day line); 4 Dec Finance in Later; foundation C5 step 2's kit until G9 |
| 17 Dec | **Right-click: Report this… stays first, then the item's own actions, then the quick menu's commands** (on empty space Report this… and the quick menu); Ctrl+K finds any action by name (decision 0014, foundation B4.4) | R-clear "right-click lists everything" (`02`, 1.3.1) |
| 17 Dec | **Correction to the "rules settled" row below:** its text says "3:1 only for large text, replacing the 'white on sky' exception"; that was corrected the same morning: white on sky **stays** as a named exception, Blue Archive style (bold, never small, a thin deep-sky edge, 2.25:1 on purpose), as its Supersedes cell, 0012 and foundation D4 say | the wording of the 17 Dec "rules settled" row |
| 17 Dec | **The docs reorganised around the foundation** (step 3b): the compass keeps how we work, `05` retired to the archive, `03` and `04` point to the foundation for rules, decisions as files in `docs/decisions/`, no "Matches app" lines, the doc check skips paths outside git where they can't be checked; housekeeping: the 13 Dec "independent review on every pull request" row also supersedes the 5 Dec "fresh reviewer only at checkpoints and for L work" | 4 Dec "every doc says which app version it matches"; 5 Dec "a fresh reviewer only at checkpoints and for L work" |
| 17 Dec | **Rules settled before the foundation** (`reviews/R15-rules-inventory.md` §10–11): the 8 rules lost on 4 Dec come back (a dialog takes focus, with the full pattern for modal surfaces; only the app's own tooltip; 3:1 only for large text, replacing the "white on sky" exception; type sizes only from the scale; Home stays calm, reworded for Home in Settings; style never beats readability; research first for M and L items about behaviour; ✕ minimises in window mode, merged with "closing never quits"); the smallest text is **13 px** (new work now; today's ~187 uses of 11–12 px move as each screen's frame is unified, a test whose list only shrinks); empty states say what's there; Focus stays paper with a violet accent (the 20 Nov light touch; the pick's "night glass" misread `03` §12); Figma decides what's new and the code is the truth once built | "nothing under 12 px" (compass §6, `CLAUDE.md`, `04` §9, `05` §7, `03` §3 `.label-s`); `03` §7 "a dashed card with one instruction" and the `design.test` comment; `03` §12's table (Focus "night glass"); `01` principle 9 "the app follows Figma"; the 20 Nov "white on sky stays" exception (17 Dec, 10.18: it stays as a named exception, Blue Archive style: bold, never small, a thin deep-sky edge; 2.25:1 on purpose) |
| 16 Dec | **The foundation first:** rewrite the rules as a foundation (what a module is, the four levels, what the frame owns, how modules talk) before the next new module; it takes in the docs cleanup; M4 waits behind it | the rules as they grew from each request |
| 16 Dec | **Design: Figma first, code once, from a kit:** the code's tokens and parts are the truth and Figma mirrors them in a kit page (the frame at each level, the top bar, the parts, a blank module template); anything new is decided in Figma (up to three options, a pick, the words approved) and built once; small fixes skip Figma (screenshots); the Figma file is organised as Kit · Decided · Open · Archive, with one naming rule, by renaming and reusing today's pages; **no Figma page is ever deleted**, extra pages get a job (Chiesa 21.59); the design/Figma bridge is a section of the foundation; phone: the rules now, screens later (`reviews/R14-foundation-interview.md` §6) | `03` §10's eight-page Figma map and §11 where it differs |
| 16 Dec | **Home is arranged in Settings:** each card's column and order come from rules by default and can be changed or hidden in Settings; Home itself gets no arranging controls (R14 §6) | `05` §2 level 0 (a card "in its side's column … in module order") and §4's `api.home.widget` `side` chosen by the module |
| 16 Dec | **Docs: decisions as files, rules with tests, steps in the skill, rules per code area** (MADR files in a decisions folder under `docs/`, made in step 3, with `06` as the index; every foundation rule numbered with a test or "checked by eye"; procedures only in the skill, `CLAUDE.md` short facts; path-scoped Claude rules); the docs list the work in order, so a big module later needs few core changes (R14 §5–6) | compass §12's "a decision = a line in `06`" (it becomes the index) |
| 16 Dec | **Uniform means it works the same, not that it looks the same:** the foundation's rules are about behaviour (where the controls are, how a level opens, closes and zooms, what a press does); a module's look may differ through its skin. Core work starts with the guards (R14 §6) | — |
| 16 Dec | **Tools are one-level tools, with a way up:** centre, light, one level; a tool that keeps growing graduates to a module; something that fits neither changes the rule on purpose (a decision, the foundation, a test), never around it (R13 G9; foundation round 1) | — |
| 16 Dec | **Four levels by purpose, behaving as zoom:** card = glance and act, small sheet = understand, expanded sheet (half page) = work, full page = everything; the same pages in the same order at every level, so moving between levels zooms, never navigates; a card may show only on demand; another device (a phone) changes the sizes, not the purposes; Focus's levels to be audited (R13 G4; NN/g: past two levels people get lost unless the levels are the same thing at a different size) | compass §5 "Three levels for every module" with a Home card for each |
| 16 Dec | **The core draws every frame:** one frame per level for every module (the top bar: tabs, level control, Close); the module fills the body and brings its skin (R13 G3, G4); confirms `05` §0.1 | `05` §8 step 4's own-frame panel (`frame: 'own'`) and §2's Journal-panel exception |
| 16 Dec | **Modules fill roles, not names:** the core and other modules ask for a role (the calendar view, today's tasks, a timer), never a module by name, so a replacement module fills the same role; the contract a module is written for has a version (R13 G5; G6, module actions in the command list, is still open) | `05` §4 "Open a day" (names the Journal and the Calendar) and the verbs that take a module id, once the foundation gives them roles |
| 16 Dec | **The core owns the data; modules are views and behaviours:** a line, the day files, Month, Future, Someday, Routines and the commands that change them (with Undo) are core contracts, so a module can be swapped (a gamified journal, a calendar that edits events) without stranding the data; a module's own data stays in its own folder when it's switched off; modules ship inside the app and are switched on and off in Settings, no outside plugins (R13 G1; plugin architecture, Obsidian's plain Markdown as the contract) | `05` §4 "a module = everything you use, including its engine", for the data |
| 16 Dec | **Usage informs, never cuts:** every built feature stays, used often or not; the usage report shapes which rules matter most and what should be quickest to reach, never what to hide (`reviews/R13-modularity-map.md` §0) | 13 Dec: the evidence gate's keep/hide call |
| 13 Dec | **Gates, not a freeze:** the next version waits until the last one's `08` section is ticked on Windows; a new module waits for a usage report and a keep/hide call; a view log (`.dashboard/usage/`, spec `specs/2026-12-13-view-log.md`) supplies it (compass §10.6) | the audit's two-week feature freeze (H4), never adopted |
| 10 Dec | **Deliveries land without Claude on the PC:** `Push and build.cmd` lands what's waiting; **words on screen are approved in the spec**, before the build; **a landed delivery ends the chat** | 5 Dec: Claude lands every delivery itself |
| 5 Dec | **The Timeline is a schedule:** a line with a When sits at its time, ticked or not; a range going on shows start above now, "ends" below | 5 Dec: past open tasks at the top of Still to come |
| 5 Dec | **Cheaper chats:** few big steps; the Claude project copies only the compass and `07`; a report is restated in one line (and asked about if it has two readings) before any code | the project holds a copy of every doc |
| 5 Dec | **One list of ideas** in `07` (Now · Next · Later · Not now · Dropped); reviews keep no leftover lists; check an item against the CHANGELOG and code before asking about it | leftover lists in reviews |
| 5 Dec | **Work sizes S / M / L**; M and L start with a short spec from an interview, built in a fresh chat and checked against it (D5) | every request through all 7 intake steps |
| 5 Dec | **One chat per item**, each ending by updating `07`; no going back to an old chat after a long break; a lighter model or effort is fine for S (D7) | long chats with compaction |
| 5 Dec | **"Must always" steps are scripts that refuse** (`deliver`, `land`, `doc-check`, `flows`); no hooks for now (D4) | the 9-step manual delivery |
| 5 Dec | **The compass holds rules; the "dashboard" skill holds procedures**; `02`–`05` are reference, read by section (D3) | compass §1, §10 as step lists |
| 5 Dec | **A fresh reviewer** only at checkpoints and for L work (D6) | — |
| 9 Dec | A control pressed again and again never moves (heads anchor ‹ Today › and tabs to the right); every dropdown is the app's own list (report 09.45–09.50) | Calendar heads with nav after the title (Figma 120) |
| 9 Dec | Outside calendars come in as iCal links, read in Rust, the link in Credential Manager; outlined, never filled; Show on Home per calendar with work hours; never in the Journal unless written by hand (R12 D3–D15) | — |
| 9 Dec | The Calendar is an overview + the picked day; type by job (read 16 · scan 14 · label 13 px, nothing under 13); on the full page the picked day replaces the This week widget (`specs/2026-12-09-calendar-readability.md`) | one widget per page (for the Calendar); Month cells with times; equal day columns |
| 9 Dec | Faint text (`--ink-placeholder`) passes 4.5:1 like all other text; quiet means lighter, never unreadable | the 20 Nov placeholder values |
| 13 Dec | **The repo is the truth for docs too:** docs, reviews, specs, tools and the skill live in git with the code; big or private things (Figma exports, references, snapshots, reports with screenshots) stay outside git | "the PC folder is the truth" (4 Dec) |
| 13 Dec | **Data in one folder**, `D:\Dashboard` (App, Journal, Backups, Reports); backups synced off the PC with Google Drive (sync of the journal itself stays parked) | separate folders on D:, backups on the same disk |
| 13 Dec | **Backup rotation:** 7 daily, 4 weekly, 12 monthly zips (to build, step 9) | the newest 14 |
| 13 Dec | **Safe saves** (audit M1, 1.11.0): a write carries the version it read and Rust refuses a file changed since; actions redo their change on the fresh file; a "Not saved" retry over an Obsidian edit stops and offers Copy my version · Drop my version (Chiesa's pick 21.20). Backup rotation built as decided above. Clippy warnings fail CI | last writer wins; clippy report-only |
| 13 Dec | **Ship through pull requests:** a branch per change, CI green on Linux and Windows, Chiesa merges, releases from GitHub; a pre-push hook refuses pushes to `main` (GitHub Free can't protect a private branch); Claude pushes branches, never `main`, never merges | deliver/land packages, `Push and build.cmd`, "Claude never pushes" (3–10 Dec) |
| 13 Dec | **An independent review on every pull request:** a fresh subagent that never saw the work reviews the diff; its findings fill the pull request's "Independent review" section, each fixed or answered. The automatic GitHub reviewer was skipped (Chiesa: not a mega project; it can be added later) | the session that wrote the code checks it (audit L3) |
| 13 Dec | **Rust owns the places** (audit H3 + M5, 1.10.0): each window is granted only the app commands its page calls; the journal, Backups and Reports folders live in `places.json`, changed only through the folder picker run in Rust; the page sends paths inside the journal folder only | any window could call every command with any path; the page kept the folders |
| 13 Dec | **Home base:** claude.ai (this project) for planning and most work; Claude Code in VS Code on the PC for Windows-only work; both start from `app/CLAUDE.md` and the repo, since no tool carries a chat's context across | one chat surface for everything |
| 9 Dec | Outside events may remind you, only when you turn it on (Settings → Calendar → Remind me) and only while their calendar shows on Home | R12 D11: no reminders for outside events |
| 9 Dec | Things at the same time: side by side, a bracket, an inner ring band, "+1"; no cycling (R12 D16–D19) | — |
| 9 Dec | Building straight from a decision sheet with picks, without one-by-one interviews, when Chiesa asks for it (R12) | one question at a time (Journal walkthrough) |
| 9 Dec | The Calendar is iterated, not rebuilt: a read-only reference that reads the journal, outside calendars and the activity log, and writes to none (R11) | Calendar feeds as one Google calendar (5 Dec) |
| 5 Dec | Calendar feeds stays next; which calendar and how is replanned at its start | R10 §5 pick: Google via private iCal |
| 5 Dec | Changes that don't change the built app (docs, dev scripts, flow checks) take no version number | 4 Dec: "docs only" |
| 4 Dec | Every doc says which app version it matches; the doc check must pass before a delivery is reported; the PC folder is the truth | "update the doc in the same session" |
| 3 Dec | **Version rule:** one number per delivery; patch = fix or polish, minor = new feature or changed behaviour, major = rethink or data-format change | version bumped by release |
| 3 Dec | What opens something toggles it (cards, clock, pill); rituals and Open › are the exceptions | — |
| 2 Dec | **Full · Compact · Hidden**; a press outside a sheet only closes it; no hover-only rows | the fade / Stepped back (20 Nov) |
| 30 Nov | **Rule R-clear:** icon alone when it can't be misread, icon + word otherwise; 32 px targets | R-visible (28 Nov) |
| 30 Nov | Sync parked; the Pocket Journal covers the phone | Batch D next |
| 29 Nov | No Collections in the Journal (by subject, not time: Notes later); Someday = plans with no time yet | R9 pick: Collections |
| 29 Nov | Month as a record you choose lines for; Future by quarter; a month has a Focus and Targets | Month as calendar + Coming up |
| 28 Nov | Rule R-visible: anything you can do has a named control where it applies | — |
| 20 Nov | Dark mode C (navy glass, warm paper), Day and night by default | — |
| 19 Nov | Surfaces have four kinds (light, pinned, modal, page); modules change the screen only through verbs | per-screen closing rules |
| 16 Nov | Modules built in, shaped like plugins; plain Markdown files are the truth; archive, never delete | — |

## The restructure plan R0–R6 (19–21 Nov, finished)
_The table that ran in the compass while it was being built; moved here on 26 Nov._
| Step | What | Status |
|---|---|---|
| R0 | Decisions D1 (levels and views), D2 (one command list, three doors), D3 (Home in Figma), D4 (R1 first) | **done 19 Nov** |
| R1 | Surface model: four kinds, light dismiss everywhere, Esc from one order, verbs only (A1), tests | **done 19 Nov** |
| R1.1 | Research audit of every decision (`reviews/R1-decision-audit.md`); all sheets light with protection while writing; ambient mode instead of hiding | **done 20 Nov** (try it on Windows) |
| R1.2 | Behaviour corrections from the audit: Ctrl+Z named undo (E5), Search saves only what you pick (E4), reminders at natural breaks (E7), one pill rank table (E14) | **done 20 Nov** (try it on Windows) |
| R2 | Role tokens; Keycap controls (`ui/controls.css`); Focus skin; new words (Open › · Expand ⤢ · Full page › · ‹ Smaller); every Close, level control, Open › and Settings control on Keycap; words and colour checks | **done 20 Nov** (try it on Windows). Tabs, rows and title tags move in R4 |
| R3 | Home, dock, menu and sheet redesign in Figma | **decided 20 Nov** (Figma page 4): Home **B** (no date card; the Today head shows the date style **4 · Big and clean** and the intention as its first line) + the **system strip** (Hide · Overlay · Settings, bottom-right); dock **B** (your staggered design + Keycap, bolder icons, modules only, the Home ring at rest that pulls in on open); sheets **A** (float over their column, nothing moves) |
| R4a | Home, dock, system strip: Today card carries the date and greeting (big thin number), intention in handwriting; staggered Keycap dock with line and Home ring; strip Hide · Overlay · Settings bottom-right; Search on the dock, Settings in the strip | **done 20 Nov** (try it on Windows) |
| R4b | Sheets float over their column; one way to change level (E1); the Focus card's fixed spot (E6); tabs and title tags onto shared parts | **done 20 Nov** (try it on Windows). List rows: to the review below |
| R4c | Before dark mode: Figma tidied, review (`reviews/R4c-review.md`), full app audit (`reviews/R4c-app-audit.md`, rules §11), built in one swoop | **done 20 Nov** (try it on Windows). Left for later: the shared Row part and Top 3 by keyboard (next), one capture input (R5), hint lines (R6) |
| R4d | The shared list row (`ui/ListRow`), Top 3 by keyboard; the interaction-flow review (`reviews/R4d-flow-review.md`) | **done 20 Nov** (try it on Windows). S1 and S2 built |
| R4e | Before dark mode: checkpoint `checkpoint-2026-11-20` (+ snapshot v3), `npm run visual` (screenshot pass in the repo), docs 02 and 03 brought up to R4, the Windows release check (`08-release-check.md`) | **done 20 Nov**; Chiesa runs the release check |
| DM | Dark mode: 1 · raw colours onto role tokens (baseline to zero) · 2 · Figma dark board, pick · 3 · dark theme + "Evening" auto | **done 20 Nov**: Chiesa picked **C** (navy glass, warm paper; A was the runner-up) and **Day and night** as the default (light 06.00, dark 18.00). Try it on Windows |
| R5 | One command list (`core/commandList.ts`, `features/shell/commands.svelte.ts`); the quick menu, Ctrl+K (palette: commands and pages, then lines, then typed text) and Help read it; one capture input (the add line's marks and time chip); type to capture on Home | **done 21 Nov** (try it on Windows) |
| R6 | Words pass: every instruction line removed (a test keeps them out); the **?** sheet is **Help** (keys from the list, how lines work, reports, version); Settings holds only settings | **done 21 Nov** (try it on Windows) |
| **1.1.0** | Release: version 1.1.0, `app/CHANGELOG.md`, tags `v1.1.0` and `checkpoint-2026-11-21`, snapshot `archive/snapshots/2026-11-21-release-1.1.0.tgz` | **tagged 21 Nov**; Chiesa builds the installer on Windows and runs `08-release-check.md` |
| — | Parked: Focus engine into its module (A2/A3), one "open a day" offer (A4), new slate, moving the data folder | later |

## Tried and reverted (kept, not lost)
| What | When | Where it's kept | Why |
|---|---|---|---|
| Paper journal style (no times, ticked events, Month as one line per date) | 17 Nov | `archive/old-tools/paper-journal.tgz` | use the current journal thoroughly first |
| Focus card that grows into its peek; Sessions / Stopwatch switch; Breaks setting | 17 Nov | git (reverted commit), `design/screens/_rejected/135–137` | looked wrong; back to Figma |
| Pill opening Timeline + Agenda together | 17 Nov | git history | the two peeks repeated the same events |
| Date and intention hiding when the Focus peek is open | 17 Nov | git history | replaced: the Today card steps aside instead |
| Restart bar popping up after a module switch | 17 Nov | git history | replaced by a permanent Restart row in Settings |
| Calendar v1 check-in board, Focus first draft | 17 Nov | Figma page 4 | replaced by v2 designs |
| PARA navigation, ring menu, bloom / V-wings menus, long search bar, wide dock | 14–15 Nov | Figma "9 · Archive", parking lot | simpler navigation chosen |
