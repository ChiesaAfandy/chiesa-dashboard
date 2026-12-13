# 07 · Status and plan

_Matches app 1.12.0 (13 Dec 2026). Only the present. Every idea, plan and leftover lives in the list below and nowhere else (compass §12); built items and decisions go to `06`, versions to `app/CHANGELOG.md`._

## Where it stands
- **App 1.12.0** (13 Dec, cleanup step 10): the view log (`.dashboard/usage/`: shown/hidden, Full/Compact, what was opened) and `tools/pc/usage-report.cjs`; no feature freeze, two gates instead (compass §10.6). **Not yet run on Windows:** `08` in full is the next step.
- **App 1.11.0** (13 Dec, cleanup step 9): safe saves (a save never writes over a change made in Obsidian since the read; a "Not saved" retry over one stops with Copy my version · Drop my version), backups kept 7 days · 4 weeks · 12 months, clippy warnings fail CI.
- **App 1.9.2** (13 Dec): a moved journal folder asks where it went (never an empty journal), Settings → Change… for the journal folder, backups in `Backups` next to it. Data now lives in one folder, `D:\Dashboard` (App, Journal, Backups synced to Google Drive, Reports). **Workflow cleanup in progress** from the 13 Dec independent audit (the doc "Chiesa Dashboard: independent audit" on claude.ai): step 10 nearly done (no feature freeze, two gates instead, compass §10.6; the view log is 1.12.0; the full `08` run is left); steps 0–9 done (safety tag, off-disk backup, one repo, line endings, CI on Linux and Windows, installer from GitHub Releases, branches and pull requests with a pre-push hook, an independent review on every pull request; step 8 = **1.10.0**: each window granted only its commands, file access only inside the journal, Backups and Reports, which Rust keeps in `places.json`; step 9 = **1.11.0**, above).
- **App 1.9.1** (9 Dec): the Calendar as one system ("3 planned" wording 1.9.1): overview + the picked day, type by job 16 · 14 · 13 px (1.9.0); readable (1.8.1); the Calendar as the reference point (1.7.0), its heads that never move and the app's own dropdowns (1.7.1), outside events once not twice, in Search, with optional reminders, and a crowded hour opening the day's list (1.8.0): outside calendars (Outlook, Google, holidays) read-only beside the journal; things at the same time (1.6.1). Built overnight from `reviews/R12-calendar-decisions.md`; **not yet tested on Windows** (`08` → Outside calendars; 1.7.0's new library needs `npm install` once). The Journal core is feature complete (Day, Timeline, Month as a record, Future, Someday, Routines, Close the day, Close the week, repeating tasks), plus Focus, Full · Compact · Hidden, overlay mode, click effects and toggles.
- **Open reports: 1** (`D:\Dashboard\Reports\REPORTS.md`): the overlapped-schedule hit box (10 Dec).
- **How we work:** a branch and a pull request for every change, CI, an independent review, Chiesa merges, releases from GitHub (`app/CLAUDE.md`); the "dashboard" skill holds the chat steps (start, sizes, spec, end); the compass holds the rules. Since 5 Dec: one chat per item, each ending by updating this page.
- **Going back:** tags `v1.0`, `v1.1.0`–`v1.1.2`, `v1.5.7`, `v1.6.0`, `checkpoint-*` in `app/`; the latest snapshot `archive/old-tools/snapshots/2026-12-09-checkpoint-1.6.0.tgz`, older ones in `archive/snapshots/`.
- **Pocket Journal** (a stop-gap until sync): https://claude.ai/artifact/UwCaCtex9Tha2CBV8GzQDu ("Import my pocket journal": the skill has the steps).
- **Figma:** "Chiesa Dashboard Design". Page 3 decided screens, page 4 open questions (none), page 9 the archive.

## The list
_Statuses: **Now** (one item) · **Next** · **Later** · **Not now** · **Dropped**. Sizes: **S** a fix in an existing pattern · **M** a new behaviour or feature · **L** a new module (compass §2). A partly built idea has a row for what's left; what's built is in `06`. Before an item goes into a question or plan, it's checked against the CHANGELOG and the code._

### Now
| Item | Size | Since | From |
|---|---|---|---|
| Chiesa runs `08` once in full on 1.12.0 (installed from GitHub Releases) and marks ✗ what fails; that clears the Windows gate for 1.7.0–1.12.0 and finishes cleanup step 10 (H4) | — | 13 Dec | the 13 Dec audit; compass §10.6 |

### Next
| Item | Size | Since | From |
|---|---|---|---|
| Chiesa tries 1.9.0 on Windows (`08` → Calendar 1.9.0) and says what still reads badly, by screen; the Journal and shared parts (tabs, card heads, small buttons) could follow the same type scale next | — | 9 Dec | 1.9.0 |
| 1.8.0 on Windows is checked except the offline Refresh (Wi-Fi off, press Refresh: "Couldn't reach it (offline?) · showing the copy from …"); Chiesa skipped it on 9 Dec | — | 9 Dec | `08` → Outside calendars, step 22 |

### Later
| Item | Size | Since | From |
|---|---|---|---|
| Calendar sign-in (Microsoft Graph or Google API), only if the office blocks the iCal link | M | 9 Dec | R11 §5, R12 D3 |
| Notes: a notes list and a plain editor in `Notes/`, linked to days, found by Search (where "collections" go) | L | 18 Nov | parking lot, R9 §10 |
| Collection: what you watch, read and play, one list with status chips | L | 11 Nov | parking lot |
| AI companion: "what's on today?", "add this to tomorrow" through the command list, undoable; a local model | L | 11 Nov | parking lot; needs the local AI setup |
| Look: your own wallpaper | M | 15 Nov | parking lot |
| Finance: spending, instalments, debts; three owners (Chiesa, Taufik, Boenda Ida with per-event budgets and staged client payments); sample data only | L | 11 Nov | parking lot; "when there's a moment" (4 Dec) |
| Phone capture (Android), into today's file; needs sync | L | 11 Nov | parking lot |
| Sync with the home server (Git built in); parked, the Pocket Journal covers the phone | L | 23 Nov | Batch D, parked 30 Nov |
| The first usage report and keep/hide calls (`node tools/pc/usage-report.cjs "D:\Dashboard\Journal"`): due before the next L item starts, ideally after two weeks of 1.12.0 | — | 13 Dec | compass §10.6 |
| The Focus engine into its own module (A2/A3), when another module needs a timer | S | 17 Nov | 05 §6 |
| Style debt B1–B5 (raw sizes, local title tags, close buttons, top bars), fixed when a file is touched | S | 17 Nov | 05 §6 |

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
