# 0019 · The order reworked by dependencies: G2, the hover list, the code steps, then the design set
- 17 Dec 2026 · Accepted · Chiesa

## Context
After the hover-list spec (`specs/2026-12-17-hover-list.md`) went first in Next, Chiesa asked to rearrange the plan: the hover list right after G2, and the whole Next order looked at again. Claude sorted the steps by what each needs and grouped the Figma work so the designs are reviewed together. Checked against the steps' rows, foundation Part G, E3 and C5 before recording.

## Options
- Keep the order of 0015–0018 with the hover list first.
- **G2 → hover list → G3 → module state reset → G6 → G7 → G9 → G4 (with the inner-state row) → G8 → Focus rebuilt (G5 + G10) → G11 → M4 → Finance part 1 → part 2** (picked, 19.05).
- The hover list folded into G4.

## Decision
The order above. Why each move:
- **The hover list after G2:** G2 moves the clock to roles ("things on a date"), so the clock's code changes once; the list reads the role's items. Its Figma drawing is the first piece of the parts set (G9).
- **G7 before G4 and the Focus rebuild:** the usage report opens the evidence gate for the Focus rebuild (an L item, compass §10.6), and G4 reads it by choice for its frame (G4 is M, so no gate holds it); G7 makes the report count per page and keeps test and Claude sessions apart, so both rest on Chiesa's own use.
- **G9 before G4:** the frame and the top bar are parts of the kit (E3); drawing the set first means G4 and G8 pick from it instead of being designed twice.
- **G6 before G7 and G11:** both add services, and G6 is where the core is split into services with front doors (G1's list of core insides starts to shrink).
- Unchanged: Focus is the first module through the recipe (0016), links come before Finance (0018), Finance comes after the organizing (0017), nothing is cut. Code-only steps (G3, the reset, G6, G7) can run while Chiesa reviews Figma work.

## Consequences
`07`'s Next reordered; the hover list's row says "after G2"; foundation Part G's note gives the order. With G4 before G8, G4 brings each file it moves to 13 px (D3) and G8 adds the type-scale test and the 13 px guard over every screen; Focus moves onto the frame as it is, and is redone in the Focus rebuild. The Focus rebuild now starts on the finished kit (G9) and after G6, so foundation C5 step 2's "today's Components page until G9" no longer applies to it. G7's event log names today's tabs; when G4 moves screens onto the one frame, the frame (drawn by the core) keeps naming them, so the log stays in one place.

## Supersedes
The order in 0015 (G4 before the rest of Part G), 0016 (Focus right after G4, before G6), 0017 and 0018 (Finance after G6–G9, G11 and M4: unchanged in substance, now after the reworked order) and the hover list's place first in Next (`07`, 17 Dec 18.04). Their status: Accepted, partly superseded by 0019.

## Sources
This chat, 17 Dec, 18.10–19.05.
