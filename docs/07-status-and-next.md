# 07 · Status and plan

_Only the present. Every idea, plan and leftover lives in the list below and nowhere else (compass §12); built items and decisions go to `06`, versions to `app/CHANGELOG.md`._

## Where it stands
- **App 1.14.0** (14 Dec): auto-update (asks first, a backup before; checks a minute after start and every 6 hours; Settings → This PC → Updates). Needs Chiesa's one-time setup (the public repo, the signing key, three secrets) before its merge.
- **App 1.13.2** (14 Dec): small fixes: the clock's overlapping marks are one target (the report of 10 Dec), Undo keeps an item's name, no code warnings (audit L2; new ones fail the checks).
- **App 1.13.1** (14 Dec): Restore polished after Claude tried 1.13.0 on the PC (one day, Undo and everything all worked).
- **App 1.13.0** (14 Dec): restore from a backup in the app (Settings → Restore…: one day or everything, a copy of now first, Undo).
- **App 1.12.1** (14 Dec): Back up now makes today's zip again (the one ✗ of the full `08` run on 1.12.0, 14 Dec; the Windows gate is clear).
- **App 1.12.0** (13 Dec, cleanup step 10): the view log (`.dashboard/usage/`: shown/hidden, Full/Compact, what was opened) and `tools/pc/usage-report.cjs`; no feature freeze, two gates instead (compass §10.6).
- **App 1.11.0** (13 Dec, cleanup step 9): safe saves (a save never writes over a change made in Obsidian since the read; a "Not saved" retry over one stops with Copy my version · Drop my version), backups kept 7 days · 4 weeks · 12 months, clippy warnings fail CI.
- **App 1.9.2** (13 Dec): a moved journal folder asks where it went (never an empty journal), Settings → Change… for the journal folder, backups in `Backups` next to it. Data now lives in one folder, `D:\Dashboard` (App, Journal, Backups synced to Google Drive, Reports). **Workflow cleanup in progress** from the 13 Dec independent audit (the doc "Chiesa Dashboard: independent audit" on claude.ai): step 10 done (no feature freeze, two gates instead, compass §10.6; the view log is 1.12.0; `08` run in full on 14 Dec); steps 0–9 done (safety tag, off-disk backup, one repo, line endings, CI on Linux and Windows, installer from GitHub Releases, branches and pull requests with a pre-push hook, an independent review on every pull request; step 8 = **1.10.0**: each window granted only its commands, file access only inside the journal, Backups and Reports, which Rust keeps in `places.json`; step 9 = **1.11.0**, above).
- **App 1.9.1** (9 Dec): the Calendar as one system ("3 planned" wording 1.9.1): overview + the picked day, type by job 16 · 14 · 13 px (1.9.0); readable (1.8.1); the Calendar as the reference point (1.7.0), its heads that never move and the app's own dropdowns (1.7.1), outside events once not twice, in Search, with optional reminders, and a crowded hour opening the day's list (1.8.0): outside calendars (Outlook, Google, holidays) read-only beside the journal; things at the same time (1.6.1). Built overnight from `reviews/R12-calendar-decisions.md`; checked on Windows in the full `08` run (14 Dec). The Journal core is feature complete (Day, Timeline, Month as a record, Future, Someday, Routines, Close the day, Close the week, repeating tasks), plus Focus, Full · Compact · Hidden, overlay mode, click effects and toggles.
- **The foundation is rewritten** (16–17 Dec, pull requests #15–#21): `docs/foundation.md` holds how the app is built and behaves, decisions are files in `docs/decisions/` (0001–0018), and the work it asks for is G1–G11 in the list below, in the order of decisions 0015–0018 (Focus is rebuilt through the recipe after G4; G11 links after G6; Finance comes after the organizing, G6–G9, G11 and M4). The app itself hasn't changed yet; G1 is first.
- **Open reports: 0** (`D:\Dashboard\Reports\REPORTS.md`).
- **How we work:** a branch and a pull request for every change, CI, an independent review, Chiesa merges, releases from GitHub (`app/CLAUDE.md`); the "dashboard" skill holds the chat steps (start, sizes, spec, end); the compass holds how we work; `foundation.md` holds how the app is built and behaves. Since 5 Dec: one chat per item, each ending by updating this page.
- **Going back:** tag `v1.14.0` is the checkpoint before the foundation's work (G1–G11); older tags `v1.0`, `v1.1.0`–`v1.1.2`, `v1.5.7`, `v1.6.0`, `checkpoint-*` in `app/`; the latest snapshot `archive/old-tools/snapshots/2026-12-09-checkpoint-1.6.0.tgz`, older ones in `archive/snapshots/`.
- **Pocket Journal** (a stop-gap until sync): https://claude.ai/artifact/UwCaCtex9Tha2CBV8GzQDu ("Import my pocket journal": the skill has the steps).
- **Figma:** "Chiesa Dashboard Design". Page 3 decided screens, page 4 open questions (none), page 9 the archive.

## The list
_Statuses: **Now** (one item) · **Next** · **Later** · **Not now** · **Dropped**. Sizes: **S** a fix in an existing pattern · **M** a new behaviour or feature · **L** a new module (compass §2). A partly built idea has a row for what's left; what's built is in `06`. Before an item goes into a question or plan, it's checked against the CHANGELOG and the code._

### Now
| Item | Size | Since | From |
|---|---|---|---|
| **G1 · The guards** (foundation Part G, the work in order; each G is one or more small pull requests and the app works after every one). Tests that stop the code getting worse: a layers test (B1.1), a "no module names outside `modules/`" test that starts from today's list (~44 lines, R13 G5) and only shrinks (B1.2), one front door per service (B1.3) (a standard import-boundary lint rule may be the layers check instead of a hand-made test: a new dev dependency, chosen in G1's pull request); **and the click-through checks cover the everyday loop first** (adding and ticking lines on the day, Close the day with a mood, routines, the month's focus and targets: what the history shows Chiesa uses most, decision 0015), so the later G steps can't break it unnoticed. Tests only, no version, so the Windows gate doesn't hold it | S | 17 Dec | foundation G1 |

### Next
| Item | Size | Since | From |
|---|---|---|---|
| Chiesa installs 1.14.0 by hand (the last time) and checks it: `08` → Auto-update (49–51, the last step on the next release) and 1.13.2's clock hover. **The Windows gate:** G2 waits for this, and each later G that changes the app waits for the previous version's `08` section (compass §10.6) | — | 14 Dec | 1.14.0 |
| **G2 · Roles:** the offers become the roles list (one at a time / many at once); the clock, the pill, Home, Settings and Open a day move to roles one by one, with "Used for…" in Settings; the contract gets a version; the roles "what links here", "capture into" and "pick an item to link" are reserved (decision 0018) (B3, B5.5, B5.6) | M | 17 Dec | foundation G2; R13 G1 naming, G5 |
| **G3 · Actions:** each module declares its actions into the one list; the hard-coded ones move into their modules; right-click per decision 0014 (B4.3, B4.4, B4.6) | M | 17 Dec | foundation G3; R13 G6 |
| Switching a module off and on starts it clean: module state kept in file-level variables (the Calendar's files, context and day start; Focus's `focusUi`) is reset by the module's own setup (C1.4) | S | 17 Dec | R13 G7 |
| **G4 · One frame** (Figma first, E2): one top bar and one frame per level, ready before the Focus rebuild; the Calendar, Focus and the tools move onto it, one per pull request; Settings to the centre; the same pages at every level; focus handling in rituals and sheets; Home's order and hiding in Settings; sheet heights brought to 330, more only if needed (today 300 / 330 / 420 / 660, R13 G4; 05 §6 A6 said 300 / 330 / 500 with the Calendar at 500) and "Open full page ›" in the Journal panel head to the shared words (B6); style debt B1–B5 in each file it moves, the rest with G8 (C2.2, C3.1, B5.3, B5.9, B6.7) | M | 17 Nov (sheet heights, style debt), 17 Dec as G4 | foundation G4; R13 G3, G4, G9 |
| Modules stop reading the screen's inner state (`lanes`, `sheetDay`, `sheetHighlight`) and ask through `ctx.view` or a verb; with G4, since the frame decides what's shown | S | 17 Dec | R13 G8 |
| **G5 + G10 · Focus rebuilt through the recipe** (decision 0016: the first module through the recipe, foundation C5, on G4's frame): the Focus engine moves into the Focus module, filling the "a timer" role (G5: B3.1, C1.1; was A2/A3, parked since 17 Nov), and Focus's levels and its two-click card are redone against C2 (G10: C2.1, C2.2; Chiesa 16 Dec). Built so Chiesa can compare the old and the new Focus (how is settled in the spec's interview; the old one stays until he picks), which also tests swapping a module (C1.4). Spec from an interview, Figma first, then the build. Research and a review in `docs/reviews/` (compass §2, L). The L gates: a checkpoint, the evidence gate (the second usage report), the Windows gate, a fresh reviewer against the spec | L | 17 Nov (engine), 16 Dec (audit), 17 Dec as G5 + G10 | foundation G5, G10; R13 G2; decision 0016 |
| **G6 · `boot` split** into a small start-up file and separate services (B1.3; the audit's M3) | M | 17 Dec | foundation G6 |
| **G11 · Links** (decision 0018, `reviews/R16-links-between-modules.md`): the links index that answers "what points to this?" (mentions `[[name]]` and relations like `project:[[website]]`; the files stay the truth, the index is rebuilt from them), the file watcher so it stays right when Obsidian or a sync changes a file (the audit's M2, moved up from Later), renaming a linked file as one command with Undo, and change announcements modules can listen to (B2.11, B2.12). Before Finance, which needs it for per-event budgets | M | 14 Dec (M2), 17 Dec as G11 | foundation G11; decision 0018; the 13 Dec audit M2 |
| **G7 · Dates and logs:** one dates service; one event log in one shape that logs every action, never what you wrote; it also names a sheet's tab and the Focus card, so the second usage report can answer per page; it marks test and Claude sessions apart from Chiesa's own use (the 14 Dec log mixes Claude trying Restore with his clicks) (B2.7, B2.9, B4.6) | M | 17 Dec | foundation G7; R13 G11 |
| **G8 · Type and look guards** (Figma first where visible): the type-scale test, 13 px as each screen moves (the 12 px list only shrinks), the tooltip test, 32 px targets beyond the Journal; the Journal and shared parts on the Calendar's type scale (1.9.0; was "if Chiesa finds them hard to read", now asked by D2 and D3, so it's in Figma first for his look); style debt B1–B5 in the Journal and elsewhere when a file is touched (R13 G10: ~196 raw radii, Journal 78) (D2, D3, D7, D9) | M | 9 Dec (the type scale), 17 Dec as G8 | foundation G8; R13 G10 |
| **G9 · The Figma kit:** the shared parts in Figma, Chiesa picks the page plan (E4: pages repurposed, never deleted); white on sky, Blue Archive style (bold, never small, a thin deep-sky edge), checked there for balance with the other screens before the code changes (E3, E4, D4) | M | 17 Dec | foundation G9; R15 §11 |
| M4: robot tests in the real app on Windows (CI); step 3 of Chiesa's road | M | 14 Dec | the 13 Dec audit, stage 3 |
| **Finance, part 1 · interview, spec and Figma** (decisions 0016–0018: the second module through the recipe, foundation C5, after the organizing (G6–G9, G11, M4) and using what the Focus rebuild taught; the first new data): spending, instalments, debts, linked to events and journal lines through G11's links; three owners (Chiesa, Taufik, Boenda Ida with per-event budgets and staged client payments); **sample data only**. Research and a review in `docs/reviews/` (compass §2, L), the interview, the spec, then Figma from the kit (G9). No code | M | 11 Nov, Next 17 Dec | parking lot; decisions 0015–0018 |
| **Finance, part 2 · the build**, on G4's frame, so nothing is built twice (C5 steps 3–6): the file format and its round-trip test first, then the screens through slots, roles and actions. The L gates: a checkpoint first (compass §10.5), the evidence gate (a usage report read with Chiesa, §10.6), the Windows gate (the previous version's `08` ticked), a fresh reviewer against the spec | L | 11 Nov, Next 17 Dec | decisions 0015–0018 |

### Later
| Item | Size | Since | From |
|---|---|---|---|
| `08` leftovers from the 14 Dec run: 21 (Credential Manager entries), 36 (a .txt dropped on the Report box) and 22's offline message, when convenient | — | 14 Dec | `08` |
| Audit stage 3, the rest: (M2 the file watcher is in G11, Next; M3 split `boot` is foundation G6, Next; the docs half of H5 was the foundation rewrite; reports as GitHub Issues: Chiesa to decide, Claude's pick is to keep the in-app report box) | — | 14 Dec | the 13 Dec audit |
| Claude Code's GitHub Action reviewing every pull request (only if changes start coming from outside Claude chats) | S | 14 Dec | 14 Dec |
| Calendar sign-in (Microsoft Graph or Google API), only if the office blocks the iCal link | M | 9 Dec | R11 §5, R12 D3 |
| Notes: a notes list and a plain editor in `Notes/`, linked to days, found by Search (where "collections" go) | L | 18 Nov | parking lot, R9 §10 |
| Collection: what you watch, read and play, one list with status chips | L | 11 Nov | parking lot |
| AI companion: "what's on today?", "add this to tomorrow" through the command list, undoable; a local model | L | 11 Nov | parking lot; needs the local AI setup |
| Look: your own wallpaper | M | 15 Nov | parking lot |
| Phone capture (Android), into today's file; needs sync | L | 11 Nov | parking lot |
| Sync with the home server (Git built in); parked, the Pocket Journal covers the phone | L | 23 Nov | Batch D, parked 30 Nov |
| The second usage report (`node tools/pc/usage-report.cjs "D:\Dashboard\Journal"`), after a week or two of ordinary use: read with Chiesa as input, never to cut (16 Dec); around 30 Dec; since 17 Dec it also prints changes per week over the whole history (on the day · catching up · filling in · planning ahead), which still includes Claude's test sessions until G7 marks them; it informs G4's frame and the evidence gate of the Focus rebuild (G5 + G10), then Finance part 2's; per-page answers need G7 | — | 16 Dec | R13 §0 |

### Not now
| Item | Since | From |
|---|---|---|
| A bigger set of journal signs (! inspiration, 👁 explore) | 5 Dec | R5, R9 |
| ⇉ "moved outside" (handing a line to another tool) | 28 Nov | R5 |
| Collections inside the Journal (wait for notebook pages 1–9; Notes is where they'd go) | 29 Nov | R5, R9 §10 |
| The morning look: "2 still open from yesterday · Bring them" on the first open of a day (never built; Close the day's Tomorrow covers planning) | 28 Nov | R5 R2, R7 (ask Chiesa: keep or drop) |
| A game layer (XP, levels, a scene that reacts to the day), designed from real use; with it, the "gameplay" of a productivity app | 11 Nov | R1 C7, first brief |
| A gacha dailies tracker (only if Chiesa plays again) | 9 Nov | first brief |
| Ambience or music | 15 Nov | ideas |
| PARA as a menu section | 14 Nov | ideas |
| A Focus session lighting up its task in the Journal | 17 Nov | ideas |
| A year review ritual | 28 Nov | R5 |
| Whether Chill with You's hide-UI also hides its pomodoro | 10 Nov | first questions |

### Dropped
| Item | When | Why |
|---|---|---|
| Linking day tasks to a month target ("3 of 5 tasks") | 5 Dec | Targets (1.2.6) with the weekly pace check and Start the month cover it |
| See-through Compact, Lock in Compact | 4 Dec | no need found in use |
| An Intentions page | 26 Nov | built and taken out the same hour: intentions are a Settings list |
