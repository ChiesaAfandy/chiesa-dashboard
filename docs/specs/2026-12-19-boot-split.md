# G6 · boot split (spec for 1.18.0)

_19 Dec 2026 · M · nothing new to look at, so no Figma; Chiesa picked a short plan and the build in the same chat (18–19 Dec). Foundation B1.3, G6; the 13 Dec audit's M3._

## The problem (Chiesa's words)
The start-up file (`boot.svelte.ts`, ~730 lines) does eight jobs. Chiesa, 18 Dec, on the picture of the split: "Yes, as in the picture"; on the front doors: "Yes, in this version"; on when: "Short plan, build now".

## The rules
1. **One job per file.** `boot.svelte.ts` only starts the app (finds the journal folder, starts the services in order, shows the first screen). Every other job it does today moves to its own file:

   | Job | New home | Layer |
   |---|---|---|
   | Which modules are on, finding a page, the roles board, the modules' background jobs | `state/modules.svelte.ts` | services |
   | The journal on screen: the storage, opening today, reloading changed files, reloading after a restore | `state/journal.svelte.ts` | services |
   | Changes and the log: the command registry, `run`, the action log (where G7 starts) | `state/commands.svelte.ts` | services |
   | Moving between pages: open, close, full page, peek, levels, linked days, Compact's sheet → full page, the morph | `features/shell/navigate.svelte.ts` | shell |
   | Settings actions: backup, restore and its Undo, updates and Restart, another folder, delete everything | `features/shell/settingsActions.ts` | shell |
   | Messages from Windows: tray, hidden, Compact key, clicks behind, the Capture and Report windows | `features/shell/listeners.ts` | shell |
   | What modules get: the PageContext put together from the pieces above | `features/shell/context.svelte.ts` | shell |

   The services never import the shell (B1.1): the modules' background jobs get the PageContext handed to them at start (`useContext`), not imported.
2. **Nothing else imports `boot`** except `main.ts`/`App.svelte` for `boot()` and `ChooseVault` for `chooseVault`/`vaultCheck`; the 18 files that import it today import from the new homes.
3. **The core's front doors (B1.3).** `core/format`, `core/commands` and `core/rules` each get an `index.ts`; modules import only those (or a file directly in `core/`). `guards.test`'s list of 17 core insides that modules reach goes to empty.
4. **The core stops naming modules where boot did (B1.2, B3.1).** "Focus keeps its sheet and smaller levels in Compact" becomes "the module that fills *the timer* keeps them" (`role('timer')?.module`), until the Focus rebuild (G10) redoes its levels; the report text's fallback for a full page with no module asks *the day page* role. The month's `focus` field (a different word spelled the same) moves with `intentionFor` into `context.svelte.ts`, so its count of 1 moves with it: boot's 4 leave the list and one entry of 1 takes its place (36 → 33).
5. **No behaviour change:** no new role, slot, setting, word or screen; the module contract stays 2.

## Words on screen
None change.

## Screens it touches
None visibly. Every screen goes through the moved code, so all are checked by `flows` and the pixel compare below.

## Out of scope
- The dates service and the event log (G7); the links index and file watcher (G11); regrouping `core/rules` by service (with G7).
- Turning the PageContext's members into separate services modules import (they keep getting `ctx`).

## How it's checked
- After every commit: `npm run check` and `npm run flows` pass; the app starts.
- `guards.test`: the core-insides list empty; boot's module names gone; no new upward import.
- Visual: `npm run visual -- --only home,settings` on main and on the branch, compared pixel by pixel.

## Commit order (each leaves the app working)
1. The front doors (rule 3).
2. `state/modules.svelte.ts`.
3. `state/journal.svelte.ts`.
4. `state/commands.svelte.ts`.
5. `features/shell/navigate.svelte.ts` (with rule 4's roles).
6. `features/shell/settingsActions.ts`.
7. `features/shell/listeners.ts`.
8. `features/shell/context.svelte.ts`; `boot` is start-up only; importers moved.
9. Write-up and version 1.18.0.

## Decisions
- 18 Dec: split by job as in the picture; three front doors in this version; build in this chat from this short spec (Chiesa).
- 18 Dec: module names in boot become role asks (Claude's pick, invisible; Chiesa left it to Claude).
