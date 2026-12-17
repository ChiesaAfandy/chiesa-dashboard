# 0016 · Focus is the first module through the recipe, Finance second
- 17 Dec 2026 · Accepted, partly superseded by 0017 and 0019 · Chiesa

## Context
Decision 0015 made Finance the first module through the new-module recipe (foundation C5): its spec and Figma after G3, its build after G4. Before G1 started, Chiesa changed which module goes first. Focus is smaller, already exists so the new version can be compared with the old one, and rebuilding it tests swapping one module for another (C1.4, roles B3), which Finance doesn't. Finance still tests new data (a file format, three owners), so it stays, one step later.

## Options
- Keep 0015: Finance first through the recipe, Focus's engine move (G5) and audit (G10) later.
- **Focus first: after G4, Focus is rebuilt through the recipe (G5 and G10 together), then Finance, then G6–G9** (picked).
- Both at once: Focus and Finance side by side after G4.

## Decision
The order is G1 guards → G2 roles → G3 actions → module state reset → G4 one frame (with the screen's inner state row) → **Focus rebuilt through the recipe** (G5 the engine into the module and G10 the levels audit, as one L item, on G4's frame; the new Focus is built so Chiesa can compare it with the old one) → **Finance part 1** (research, interview, spec, Figma), using what the Focus rebuild taught → **Finance part 2** (the build, sample data only, every L gate) → G6–G9 → M4. Nothing is cut. Everything else in 0015 stands (G1's checks cover the everyday loop first, the usage report reads the whole history, G7 marks test sessions, the review stays on every pull request, the kit is today's Components page until G9).

## Consequences
`07` reordered: G5 and G10 become one row after G4, Finance part 1 moves from before G4 to after the Focus rebuild (so it no longer runs beside G4), Finance part 2 follows it. The Focus rebuild is an L item, so it gets what every L item gets (research and a review in `docs/reviews/`, compass §2) and the L gates: a checkpoint, the evidence gate (the second usage report, around 30 Dec, read with Chiesa), the Windows gate and a fresh reviewer against its spec. Foundation Part G's note names Focus as the first module through the recipe. How the old and new Focus are compared (side by side through the "a timer" role, or one swapped for the other) is settled in the Focus spec's interview; the old one isn't removed before Chiesa picks.

## Supersedes
Decision 0015's order only: Finance as the first module through the recipe, Finance part 1 before G4, and G5 and G10 as separate rows after Finance (0015's status: Accepted, partly superseded by 0016).

## Sources
This chat, 17 Dec, 14.34.
