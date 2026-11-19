# Chiesa Dashboard: read first

Before adding or changing anything here, read **`../docs/00-compass.md`** (the project folder's compass) and follow its intake steps (§1):
restate the request as a rule, list every screen it touches, ask when unclear, Figma first for design, build it everywhere the rule applies, test, update the docs, and say where we are in the restructure plan (§10).

Key rules in one breath:
- Surfaces have four kinds (light, pinned, modal, page): `src/core/rules/surfaces.ts`. A new surface picks a kind and gets a test.
- Modules change the screen only through verbs; `ctx.view` is read-only. Data changes only through commands (with Undo).
- No permanent hint text; tokens only; every clickable thing is a shared component (from R2).
- Checks before delivery: `npx svelte-check --tsconfig ./tsconfig.app.json --threshold warning`, `npx vitest run`, `npm run audit:layout`, `cargo check` in `src-tauri`.
