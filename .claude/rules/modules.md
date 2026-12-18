---
paths:
  - "src/modules/**"
---
# Working in a module
The rules are `docs/foundation.md` Part C; these are the ones most often broken.
- A module imports only `core/`, `ui/`, `kit/` and its own folder, never another module (C1.2, `modules.test`). `ctx.view` is read-only; change state through verbs.
- The data belongs to the core (B2.1): read and write through core services, never your own file paths.
- A module fills roles, it isn't named by others (B3): nothing outside `src/modules/` may name it (B1.2; `guards.test` holds today's list, which only shrinks); enter the core only by its front doors, a file directly in `core/` (B1.3, `guards.test`).
- The core draws the frame and the top bar (C3); a module brings its body and its skin (accent, motif, one hero element).
- The same pages in the same order at every level; moving between levels zooms, never navigates (C2.2–C2.3).
- Actions: from anywhere → the command list (Ctrl+K); on one item → its right-click (after Report this…, which stays first; then the quick menu's commands); the rest stays inside (B4.4, decision 0014).
- File-level state (a `let` or a store outside a component) is reset by the module's own setup, first, in one place (`reset.ts` or its state file), and `modules.test` checks it starts clean the second time (C1.4). Live data read from disk is emptied and read again there, not dropped.
- A new module follows the recipe in C5: spec, Figma from the kit, file format and round-trip test, then the build.
