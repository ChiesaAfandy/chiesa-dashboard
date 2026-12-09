# Spec · The Timeline as a schedule (1.6.0)

_5 Dec 2026. Built the same day._

**The problem, in Chiesa's words (18.37):** "i was finishing japanese class at 10.10 but i forgot to register it on the journal, so i wrote down: japanese class 08.00 - 10.00 … the task didnt show up on the timeline at all … i want you to fix that so it works like a schedule timeline. even when its not done yet."

**The rule:** a line with a When (task or event) sits at its time. Once that time has passed it goes above now, ticked or not; ticking changes its mark, never its place. A range going on now shows its start above now and a quiet "ends" row below.

**Screens:** Home's Rest of today (sheet), the Timeline sheet and expanded sheet, the Timeline full page, the Book's Rest of today widget. Another day's Timeline shows its timed lines at their times too.

**Details:**
- Day so far: a past open task with a When keeps its open mark (◇), not greyed, not red.
- Rest of today (Home): a past open task with a When stays above now until ticked (as 1.5.8); a past event or a ticked task leaves it; a range going on stays until it ends.
- "ends" row: the line's words, grey, a short dash node, "ends" on the right; not for a ticked line.

**Out of scope:** blocks drawn across the line; "48 min left"; overlapping ranges side by side.

**Decisions:** start · now · end picked by Chiesa (18.37), over one row "on now" or a calendar block. No Figma board: Chiesa, 18.49 ("pretty simple and already have the reusable assets").

**Checked by:** `tests/timeline-waiting.test.ts` (7 tests), flows, screenshots of the sheet at 2.20 PM and the full page at 7.40 PM.
