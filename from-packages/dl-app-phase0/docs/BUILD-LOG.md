# Build log
Newest first. Each entry: what was built, how it was checked, what Chiesa needs to test on Windows.

## Phase 0 · Prepare (16 Nov 2026) — waiting for the overlay test
**Built**
- Project: Tauri 2 + Svelte 5 + TypeScript + Vite (no SvelteKit), Vitest, bundled fonts.
- `src/ui/tokens.css`: every design token as a CSS variable, text-style classes.
- Overlay test screen (`src/App.svelte`) and the click-through loop (`src-tauri/src/overlay.rs`, `src/platform/overlay.ts`).
- The window is borderless, transparent, always on top and fills the side monitor (`src-tauri/src/lib.rs`).

**Checked here:** type check and UI build pass; the test screen was looked at in a browser.
**Not checked:** the Rust side could not be compiled in the build environment (it needs Windows). First compile on your PC may show an error; send it and it gets fixed.

**Your test (5 minutes)**
1. `npm install`, then `npm run tauri dev`.
2. Start Chill with You in borderless window mode on the right monitor.
3. Follow the five points on the card.
4. Report: did it compile · does the window sit on the right monitor · is the background see-through with Overlay on · do clicks on empty space reach the game · do the button and the text box work · any flicker or slowdown.

**Next:** Phase 1 (Home, file format, first command, module shell), started once the test result is in.
