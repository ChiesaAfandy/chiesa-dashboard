# Chiesa Dashboard: read first

Before adding or changing anything here, read **`../docs/00-compass.md`** (the project folder's compass) and follow its intake steps (§1):
restate the request as a rule, list every screen it touches, ask when unclear, Figma first for design, build it everywhere the rule applies, test, update the docs, and say where we are in the restructure plan (§10).

Key rules in one breath:
- Surfaces have four kinds (light, pinned, modal, page): `src/core/rules/surfaces.ts`. A new surface picks a kind and gets a test.
- Modules change the screen only through verbs; `ctx.view` is read-only. Data changes only through commands (with Undo).
- No permanent hint text; tokens only; every clickable thing is a shared component (from R2).
- **Professional app rules (compass §11):** permissions per window with a test, no browser behaviour, CSP on, close hides, tray per Windows, scaled to any monitor, Shown / Stepped back / Hidden, Phosphor icons only, type ≥ 12 px (white on sky stays, Chiesa 20 Nov), one word one action, Tooltip part, keyboard for everything.
- Checks before delivery: `npx svelte-check --tsconfig ./tsconfig.app.json --threshold warning`, `npx vitest run`, `npm run audit:layout`, `cargo check` in `src-tauri`, then `npm run visual` and look at every touched screen.
