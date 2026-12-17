# 0004 · Modules fill roles, not names
- 16 Dec 2026 · Accepted · Chiesa

## Context
About 44 places outside `modules/` name a module, so none can be replaced.

## Options
Keep naming modules · **roles** (picked).

## Decision
The core and modules ask for a role (the calendar view, the day page, a timer, things on a date, today's tasks, what's next), never a module by name. Roles are "one at a time" (a default, a "Used for…" choice when two fill it) or "many at once" (all add, each marked with its module). The contract has a version.

## Consequences
Foundation B1.2, B3; work G1–G2.

## Supersedes
`05` §4 "Open a day" (names the Journal and the Calendar) and the verbs that take a module id, once roles exist

## Sources
R13 G5; R14 §3
