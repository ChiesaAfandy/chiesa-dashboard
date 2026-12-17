---
paths:
  - "src/core/**"
  - "src/state/**"
  - "src/platform/**"
  - "src/boot.svelte.ts"
  - "src/App.svelte"
---
# The core
The rules are `docs/foundation.md` Part B; the code map is `docs/04-architecture.md`.
- Layers: parts ← services ← shell ← modules; a lower layer never imports a higher one (B1; `modules.test` checks the modules side, the layer guards come with G1).
- The core owns the data contracts and the files (B2.1); modules are views on it. A contract change is versioned (B3.4) and gets a test.
- The core never names a module: it asks for a role (B3).
- Every surface is one of four kinds, and the kind decides how it closes (B6.1–B6.2, `core/rules/surfaces.ts`).
- One rank table for the pill (`core/rules/ranks.ts`, B5.6); one command list for the three doors (B4.1).
- Changing a rule is on purpose: a decision file, the foundation updated, the test changed (C6.2).
