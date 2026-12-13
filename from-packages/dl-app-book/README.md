# Chiesa Dashboard (app)

The code for the dashboard. The plan and the design live one folder up:
`12-architecture.md` (how it is built), `13-roadmap.md` (phases), `11-build-handoff.md` (what every screen does),
`10-design-system.md` (tokens and components).

## Run it (Windows)
One-time setup:
1. Install **Rust**: https://rustup.rs (run `rustup-init.exe`, accept the defaults).
2. Install **Microsoft C++ Build Tools**: https://visualstudio.microsoft.com/visual-cpp-build-tools/ and tick "Desktop development with C++".
3. Node 20 or newer (`node -v`).

Then, in this folder:
```
npm install
npm run tauri dev
```
The first start compiles the Rust side and takes a few minutes. Later starts take seconds.

| Command | What it does |
|---|---|
| `npm run tauri dev` | the real app, with live reload |
| `npm run dev` | only the UI, in a browser at http://localhost:5173 (no window features) |
| `npm test` | the automatic tests |
| `npm run check` | type and Svelte checks |
| `npm run tauri build` | makes the installer |

## Where things are
```
src-tauri/        Rust side: the window, overlay click-through, tray, shortcuts (small on purpose)
src/
  core/           journal logic in plain TypeScript: file format, rules, commands (no UI, fully tested)
  platform/       the only folder that talks to Tauri
  state/          what the app remembers while it runs
  ui/             design tokens and basic components
  journal/        parts shared by journal pages (rows, the open line)
  modules/        one folder per Home-menu item (journal, calendar, focus)
  features/       the shell: Home, search, capture, settings
tests/            tests and example files
docs/BUILD-LOG.md what is done, what is next, what you need to test by hand
```
Folders appear as their phase is built; `docs/BUILD-LOG.md` says where we are.
