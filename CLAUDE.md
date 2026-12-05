# Chiesa Dashboard

Read `../docs/00-compass.md` (the rules) and `../docs/07-status-and-next.md` (the state and the one list); the steps are in the "dashboard" skill. Git is the record of what's built.

- Check: `npm run check` (types + tests) · `npm run flows` (click-through checks; `-- <word>` for one file) · `npm run check:all` when layout or Rust changed · `npm run visual -- --only <scenes>` for anything visible.
- Deliver: `node tools/deliver.cjs <patch|minor|major|none> -m "<message>"`; it bumps the version, checks, commits and packs.
- Gotchas: modules import only `core/`, `ui/`, `kit/` and their own folder; `ctx.view` is read-only (verbs only); tokens and Phosphor icons only; nothing under 12 px; no instruction text on screens; a trigger that toggles a sheet carries `data-module` so light dismiss doesn't close it first.
