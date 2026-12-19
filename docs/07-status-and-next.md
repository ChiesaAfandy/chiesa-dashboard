# 07 · Status and plan

_Only the present. Every idea, plan and leftover lives in the list below and nowhere else (compass §12); built items and decisions go to `06`, versions to `app/CHANGELOG.md`._

## Where it stands
- **App 1.19.0** (19 Dec, G7 · Dates and logs, released): dates come from one place (`core/dates`), so the Capture box and This week turn at 04:00; one event log (`.dashboard/events`) records every open and action with how and where, a line only by its ID, and marks test and dev sessions; Activity reads the words from the journal. `08` 67–68 ✓ on 19 Dec (Claude read the events file: 33 lines, all `own`, no words); 69–70 are automatic tests since 19 Dec (Chiesa's pick).
- **App 1.18.0** (19 Dec, G6 · boot split, released): the start-up file only starts the app; its eight jobs are their own files, and modules reach the core only through its front doors (B1.3); nothing looks different. `08` 63–66 ✓ on 19 Dec.
- **App 1.17.3** (18 Dec, released): switched off and on, a module starts clean (foundation C1.4); nothing looks different, nothing new in `08`.
- **App 1.17.2** (18 Dec, released): a second Ctrl+Alt+. closes the Capture box (Chiesa's report); `08` 62 ✓ on 18 Dec.
- **App 1.17.1** (18 Dec, released): a second Ctrl+K closes Search (Chiesa's report; Ctrl+K stays a dashboard key, his pick); `08` 61 ✓ on 18 Dec. With 57–62 ticked, the Windows gate is clear.
- **The repo is public** since 18 Dec (free Actions minutes; the private repo's monthly minutes ran out); Chiesa switches it back to private after the minutes reset. Nothing personal goes into it (no real journal lines, names or screenshots of his data).
- **App 1.17.0** (18 Dec, G3 · Actions; merged 18 Dec, released after the repo went public that day to free the Actions minutes; `08` 57–60 ✓ on 18 Dec): modules bring their own actions (`api.actions.add`); Help shows one group per module; Ctrl+K acts on the selected line ("The selected line"); the right-click menu is as before; the temporary `outside-calendars` role is gone and the contract is 2 (decision 0020).
- **App 1.16.0** (18 Dec, the hover list): a count on Home shows what it is (foundation D16): the clock's clash lists its things beside the clock, This week's days list theirs (up to 5, then "+N more"); `08` 54–56 ✓ on 18 Dec.
- **App 1.15.0** (17 Dec, G2 · Roles): the modules connect through roles (`core/roles.ts`); nothing looks different; the first version auto-update brings (`08` 50–53).
- **App 1.14.0** (14 Dec): auto-update (asks first, a backup before; checks a minute after start and every 6 hours; Settings → This PC → Updates). Needs Chiesa's one-time setup (the public repo, the signing key, three secrets) before its merge.
- **Before 1.14.0** (9–14 Dec; details in `CHANGELOG.md` and `06`): small fixes (1.13.2), restore from a backup in Settings (1.13.0–1.13.1), Back up now (1.12.1), the view log and `tools/pc/usage-report.cjs` (1.12.0), safe saves and backups kept 7 days · 4 weeks · 12 months (1.11.0), each window granted only its commands (1.10.0), all data in one folder `D:\Dashboard` (App, Journal, Backups synced to Google Drive, Reports; 1.9.2), the Calendar as one system with outside calendars read-only beside the journal (1.6.1–1.9.1). The 13 Dec audit's workflow cleanup (steps 0–10) is done, and the full `08` run on 14 Dec cleared the Windows gate for 1.7.0–1.12.0 (1.12.1–1.14.0 checked by Chiesa on 17 Dec: 1.14.0 up to date, the clock's overlap easy to hover; 1.15.0 checked on 17 Dec, `08` 50–53: the update came through Restart to update with a fresh backup, everything works as before, the Calendar off and on). The Journal core is feature complete (Day, Timeline, Month as a record, Future, Someday, Routines, Close the day, Close the week, repeating tasks), plus Focus, Full · Compact · Hidden, overlay mode, click effects and toggles.
- **The foundation is rewritten** (16–17 Dec, pull requests #15–#21): `docs/foundation.md` holds how the app is built and behaves, decisions are files in `docs/decisions/` (0001–0019), and the work it asks for is G1–G11 in the list below, in the order of decision 0019 (G2, the hover list, G3, the reset, G6, G7, G9, G4, G8, Focus rebuilt, G11, M4, then Finance). G1 (the guards), G2 (roles, 1.15.0), the hover list (1.16.0), G3 (actions, 1.17.0), the module state reset (1.17.3), G6 (boot split, 1.18.0) and G7 (dates and logs, 1.19.0) are done, and G9 part 1 (the Figma file tidied, 19 Dec, decision 0022); G9 part 2 · The Figma kit is Now.
- **Open reports: 0** in `D:\Dashboard\Reports\REPORTS.md`; one said in chat on 19 Dec (Ctrl+K sometimes does nothing) is a row in Next.
- **How we work:** a branch and a pull request for every change, CI, an independent review, Chiesa merges, releases from GitHub (`app/CLAUDE.md`); the "dashboard" skill holds the chat steps (start, sizes, spec, end); the compass holds how we work; `foundation.md` holds how the app is built and behaves. Since 5 Dec: one chat per item, each ending by updating this page.
- **Going back:** tag `v1.14.0` is the checkpoint before the foundation's work (G1–G11); older tags `v1.0`, `v1.1.0`–`v1.1.2`, `v1.5.7`, `v1.6.0`, `checkpoint-*` in `app/`; the latest snapshot `archive/old-tools/snapshots/2026-12-09-checkpoint-1.6.0.tgz`, older ones in `archive/snapshots/`.
- **Pocket Journal** (a stop-gap until sync): https://claude.ai/artifact/UwCaCtex9Tha2CBV8GzQDu ("Import my pocket journal": the skill has the steps).
- **Figma:** "Chiesa Dashboard Design", one page per module since 19 Dec: 0 Start here · 1 Foundations · 2 Kit · 3 Home and tools · 4 Journal · 5 Calendar · 6 References · 9 Archive (decision 0022). Claude works through the bridge with scripts on; the connector allows 20 calls a month.

## The list
_Statuses: **Now** (one item) · **Next** · **Later** · **Not now** · **Dropped**. Sizes: **S** a fix in an existing pattern · **M** a new behaviour or feature · **L** a new module (compass §2). A partly built idea has a row for what's left; what's built is in `06`. Before an item goes into a question or plan, it's checked against the CHANGELOG and the code._

### Now
| Item | Size | Since | From |
|---|---|---|---|
| **G9 part 2 · The Figma kit** (before G4: the frame and top bar are kit parts, E3; decision 0019; part 1, the tidy-up, done 19 Dec, decision 0022): on page 2 · Kit, the frame at each of the four levels, the top bar, the shared parts and a blank module template, copied from the code (`ui/`, `kit/`, `ui/tokens.css`), starting from the hover list's Home pieces already there; white on sky, Blue Archive style (bold, never small, a thin deep-sky edge), checked there for balance with the other screens before the code changes (E3, E4, D4) | M | 17 Dec (Now 19 Dec) | foundation G9; R15 §11 |

### Next
| Item | Size | Since | From |
|---|---|---|---|
| **Ctrl+K sometimes does nothing** (Chiesa's report, 19 Dec: "the ctrl + k feels inconsistent"; his pick of the readings: the press doesn't open or close it). A report: first say in one line what happened as read, then find when the dashboard doesn't get the key (another window in front, after a restart, a sheet or the full page with the keyboard) | S | 19 Dec | Chiesa's report |
| **G4 · One frame** (Figma first, E2, from G9's parts set; decision 0019): one top bar and one frame per level, ready before the Focus rebuild; the Calendar, Focus (as it is; its redo is the Focus rebuild) and the tools move onto it, one per pull request, each file brought to 13 px as it moves (D3); Settings to the centre; the same pages at every level; focus handling in rituals and sheets; Home's order and hiding in Settings; hiding one source of a many-at-once role in Settings (B3.2, moved here by G2's spec); sheet heights brought to 330, more only if needed (today 300 / 330 / 420 / 660, R13 G4; 05 §6 A6 said 300 / 330 / 500 with the Calendar at 500) and "Open full page ›" in the Journal panel head to the shared words (B6); style debt B1–B5 in each file it moves, the rest with G8 (C2.2, C3.1, B5.3, B5.9, B6.7) | M | 17 Nov (sheet heights, style debt), 17 Dec as G4 | foundation G4; R13 G3, G4, G9 |
| Modules stop reading the screen's inner state (`lanes`, `sheetDay`, `sheetHighlight`) and ask through `ctx.view` or a verb; with G4, since the frame decides what's shown | S | 17 Dec | R13 G8 |
| **G8 · Type and look guards** (Figma first where visible): the type-scale test, the 13 px guard over every screen (G4 brings each moved file to 13 px; the 12 px list only shrinks), the tooltip test, 32 px targets beyond the Journal; the Journal and shared parts on the Calendar's type scale (1.9.0; was "if Chiesa finds them hard to read", now asked by D2 and D3, so it's in Figma first for his look); style debt B1–B5 in the Journal and elsewhere when a file is touched (R13 G10: ~196 raw radii, Journal 78) (D2, D3, D7, D9) | M | 9 Dec (the type scale), 17 Dec as G8 | foundation G8; R13 G10 |
| **G5 + G10 · Focus rebuilt through the recipe** (decisions 0016, 0019: the first module through the recipe, foundation C5, on G4's frame and G9's kit): the Focus engine moves into the Focus module, filling the "a timer" role (G5: B3.1, C1.1; was A2/A3, parked since 17 Nov), and Focus's levels and its two-click card are redone against C2 (G10: C2.1, C2.2; Chiesa 16 Dec). Draws the "Used for…" choice in Settings (built and tested in G2, first seen when both Focuses fill "the timer"; G2's spec). Built so Chiesa can compare the old and the new Focus (how is settled in the spec's interview; the old one stays until he picks), which also tests swapping a module (C1.4). Spec from an interview, Figma first, then the build. Research and a review in `docs/reviews/` (compass §2, L). The L gates: a checkpoint, the evidence gate (the second usage report), the Windows gate, a fresh reviewer against the spec | L | 17 Nov (engine), 16 Dec (audit), 17 Dec as G5 + G10 | foundation G5, G10; R13 G2; decisions 0016, 0019 |
| **G11 · Links** (decision 0018, `reviews/R16-links-between-modules.md`): the links index that answers "what points to this?" (mentions `[[name]]` and relations like `project:[[website]]`; the files stay the truth, the index is rebuilt from them), the file watcher so it stays right when Obsidian or a sync changes a file (the audit's M2, moved up from Later), renaming a linked file as one command with Undo, and change announcements modules can listen to (B2.11, B2.12). Before Finance, which needs it for per-event budgets | M | 14 Dec (M2), 17 Dec as G11 | foundation G11; decision 0018; the 13 Dec audit M2 |
| M4: robot tests in the real app on Windows (CI); step 3 of Chiesa's road | M | 14 Dec | the 13 Dec audit, stage 3 |
| **Finance, part 1 · interview, spec and Figma** (decisions 0016–0019: the second module through the recipe, foundation C5, after the organizing (G6–G9, G11, M4) and using what the Focus rebuild taught; the first new data): spending, instalments, debts, linked to events and journal lines through G11's links; three owners (Chiesa, Taufik, Boenda Ida with per-event budgets and staged client payments); **sample data only**. Research and a review in `docs/reviews/` (compass §2, L), the interview, the spec, then Figma from the kit (G9). No code | M | 11 Nov, Next 17 Dec | parking lot; decisions 0015–0019 |
| **Finance, part 2 · the build**, on G4's frame, so nothing is built twice (C5 steps 3–6): the file format and its round-trip test first, then the screens through slots, roles and actions. The L gates: a checkpoint first (compass §10.5), the evidence gate (a usage report read with Chiesa, §10.6), the Windows gate (the previous version's `08` ticked), a fresh reviewer against the spec | L | 11 Nov, Next 17 Dec | decisions 0015–0019 |

### Later
| Item | Size | Since | From |
|---|---|---|---|
| The event log's six months in full, then monthly summaries (foundation B2.9; out of the G7 spec, since nothing is that old yet) | S | 19 Dec | the G7 spec |
| Actions on your own events on the Calendar (Done, Move to… from a journal event shown there): new behaviour on a read-only page, Figma first | M | 18 Dec | the G3 spec, pick 4 |
| The core runs declared keys (one key handler from the action list, instead of each place wiring its own) | M | 18 Dec | the G3 spec, pick 7 |
| The other counts after the hover list (spec `specs/2026-12-17-hover-list.md`, out of scope there): This week's header total, the dock's "N open", and the Calendar's WeekHours clash "3 planned", Month's "+n more" and outside groups, Agenda and Month totals; decided once Home's hover list is in use | S | 17 Dec | the hover-list spec |
| `08` leftovers from the 14 Dec run: 21 (Credential Manager entries), 36 (a .txt dropped on the Report box) and 22's offline message, when convenient | — | 14 Dec | `08` |
| Audit stage 3, the rest: (M2 the file watcher is in G11, Next; M3 split `boot` was G6, done in 1.18.0; the docs half of H5 was the foundation rewrite; reports as GitHub Issues: Chiesa to decide, Claude's pick is to keep the in-app report box) | — | 14 Dec | the 13 Dec audit |
| Claude Code's GitHub Action reviewing every pull request (only if changes start coming from outside Claude chats) | S | 14 Dec | 14 Dec |
| Calendar sign-in (Microsoft Graph or Google API), only if the office blocks the iCal link | M | 9 Dec | R11 §5, R12 D3 |
| Notes: a notes list and a plain editor in `Notes/`, linked to days, found by Search (where "collections" go) | L | 18 Nov | parking lot, R9 §10 |
| Collection: what you watch, read and play, one list with status chips | L | 11 Nov | parking lot |
| AI companion: "what's on today?", "add this to tomorrow" through the command list, undoable; a local model | L | 11 Nov | parking lot; needs the local AI setup |
| Look: your own wallpaper | M | 15 Nov | parking lot |
| Phone capture (Android), into today's file; needs sync | L | 11 Nov | parking lot |
| Sync with the home server (Git built in); parked, the Pocket Journal covers the phone | L | 23 Nov | Batch D, parked 30 Nov |
| The second usage report (`node tools/pc/usage-report.cjs "D:\Dashboard\Journal"`), after a week or two of ordinary use: read with Chiesa as input, never to cut (16 Dec); around 30 Dec; since 17 Dec it also prints changes per week over the whole history (on the day · catching up · filling in · planning ahead), which before 1.19.0 includes Claude's test sessions (from 1.19.0 only his own sessions count, `--all` adds the rest); it informs G4's frame and the evidence gate of the Focus rebuild (G5 + G10), then Finance part 2's; since 1.19.0 it answers per page and tab, and how actions were asked for | — | 16 Dec | R13 §0 |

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
