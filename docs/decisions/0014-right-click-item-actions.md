# 0014 · Right-click shows the item's own actions plus the common commands
- 17 Dec 2026 · Accepted · Chiesa

## Context
An old rule (R-clear, `02` "A line") said right-click lists every action by name, so the tooltip can stay short. Foundation B4.4 said right-click shows only what you'd do to the item under the mouse. Chiesa had not chosen between them.

## Options
**A: the item's own actions plus the common commands** (picked) · B: right-click keeps listing everything.

## Decision
Right-clicking an item shows its own actions first (for a line: done, priority, when, move…, each with its key), then the common commands from the quick menu (Report this…, Capture, Search, Compact, Settings, Help). Right-click on empty space shows only the common commands. Finding any action by name is Ctrl+K's job.

## Consequences
Foundation B4.4 wording; `02` "A line" no longer says "right-click lists everything". The tooltip still names each icon's action with its key. Built with the declared actions (G3).

## Supersedes
R-clear's "right-click lists everything" (`02`, 1.3.1)

## Sources
This chat, 17 Dec (PR #19 question)
