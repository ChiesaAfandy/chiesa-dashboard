# Chiesa Dashboard · start here

_Updated 26 Nov 2026 (1.1.1 tagged, 1.1.2 committed, in daily use). This folder is the single source of truth for the project._

## What this is
A personal dashboard that lives on the right monitor (1920 × 1080), always open, on its own or as a see-through overlay over a game; Ctrl+Alt+M brings it to the main monitor for typing. At its heart is Chiesa's bullet journal on screen: today's Top 3 and log, Month, Future, Someday, Routines and the evening ritual "Close the day". Around it: a Calendar, a Focus timer, Capture from anywhere, Search with a command palette, and Help. Light by day, dark by night. Every word is stored as plain Markdown that Obsidian can open. Built with Tauri 2 + Svelte 5 + TypeScript by Claude, from designs decided in Figma.

## Read in this order
| File | What it answers |
|---|---|
| `docs/00-compass.md` | **Read first:** the rules, how every request is handled, checks, delivery |
| `docs/07-status-and-next.md` | Where it stands and what's next |
| `feedback/REPORTS.md` | Open reports (finished ones: `feedback/done/`) |
| `docs/01-product.md` | Why it exists, what it is and isn't |
| `docs/02-how-it-works.md` | What the app does today, screen by screen, with every key |
| `docs/03-design-system.md` | Colours (light and dark), type, parts, words, the Figma map and rules, module skins |
| `docs/04-architecture.md` | Folders, the module contract, data files, commands, the window |
| `docs/05-rules.md` | Layout zones, verbs, known exceptions |
| `docs/06-history.md` | How we got here, day by day, and what was tried and reverted |
| `docs/08-release-check.md` | The Windows check before each release (for Chiesa) |
| `docs/reviews/` | Finished reviews, kept for their reasoning |
| `app/CHANGELOG.md` · `app/docs/BUILD-LOG.md` | What changed per version · what each step built and how it was checked |

## Folder map
| Folder | What's in it |
|---|---|
| `docs/` | The documentation above |
| `app/` | The code (GitHub `ChiesaAfandy/chiesa-dashboard`). `npm run check` for every change, `npm run check:all` for layout or Rust, `npm run visual` for screenshots |
| `design/` | Figma exports: `screens/` (decided screens, `INDEX.md`), `system/`, `r3/`, `r4c/`, `dark/`, `wip/` |
| `feedback/` | `REPORTS.md` (open), `done/` (finished, by month), `shots/` (their pictures and videos), the 19 Nov triage |
| `references/` | Visual references (games, the paper journal, the wallpaper); not in snapshots |
| `tools/` | The latest snapshot, the Figma bridge (`figma-bridge/`, `figma-mcp-bridge/`, and `figma-bridge-patched.zip` to share), the sample-month script, `paper-journal.tgz` (a reverted experiment) |
| `archive/` | Old docs (18 Nov), early explorations, older snapshots |
| `_to_delete/` | Safe to delete by hand: old code and delivery packages (all of it is in git) |

**Outside this folder:** the journal is `D:\Dashboard data` (open it in Obsidian); backups go to `D:\Dashboard backups`; the design is the Figma file "Chiesa Dashboard Design"; the phone stop-gap is the Pocket Journal page on claude.ai.

## How we work
- **Roles:** Claude researches, designs (Figma) and builds; Chiesa decides, tests on Windows, uses it and pushes to GitHub.
- **Fast sessions:** one topic per chat, 3–5 reports or one feature per batch; a session reads only the compass, `07` and the open reports (compass §1).
- **Every request goes through the compass** (§2): a rule, not a one-screen fix; options with a clear pick; Figma first for new things to look at; screenshots of every touched screen before delivery.
- **A past decision can change** when research shows a better way.

## Keeping these docs right
1. **One fact, one place;** the other docs link to it.
2. **When something changes, update the doc in the same session** and add a line to `docs/06-history.md`.
3. **Nothing is deleted:** finished docs move to `docs/reviews/` or `archive/`, finished reports to `feedback/done/`.
4. The Claude project ("Chiesa's Project") holds a copy of `docs/` under `personal-dashboard/`. When they differ, this folder wins.
