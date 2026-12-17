---
paths:
  - "src-tauri/**"
---
# The Rust side
The rules are `docs/foundation.md` Part F.
- Each window may call only its own commands; `build.rs` names every app command and `capabilities.test` checks the grants. Rust owns where files go; the page never sends a path (F1).
- No browser behaviour, a strict content policy (F2). Closing never quits (F3). The tray menu is F4.
- Global keys are registered here (B4.5); `08-release-check.md` is how Chiesa checks them on Windows.
- Run `npm run check:all` (adds `cargo check` and the layout audit); CI also runs `cargo test` and clippy on Windows.
