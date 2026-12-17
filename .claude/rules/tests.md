---
paths:
  - "tests/**"
  - "tools/flows/**"
---
# Tests and flows
- Guard tests hold lists of today's exceptions that only shrink: remove entries as code is fixed, never add. `guards.test` holds the layers, the module names and the core's front doors (G1); `design.test` stops text under 12 px, and the 13 px list comes with G8.
- `tests/fixtures/*.md` are byte-exact: `day-messy.md` is CRLF on purpose (`.gitattributes`).
- `npm run check` runs types and tests; `npm run flows -- <word>` runs one flow file; both start what they need.
- A fix adds or adjusts a test for the rule behind it, not just the one case.
- `tools/flows/everyday.cjs` is the everyday loop (adding and ticking lines with Undo, a routine, the month's focus and a target, Close the day with a mood): keep it passing; a change to those screens updates it.
