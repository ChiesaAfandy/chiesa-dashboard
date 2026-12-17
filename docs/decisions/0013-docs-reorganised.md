# 0013 · The docs reorganised around the foundation
- 17 Dec 2026 · Accepted · Chiesa ("lets go then")

## Context
After the foundation was written (step 3a), the same rules still sat in the compass, `05`, `03` and `04`, and every doc carried a "Matches app" line that changed on every release.

## Options
Keep both copies until later · **one home per rule now** (picked, step 3b as planned in 0009).

## Decision
The compass keeps how we work; `05` is retired to `docs/archive/` with a note saying where each section went; `03` and `04` keep values and the code's description and point to the foundation for rules; decisions are files in this folder; no "Matches app" lines; the doc check skips paths kept outside git where that folder isn't present. The 13 Dec "independent review on every pull request" also supersedes the 5 Dec "fresh reviewer only at checkpoints and for L work".

## Consequences
One rule, one place; a release no longer touches every doc; "All docs match" is reachable. The stale claude.ai project copies are deleted (only the compass and `07` stay).

## Supersedes
4 Dec "every doc says which app version it matches"; 5 Dec "a fresh reviewer only at checkpoints and for L work"

## Sources
R14 §5, R15; pull request #19
