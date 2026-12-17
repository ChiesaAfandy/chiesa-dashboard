# 0020 · Modules bring their own actions; the temporary role goes and the contract becomes 2
- 18 Dec 2026 · Accepted · Chiesa

## Context
Foundation B4.3 says each module declares its actions and the core never writes one for it. Today the core writes four (Focus's toggle, the Calendar's three through the temporary `outside-calendars` role, Close the day), and a journal line's and an outside event's right-click items are offered by hand, outside the one list, so Ctrl+K and Help don't know them (R13 G6). The G3 interview (spec `specs/2026-12-18-actions.md`) asked eight questions. Removing the temporary role is a change to the contract, and B3.4 asks for a decision.

## Options
For each question the pick first, then the others:
1. What an action says: **the full form** (name, icon, key, where, role needed, quick-menu place, words, switch, "only when") · the same without quick-menu places for modules · name and run only.
2. What moves: **all four groups** · all but Close the day.
3. A line's items: **from the one list, in Ctrl+K while a line is selected** · from the list, not in Ctrl+K · still by hand.
4. Other items: **move what exists, add nothing** · also your own events on the Calendar · also Focus sessions.
5. While open: **only "Show / Hide the Journal on the Calendar"** · all three Calendar actions · none (as today).
6. Help: **the core's groups, then one group per module** · as today.
7. Key clashes: **a test over every module's keys, keys stay wired where they are** · the test, and the core runs declared keys.
8. The temporary role: **removed, the contract raised to 2** · removed, version 1 kept as an exception.

## Decision
All eight picks above (Chiesa, 18 Dec 04.13, after a drawing of the questions and the reasons for each pick). Modules add actions through `api.actions.add`; item kinds (`line`, `outside-event`) are declared once in the core; `outside-calendars` is removed and `CONTRACT` becomes 2, with every built-in module and the Tools entry moved to it in the same pull request.

## Consequences
The build is one minor version (spec `specs/2026-12-18-actions.md`). Nothing looks different except Help's module groups and Ctrl+K's "The selected line". Two ideas go to `07`'s Later: actions on your own events on the Calendar, and the core running declared keys. Foundation B4.2–B4.4 and C4.1 get their "Checked by" lines and B3.4 its number when it's built.

## Supersedes
Nothing (B4.3 already asked for this; G2's spec marked the role temporary).

## Sources
This chat, 18 Dec; R13 G6 and §3; foundation B3.4, B4, C4.1; decision 0014.
