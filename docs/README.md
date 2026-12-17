# Chiesa Dashboard · start here

_The repo (`app/` in the project folder, GitHub `ChiesaAfandy/chiesa-dashboard`) is the single source of truth: code, docs, tools and the skill, with history._

## What this is
A personal dashboard that lives on the right monitor (1920 × 1080), always open, on its own or as a see-through overlay over a game; Ctrl+Alt+M brings it to the main monitor for typing. At its heart is Chiesa's bullet journal on screen: today's Top 3 and log, Month, Future, Someday, Routines and the evening ritual "Close the day". Around it: a Calendar, a Focus timer, Capture from anywhere, Search with a command palette, and Help. Light by day, dark by night. Every word is stored as plain Markdown that Obsidian can open. Built with Tauri 2 + Svelte 5 + TypeScript by Claude, from designs decided in Figma.

## Read in this order
| File | What it answers |
|---|---|
| `docs/00-compass.md` | **Read first:** how we work: how every request is handled, checks, shipping, versions, keeping the docs right |
| `docs/foundation.md` | **How the app is built and behaves:** Part A is a plain-words overview; then every rule with its number, why and its check |
| `docs/07-status-and-next.md` | Where it stands now and **the one list** of everything planned, open, parked or dropped |
| `D:\Dashboard\Reports\REPORTS.md` | Open reports (finished ones in `done\` beside it; outside git, they hold screenshots) |
| `docs/01-product.md` | Why it exists, what it is and isn't |
| `docs/02-how-it-works.md` | What the app does today, screen by screen, with every key |
| `docs/03-design-system.md` | Colours (light and dark), type, parts, words, the Figma map and rules, module skins |
| `docs/04-architecture.md` | What the code is today: folders, modules, data files, commands, the window |
| `docs/06-history.md` | How we got here, day by day, **the decision log** (the index of `docs/decisions/`), and what was tried and reverted |
| `docs/decisions/` | One file per decision since 16 Dec: the question, the options, the pick, why |
| `docs/08-release-check.md` | The Windows check before each release (for Chiesa) |
| `docs/reviews/` | Finished reviews, kept for their reasoning; the latest are `R13`–`R15` (the foundation interview) and `R16` (links between modules) |
| `CHANGELOG.md` · `docs/BUILD-LOG.md` | What changed per version · what each step built and how it was checked |

## Folder map
**In the repo** (`D:\Project\Personal Dashboard\app`, everything here has git history):
| Folder | What's in it |
|---|---|
| `src/`, `src-tauri/`, `tests/` | The code. `npm run check` for every change, `npm run check:all` for layout or Rust, `npm run visual` for screenshots |
| `docs/` | The documentation above, `reviews/`, `specs/`, `decisions/`, `archive/` (the 18 Nov docs, `05-rules` retired 17 Dec, the 16–17 Nov design index) |
| `tools/` | The checks (`flows/`, `visual-pass.cjs`, `layout-audit.cjs`), `version.cjs` (the five version files), `hooks/` (refuses pushes to `main`); `pc/`: `doc-check.cjs`, `make-sample-month.py`, `dashboard-skill.md`; the Figma bridge (`figma-bridge/`, `figma-mcp-bridge/`) |

**In the project folder, outside git** (big or private):
| Folder | What's in it |
|---|---|
| `design/` | Figma exports (`screens/`, `system/`, `r3/`, `r4c/`, `r10/`, `dark/`); Figma is the source, with its own history |
| `references/` | Visual references (games, the paper journal, the wallpaper, photos) |
| `archive/` | Early explorations, the old snapshots (`archive/snapshots/`), old tools and packages (`archive/old-tools/`) |
| `_to_delete/` | Safe to delete by hand |

**Outside the project** (13 Dec, one folder `D:\Dashboard`): the app `D:\Dashboard\App`, the journal `D:\Dashboard\Journal` (open it in Obsidian), backups `D:\Dashboard\Backups` (synced to Google Drive), reports `D:\Dashboard\Reports`. The design is the Figma file "Chiesa Dashboard Design"; the phone stop-gap is the Pocket Journal page on claude.ai.

## How we work
- **Roles:** Claude researches, designs (Figma) and builds; Chiesa decides, tests on Windows, uses it, and merges pull requests on GitHub.
- **One chat per item** (a report batch, a fix, a feature step), sized S / M / L (compass §2); each chat ends by updating `07`.
- **The steps** (starting a chat, sizing, ending, checkpoints, the Pocket Journal import) are in the "dashboard" skill; **the rules** are in the compass.
- **Shipping:** a branch and a pull request, CI on Linux and Windows, Chiesa merges, the Release workflow publishes the installer (steps in `app/CLAUDE.md`). **Scripts that refuse when something's wrong:** `npm run version`, `tools/pc/doc-check.cjs`, `npm run flows`, the pre-push hook.

## Keeping these docs right
The rules are in `docs/00-compass.md` §12. In short:
1. **One fact, one place;** the other docs link to it. The code wins over a doc; git wins over memory.
2. **A release updates only the docs its change touches** (compass §12's table); git shows when each doc last changed (no "Matches app" lines since 17 Dec).
3. **`node tools/pc/doc-check.cjs`** (in the repo) says what's out of shape; a pull request isn't ready until it says "All docs match".
4. **Nothing is deleted:** finished docs move to `docs/reviews/` or `archive/`, finished reports to `done\` beside `REPORTS.md`.
5. The Claude project ("Build · Personal Dashboard") keeps a current copy of only the compass and `07` under `personal-dashboard/` (the older copies of the other docs were deleted on 17 Dec). When they differ, this folder wins.
