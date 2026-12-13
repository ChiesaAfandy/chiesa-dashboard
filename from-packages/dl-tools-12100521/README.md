# Chiesa Dashboard · start here

_Matches app 1.9.1 (10 Dec 2026). This folder is the single source of truth for the project._

## What this is
A personal dashboard that lives on the right monitor (1920 × 1080), always open, on its own or as a see-through overlay over a game; Ctrl+Alt+M brings it to the main monitor for typing. At its heart is Chiesa's bullet journal on screen: today's Top 3 and log, Month, Future, Someday, Routines and the evening ritual "Close the day". Around it: a Calendar, a Focus timer, Capture from anywhere, Search with a command palette, and Help. Light by day, dark by night. Every word is stored as plain Markdown that Obsidian can open. Built with Tauri 2 + Svelte 5 + TypeScript by Claude, from designs decided in Figma.

## Read in this order
| File | What it answers |
|---|---|
| `docs/00-compass.md` | **Read first:** the rules, how every request is handled, checks, delivery |
| `docs/07-status-and-next.md` | Where it stands now and **the one list** of everything planned, open, parked or dropped |
| `feedback/REPORTS.md` | Open reports (finished ones: `feedback/done/`) |
| `docs/01-product.md` | Why it exists, what it is and isn't |
| `docs/02-how-it-works.md` | What the app does today, screen by screen, with every key |
| `docs/03-design-system.md` | Colours (light and dark), type, parts, words, the Figma map and rules, module skins |
| `docs/04-architecture.md` | Folders, the module contract, data files, commands, the window |
| `docs/05-rules.md` | Layout zones, verbs, known exceptions |
| `docs/06-history.md` | How we got here, day by day, **the decision log**, and what was tried and reverted |
| `docs/08-release-check.md` | The Windows check before each release (for Chiesa) |
| `docs/reviews/` | Finished reviews, kept for their reasoning; the latest is `R10-checkpoint.md` |
| `app/CHANGELOG.md` · `app/docs/BUILD-LOG.md` | What changed per version · what each step built and how it was checked |

## Folder map
| Folder | What's in it |
|---|---|
| `docs/` | The documentation above |
| `app/` | The code (GitHub `ChiesaAfandy/chiesa-dashboard`). `npm run check` for every change, `npm run check:all` for layout or Rust, `npm run visual` for screenshots |
| `design/` | Figma exports: `screens/` (decided screens, `INDEX.md`), `system/`, `r3/`, `r4c/`, `dark/`, `wip/` |
| `feedback/` | `REPORTS.md` (open), `done/` (finished, by month), `shots/` (their pictures and videos), the 19 Nov triage |
| `references/` | Visual references (games, the paper journal, the wallpaper); not in snapshots |
| `tools/` | `doc-check.cjs` (are the docs up to date?), `land.cjs` (finish a delivery), `seed.cjs` (pack a copy for a fresh Claude workspace), the latest snapshot (`snapshots/`), the Figma bridge (`figma-bridge/`, `figma-mcp-bridge/`, and `figma-bridge-patched.zip` to share), the sample-month script, `paper-journal.tgz` (a reverted experiment) |
| `archive/` | Old docs (18 Nov), early explorations, older snapshots (`archive/snapshots/`) |
| `_to_delete/` | Safe to delete by hand: old code and delivery packages (all of it is in git) |

**Outside this folder:** the journal is `D:\Dashboard data` (open it in Obsidian); backups go to `D:\Dashboard backups`; the design is the Figma file "Chiesa Dashboard Design"; the phone stop-gap is the Pocket Journal page on claude.ai.

## How we work
- **Roles:** Claude researches, designs (Figma) and builds; Chiesa decides, tests on Windows, uses it and pushes to GitHub.
- **One chat per item** (a report batch, a fix, a feature step), sized S / M / L (compass §2); each chat ends by updating `07`.
- **The steps** (starting a chat, delivering, landing, ending, checkpoints, the Pocket Journal import) are in the "dashboard" skill; **the rules** are in the compass.
- **Scripts that refuse when something's wrong:** `app/tools/deliver.cjs` (cloud), `tools/land.cjs` and `tools/seed.cjs` (PC), `tools/doc-check.cjs`, `npm run flows` (click-through checks).

## Keeping these docs right
The rules are in `docs/00-compass.md` §12. In short:
1. **One fact, one place;** the other docs link to it. The code wins over a doc; git wins over memory.
2. **Every doc says which app version it matches**, and every delivery brings them all to the new version (updated, or checked and unchanged).
3. **`node tools/doc-check.cjs`** says which docs are behind; a delivery isn't done until it says "All docs match".
4. **Nothing is deleted:** finished docs move to `docs/reviews/` or `archive/`, finished reports to `feedback/done/`.
5. The Claude project ("Build · Personal Dashboard") keeps a current copy of only the compass and `07` under `personal-dashboard/`; its other docs are older copies. When they differ, this folder wins.
