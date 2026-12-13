# 06 · History: how we got here

_Day by day, from the restart to now. Full original logs: `archive/2026-11-18-old-docs/decisions.md` (9–17 Nov) and `app/docs/BUILD-LOG.md` (the builds). Add one line here whenever something important changes._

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
- **Paper journal style tried and reverted** the same day (kept in `tools/paper-journal.tgz`).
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
- The old docs were moved untouched to `archive/2026-11-18-old-docs/`. The Claude project docs were replaced the same way (old ones under `archive/`).
- **Checkpoint `2026-11-18-checkpoint-v1`:** the whole project (README, docs, archive, app code without build folders, design) saved to `tools/snapshots/2026-11-18-checkpoint-v1.tgz`. Next: install v1.0 and live with it.

## 19 Nov · Report from anywhere
- **Ctrl+Alt+/** takes a screenshot under the mouse and saves a Bug/Idea line to `feedback/REPORTS.md`, replacing a hand-written friction list for Phase 6. Right-click → "Report this…" does the same inside the dashboard, naming what was clicked. Reports take several pictures and videos (paste, drop, Add files…, the latest screen recording).
- **Checkpoint `2026-11-19-checkpoint-v2`** (snapshot + git commit `331fd69`, tag `checkpoint-2026-11-19`): all revisions since v1.0 committed in one go.
- **First impressions** (18 reports) triaged into `feedback/TRIAGE-2026-11-19.md`. **Batch A built:** no hint line under the dock; click on empty space closes peeks (also through the overlay); overlay hides itself while you use the app behind; Report toast Open/Undo; clickable shortcut rows; Reports folder in Settings; version number; better "Right-clicked" names. The right-click menu became a quick menu (Report this, Capture, Search, Focus, Overlay, Settings, Shortcuts) and **?** opens a shortcut sheet.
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

## Tried and reverted (kept, not lost)
| What | When | Where it's kept | Why |
|---|---|---|---|
| Paper journal style (no times, ticked events, Month as one line per date) | 17 Nov | `tools/paper-journal.tgz` | use the current journal thoroughly first |
| Focus card that grows into its peek; Sessions / Stopwatch switch; Breaks setting | 17 Nov | git (reverted commit), `design/screens/_rejected/135–137` | looked wrong; back to Figma |
| Pill opening Timeline + Agenda together | 17 Nov | git history | the two peeks repeated the same events |
| Date and intention hiding when the Focus peek is open | 17 Nov | git history | replaced: the Today card steps aside instead |
| Restart bar popping up after a module switch | 17 Nov | git history | replaced by a permanent Restart row in Settings |
| Calendar v1 check-in board, Focus first draft | 17 Nov | Figma page 4 | replaced by v2 designs |
| PARA navigation, ring menu, bloom / V-wings menus, long search bar, wide dock | 14–15 Nov | Figma "9 · Archive", parking lot | simpler navigation chosen |
