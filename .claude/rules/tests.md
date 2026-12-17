---
paths:
  - "tests/**"
  - "tools/flows/**"
---
# Tests and flows
- Guard tests hold lists of today's exceptions that only shrink: remove entries as code is fixed, never add. Today `design.test` stops text under 12 px; the 13 px list and the layer and module-name guards come with G1 and G8.
- `tests/fixtures/*.md` are byte-exact: `day-messy.md` is CRLF on purpose (`.gitattributes`).
- `npm run check` runs types and tests; `npm run flows -- <word>` runs one flow file; both start what they need.
- A fix adds or adjusts a test for the rule behind it, not just the one case.
