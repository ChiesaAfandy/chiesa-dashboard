# Chiesa Dashboard · start here

_Rewritten 18 Nov 2026. This folder is the single source of truth for the project. Everything older lives, untouched, in `archive/2026-11-18-old-docs/`._

## What this is, in one paragraph
A personal dashboard that lives on the right monitor (1920 × 1080), always open, on its own or as a see-through overlay over Chill with You. At its heart is Chiesa's bullet journal, moved to the screen: today's Top 3 and log, Month, Future, Someday, Routines, and the evening ritual "Close the day". Around it sit a Calendar, a Focus timer, Capture from anywhere, and Search. Every word is stored as plain Markdown that Obsidian can open. It is built with Tauri 2 + Svelte 5 + TypeScript, by Claude, from designs drawn in Figma first.

## Where things stand (18 Nov 2026)
- **v1 is built** (Phases 0–5, 16–17 Nov), plus a day of revisions (17 Nov): modules, Calendar v2, Focus v2, the main clock, the two-sided Home, the layout rules.
- **Not done yet:** build and install v1.0 with the installer, then **Phase 6: live with it** (2–3 weeks, fixes only).
- Details: `docs/07-status-and-next.md`.

## Read in this order
| # | File | What it answers |
|---|---|---|
| 1 | `docs/01-product.md` | Why it exists, what it is and isn't, the principles every decision is checked against |
| 2 | `docs/02-how-it-works.md` | What the app does today: Home, the four levels, every module, rituals, keys, settings |
| 3 | `docs/03-design-system.md` | How it looks: colours, type, sizes, materials, components, words, where the Figma screens are |
| 4 | `docs/04-architecture.md` | How it's built: folders, the module contract, data files, commands, safety, tests |
| 5 | `docs/05-rules.md` | The rules that keep new modules from fighting: layout zones, verbs, checks, known exceptions |
| 6 | `docs/06-history.md` | How we got here, day by day: every important decision and every reverted experiment |
| 0 | `docs/00-compass.md` | **Read first:** the fixed rules, intake steps, limits and where we are in the plan |
| 7 | `docs/07-status-and-next.md` | What's done, what's open, the parking lot, the next steps |
| 8 | `docs/08-review.md` | Review after first use: best practice, root causes, the restructure plan (R0–R6) and decisions D1–D4 |
| 9 | `docs/09-decision-audit.md` | Every decision checked against research: keep / adjust / rethink, and where it lands in the plan |

`app/docs/BUILD-LOG.md` stays as the detailed build diary (what each phase built and how it was tested).

## Folder map
| Folder | What's in it |
|---|---|
| `docs/` | The documentation above (the only docs that are current) |
| `app/` | The code (also on GitHub as `ChiesaAfandy/chiesa-dashboard`) |
| `app/docs/BUILD-LOG.md` | Build diary, newest first |
| `app/tools/layout-audit.cjs` | Checks Home for overlaps (`npm run audit:layout`) |
| `app/vault-template/` | An example journal folder |
| `design/screens/` | Every decided Figma screen as a PNG (001–134), indexed in `design/INDEX.md` |
| `design/screens/_rejected/` | Screens that were built and then rejected (135–137) |
| `design/system/` | Design-system sheets exported from Figma |
| `references/`, `prep/figma-import/` | Visual references (games, ChatGPT mockups, the paper journal) |
| `visual/`, `wireframes/`, `prototype/`, `experiments/`, `snapshots/`, `shots/` | Early explorations (11–15 Nov), kept as history |
| `tools/` | Delivery packages, snapshots, the patched Figma bridge |
| `_to_delete/` | Old code files replaced during the module restructure; safe to delete by hand |
| `archive/` | Old documents, kept as they were |

**Outside this folder:** the journal itself is `D:\Dashboard data` (open it in Obsidian), backups go to `D:\Dashboard backups`, and the design is the Figma file "Chiesa Dashboard Design".

## How we work
- **Roles:** Claude designs (in Figma) and builds everything; Chiesa decides, tests on Windows and uses it.
- **Design first:** anything that changes how a screen looks is drawn in Figma before it's built. Small fixes don't need a drawing.
- **Suggestions come as options:** concrete examples, what differs, and one clear recommendation.
- **Before a build phase:** a final check and a short discussion (suggestions, criticism) so the base is solid.
- **Token-efficient:** Chiesa's AI usage is limited, so work comes in focused sessions, one topic per chat.
- **Code stays readable** for Chiesa, without being dumbed down.

## Keeping these docs right (the rule that was missing)
1. **One fact, one place.** Each fact lives in exactly one of the seven docs; the others link to it.
2. **When something changes, update the doc in the same session**, and add one line to `docs/06-history.md`.
3. **Nothing is deleted:** superseded docs move to `archive/` with the date.
4. The Claude project (claude.ai, "Chiesa's Project") holds a copy of `docs/`. When they differ, this folder wins.
