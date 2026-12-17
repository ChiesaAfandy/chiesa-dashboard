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
- **Open reports: 0** (`D:\Dashboard\Reports\REPORTS.md`).
- **How we work:** a branch and a pull request for every change, CI, an independent review, Chiesa merges, releases from GitHub (`app/CLAUDE.md`); the "dashboard" skill holds the chat steps (start, sizes, spec, end); the compass holds how we work; `foundation.md` holds how the app is built and behaves. Since 5 Dec: one chat per item, each ending by updating this page.
- **Going back:** tags `v1.0`, `v1.1.0`–`v1.1.2`, `v1.5.7`, `v1.6.0`, `checkpoint-*` in `app/`; the latest snapshot `archive/old-tools/snapshots/2026-12-09-checkpoint-1.6.0.tgz`, older ones in `archive/snapshots/`.
- **Pocket Journal** (a stop-gap until sync): https://claude.ai/artifact/UwCaCtex9Tha2CBV8GzQDu ("Import my pocket journal": the skill has the steps).
- **Figma:** "Chiesa Dashboard Design". Page 3 decided screens, page 4 open questions (none), page 9 the archive.

## The list
_Statuses: **Now** (one item) · **Next** · **Later** · **Not now** · **Dropped**. Sizes: **S** a fix in an existing pattern · **M** a new behaviour or feature · **L** a new module (compass §2). A partly built idea has a row for what's left; what's built is in `06`. Before an item goes into a question or plan, it's checked against the CHANGELOG and the code._

### Now
| Item | Size | Since | From |
|---|---|---|---|
| **Rewrite the foundation.** The checkpoint is tag `v1.14.0`. **Step 1 done 16 Dec:** `docs/reviews/R13-modularity-map.md` (the usage report, Chiesa: keep everything, usage informs and never cuts; every module at every level; 10 kinds of head; gaps G1–G11; five questions). **Step 2 done 16 Dec:** `docs/reviews/R14-foundation-interview.md` (rounds 1–3; 9 decisions in `06`: data in the core, roles, frames, levels as zoom, tools, uniform = works the same, docs practices, Home in Settings, Figma first from a kit). **Step 3a written 17 Dec:** `docs/foundation.md` (the rules in one place, Parts A–G, an index of every rule's check and old home). **3b done 17 Dec:** the docs point to it (compass §4–7 and §11, `05` retired to the archive, `03`, `04`, `01` principle 9), decisions as files in `docs/decisions/`, no "Matches" lines, the doc check reachable. **3c done 17 Dec:** `.claude/rules/` loads the rules for the folder Claude touches (modules, look, core, Rust, docs, tests), `CLAUDE.md` keeps short facts, the skill names the foundation and decision files, code and test comments point to the foundation; right-click decided (0014). **Next, step 4:** foundation Part G (G1–G10) and the R13 gaps become rows in this list. Step 3 in full: one short foundation doc with diagrams, each rule with its reason and a test where possible; it replaces the rules in the compass and `05` and takes in the docs cleanup (the rules lost on 4 Dec, one home per procedure, the decision log brought up to date, no "Matches" lines, the stale claude.ai project copies). Step 4: each gap becomes a row here. Steps 2 and 3 in the same chat, Chiesa's exception to compass §1 (16 Dec: "so no information is lost") | L | 16 Dec | Chiesa, 16 Dec |

### Next
| Item | Size | Since | From |
|---|---|---|---|
| White on sky, Blue Archive style (bold, never small, a thin deep-sky edge): look at it in Figma with the kit and check it balances with the rest of the screens before the code changes | S | 17 Dec | R15 §11 |
| Chiesa installs 1.14.0 by hand (the last time) and checks it: `08` → Auto-update (49–51, the last step on the next release) and 1.13.2's clock hover | — | 14 Dec | 1.14.0 |
| M4: robot tests in the real app on Windows (CI); step 3 of Chiesa's road | M | 14 Dec | the 13 Dec audit, stage 3 |
| The Journal and shared parts (tabs, card heads, small buttons) on the Calendar's type scale (1.9.0), if Chiesa finds them hard to read | M | 9 Dec | 1.9.0 |

### Later
| Item | Size | Since | From |
|---|---|---|---|
| Sheet heights 300 / 330 / 500 (Calendar 500) brought to 330, more only if needed (05 §6 A6); "Open full page ›" in the Journal panel head to the shared words (05 §6 B6): with the one frame | S | 17 Nov | foundation G4 |
| `08` leftovers from the 14 Dec run: 21 (Credential Manager entries), 36 (a .txt dropped on the Report box) and 22's offline message, when convenient | — | 14 Dec | `08` |
| Audit stage 3, the rest: M2 a file watcher M · M3 split `boot.svelte.ts` M (the docs half of H5 is in the foundation rewrite, Now; reports as GitHub Issues: Chiesa to decide, Claude's pick is to keep the in-app report box) | — | 14 Dec | the 13 Dec audit |
| Claude Code's GitHub Action reviewing every pull request (only if changes start coming from outside Claude chats) | S | 14 Dec | 14 Dec |
| Calendar sign-in (Microsoft Graph or Google API), only if the office blocks the iCal link | M | 9 Dec | R11 §5, R12 D3 |
| Notes: a notes list and a plain editor in `Notes/`, linked to days, found by Search (where "collections" go) | L | 18 Nov | parking lot, R9 §10 |
| Collection: what you watch, read and play, one list with status chips | L | 11 Nov | parking lot |
| AI companion: "what's on today?", "add this to tomorrow" through the command list, undoable; a local model | L | 11 Nov | parking lot; needs the local AI setup |
| Look: your own wallpaper | M | 15 Nov | parking lot |
| Finance: spending, instalments, debts; three owners (Chiesa, Taufik, Boenda Ida with per-event budgets and staged client payments); sample data only | L | 11 Nov | parking lot; "when there's a moment" (4 Dec) |
| Phone capture (Android), into today's file; needs sync | L | 11 Nov | parking lot |
| Sync with the home server (Git built in); parked, the Pocket Journal covers the phone | L | 23 Nov | Batch D, parked 30 Nov |
| The second usage report (`node tools/pc/usage-report.cjs "D:\Dashboard\Journal"`), ~30 Dec after two weeks of 1.12.0: read with Chiesa as input to the foundation, never to cut (16 Dec); needs R13 G11 for per-page answers | — | 16 Dec | R13 §0 |
| The Focus engine into its own module (A2/A3), when another module needs a timer | S | 17 Nov | foundation G5 |
| Style debt B1–B5 (raw sizes, local title tags, close buttons, top bars), fixed when a file is touched | S | 17 Nov | foundation G4, G8 |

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
