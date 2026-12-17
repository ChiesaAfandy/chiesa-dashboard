---
paths:
  - "docs/**"
  - "CHANGELOG.md"
  - "CLAUDE.md"
---
# Writing the docs
How the docs are kept is compass §12; run `node tools/pc/doc-check.cjs` (it should print "All docs match.").
- `docs/foundation.md` holds the app's rules (what, why, checked by, was). The compass holds how we work.
- A decision is a new file in `docs/decisions/` (next number, MADR headings) plus one row in `06`'s log. Decision files and old rows are never edited; a new one supersedes them.
- `07` is the one list: exactly one item in Now.
- Reviews in `docs/reviews/` are records: leave their wording, open items go to `07`.
- Plain words for Chiesa; no version lines in docs.
