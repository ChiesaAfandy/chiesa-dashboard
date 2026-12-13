# Chiesa Dashboard · start here

_Updated 21 Nov 2026 (release 1.1.0). This folder is the single source of truth for the project._

## What this is, in one paragraph
A personal dashboard that lives on the right monitor (1920 × 1080), always open, on its own or as a see-through overlay over Chill with You. At its heart is Chiesa's bullet journal, moved to the screen: today's Top 3 and log, Month, Future, Someday, Routines, and the evening ritual "Close the day". Around it sit a Calendar, a Focus timer, Capture from anywhere, Search with a command palette, and Help. Light by day, dark by night. Every word is stored as plain Markdown that Obsidian can open. Built with Tauri 2 + Svelte 5 + TypeScript, by Claude, from designs decided in Figma.

## Where things stand
**1.1.0 is tagged.** Next: build and install it on Windows, run `docs/08-release-check.md`, then a week of real use (fixes only). Details and the parking lot: `docs/07-status-and-next.md`.

## Read in this order
| # | File | What it answers |
|---|---|---|
| 0 | `docs/00-compass.md` | **Read first:** the fixed rules, how every request is handled, limits, the plan |
| 1 | `docs/01-product.md` | Why it exists, what it is and isn't, the principles |
| 2 | `docs/02-how-it-works.md` | What the app does today: Home, levels, modules, rituals, keys, settings |
| 3 | `docs/03-design-system.md` | How it looks: colours (light and dark), type, parts, words, the Figma map |
| 4 | `docs/04-architecture.md` | How it's built: folders, the module contract, data files, commands, tests |
| 5 | `docs/05-rules.md` | Layout zones, verbs, checks, known exceptions |
| 6 | `docs/06-history.md` | How we got here, day by day, and what was tried and reverted |
| 7 | `docs/07-status-and-next.md` | Where it stands, next steps, parked items, the parking lot |
| 8 | `docs/08-release-check.md` | The Windows check before each release (for Chiesa) |
| — | `docs/reviews/` | Finished reviews, kept for their reasoning: R0 review after first use, R1 decision audit, R4c review, R4c app audit, R4d flow review |
| — | `app/CHANGELOG.md` | What changed in each version |
| — | `app/docs/BUILD-LOG.md` | The build diary: what each step built and how it was tested |

## Folder map
| Folder | What's in it |
|---|---|
| `docs/` | The documentation above |
| `app/` | The code (GitHub `ChiesaAfandy/chiesa-dashboard`). Checks: `npx svelte-check --tsconfig ./tsconfig.app.json`, `npx vitest run`, `npm run audit:layout`, `npm run visual` (screenshots of 26 screens to look at) |
| `design/` | Figma exports: `screens/` (decided screens, `INDEX.md`), `system/`, `r3/`, `r4c/`, `dark/` (the dark-mode options and their draft colours), `wip/` |
| `feedback/` | `REPORTS.md` (Ctrl+Alt+/ reports with `shots/`) and the 19 Nov triage |
| `references/` | Visual references (games, the paper journal, the wallpaper); not in snapshots |
| `tools/` | `snapshots/` (checkpoint archives), the patched Figma bridges, the sample-month script, `paper-journal.tgz` (a reverted experiment) |
| `archive/` | `2026-11-18-old-docs/` (the docs before the rewrite) and `2026-11-early-explorations/` (visual directions, wireframes, the HTML prototype, the overlay experiment, early shots, Figma import prep, the 15 Nov snapshot) |
| `_to_delete/` | Safe to delete by hand: old code from the module restructure and the delivery packages Claude used to send changes (all of it is in git) |

**Outside this folder:** the journal is `D:\Dashboard data` (open it in Obsidian); backups go to `D:\Dashboard backups`; the design is the Figma file "Chiesa Dashboard Design".

## How we work
- **Roles:** Claude researches, designs (in Figma) and builds; Chiesa decides, tests on Windows and uses it.
- **Every request goes through the compass** (`docs/00-compass.md` §1): restate it as a rule, list the screens it touches, research, Figma first for anything visual, build it everywhere the rule applies, test, look at every touched screen, update the docs, say where we are in the plan.
- **Suggestions come as options** with one clear pick; a past decision can change when research shows a better way.
- **Small batches:** one change, Chiesa uses it, then the next.
- **Token-efficient:** focused sessions, one topic per chat; code stays readable.

## Keeping these docs right
1. **One fact, one place;** the other docs link to it.
2. **When something changes, update the doc in the same session** and add one line to `docs/06-history.md`.
3. **Nothing is deleted:** finished docs move to `docs/reviews/` or `archive/` with the date.
4. The Claude project (claude.ai, "Chiesa's Project") holds a copy of `docs/` under `personal-dashboard/`. When they differ, this folder wins.
