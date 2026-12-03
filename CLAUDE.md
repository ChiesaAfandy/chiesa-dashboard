# Chiesa Dashboard: read first

Read **`../docs/00-compass.md`** (the rules and how to work) and **`../docs/07-status-and-next.md`** (where it stands) before changing anything. Open reports: `../feedback/REPORTS.md`. What's built is in git (`git log`, `CHANGELOG.md`); when memory or a summary disagrees, git wins. Docs rules: compass §12, `node ../tools/doc-check.cjs`.

In one breath:
- Surfaces have four kinds (light, pinned, modal, page): `src/core/rules/surfaces.ts`. A new surface picks a kind and gets a test.
- Modules change the screen only through verbs (`ctx.view` is read-only) and data only through commands (with Undo). Modules import only `core/`, `ui/`, `kit/` and their own folder.
- Tokens only, shared parts only, Phosphor icons only, nothing under 12 px, no instruction text on screens.
- Checks: `npm run check` (types + tests, about 30 s) for every change; `npm run check:all` (adds the layout check and `cargo check`, about 6 min) when layout or Rust changed; `npm run visual -- --only <scenes>` and look at every touched screen.
