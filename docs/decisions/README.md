# Decisions

One file per decision since 16 Dec 2026, so the question, the options and the reason stay together (foundation step 3b; the format is MADR, trimmed). The decision log in `../06-history.md` is the index: one line per decision, newest first, with older ones still inline.

**A decision is never edited.** When one changes, a new file says what it supersedes, and the old file's status becomes "Superseded by NNNN" (or "Accepted, partly superseded by NNNN" (or "by NNNN and NNNN") when only part of it changed; the new file says which part).

**Format:**
```
# NNNN · Title
- Date · Status (Accepted / Superseded by NNNN / Accepted, partly superseded by NNNN when a new decision changes only part of it) · Decided by
## Context      why it came up, in a few lines
## Options      each option; the pick marked
## Decision     what was decided
## Consequences what changes, what it costs
## Supersedes   the old rule or decision, or "nothing"
## Sources      reviews, chats, research
```
