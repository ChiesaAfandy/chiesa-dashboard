---
paths:
  - "src/**/*.svelte"
  - "src/ui/**"
  - "src/kit/**"
  - "**/*.css"
---
# Anything on screen
The rules are `docs/foundation.md` Part D; the look itself is `docs/03-design-system.md`.
- Tokens only, no raw colours (D1); type sizes only from the scale (D2); nothing new under 13 px (D3; `design.test` still stops only under 12 until G8).
- Phosphor icons through `ui/Icon`, journal marks through `ui/Mark`, never text characters (D8, `design.test`).
- Only the app's own tooltip (D9); no instruction text on screens, Help holds it (D12); words come from the spec (D13).
- Shared parts only: anything clickable is a shared part (D14). Nothing appears only on hover (B5.8).
- A trigger that toggles a sheet carries `data-module`, so light dismiss doesn't close it first.
- Positions come from the `--zone-…` variables; the numbers live only in `core/rules/layout.ts` (B5.1).
- Check with `npm run visual -- --only <scenes> --audit` and look at the pictures before saying it's done.
