# 12 · Interaction-flow review (R4d, 20 Nov 2026)

_Every main flow was walked from start to finish in the running app, with a screenshot after each step. At each step I asked the four cognitive-walkthrough questions: will you know what to do, will you see the control, will you understand it does what you want, and will you see that it worked? The Windows-only flows (Ctrl+Alt+. capture box, tray, Ctrl+Alt+H, minimise) can't be run here; Chiesa tests those._

| Flow | Steps | What I found | Done |
|---|---|---|---|
| **Capture a line on Home** (+ → type → Enter) | 3 | 1. "Call the venue tmr 15.00" kept "15.00" in the text; only a time in front made an event. 2. When the chips appeared, the words you type shrank to one letter. 3. The time chip ignored the 12/24 h setting. | A time right after the day word ("tmr 15.00") or after "at" now makes an event, as in Todoist; a price ("2.50") stays text (4 tests). The typing area keeps at least 180 px, and the chips wrap below it. The chip uses the time format. |
| **Tick a Top 3 task** (Home) | 1 | Ticking was silent, and **the previous toast's Undo stayed on screen and would have undone the tick instead of its own change**. Undo said "the last change". | Ticking shows "Done · …" with Undo. A change without a toast now removes an older Undo toast. Undo names what it took back ("Undone: Done · …"). |
| **Put a line in Top 3 / move it** | 3 (expanded sheet) | Works: hover shows the actions (Top 3, move, cancel, tag, edit), and Move to lists Tomorrow…Thu, Future. The small sheet only shows lines; you act on them in the expanded sheet or the page. | — (as designed: the small sheet is for a glance) |
| **Close the day** (21:40) | 5 | Clear: dock key → 4 steps with Keycap buttons → toast "Day closed · tomorrow's top 3 is ready", the dock key turns to "Closed", the moved Top 3 show "→ Sat 21". | — |
| **Focus** (key → Start → Pause → Stop) | 4 | Clear: the clock becomes the timer, the card shows Pause/Stop/+5, Stop returns to the start state. The "5 more minutes" tooltip could stay over the card while you type. | Tooltips now hide on any key press. |
| **Search** (Ctrl+K → type → Enter) | 3 | Finds and highlights the line, but Enter jumps all the way to the full page. | Suggestion below (S2). |
| **Change level** (sheet → Expand → Full page → Esc → Esc) | 5 | Each Esc steps back one level, as decided (E1). | — |
| **A day on the This week card** | 1 | Clicking a day opens the *expanded* Calendar, which covers the right column, the card included. Every other card opens the small sheet. | Suggestion below (S1). |

## Suggestions (both approved by Chiesa 20 Nov, built)
- **S1 · A day on the week card opens the small sheet on that day.** Today it opens the expanded Calendar. With the Journal open, the day click already links both sides; this would make the unlinked case match (card → small sheet). **Built:** `ctx.peek(module, page, date, highlight)`; the Week sheet marks the day.
- **S2 · Search: Enter opens the result in the small sheet**, and Shift+Enter opens the full page. Today Enter always goes to the full page, the heaviest jump for a quick look-up. This follows Raycast and VS Code: the light action is the default and the heavy one takes a modifier. **Built:** a day, Future, Someday or this month opens in the Journal's small sheet with the line marked; another month or an archived line still opens the full page.

## Also found by the visual pass during R4d (fixed)
- The card hover lift (a CSS transform) moved popovers inside the card off screen; hover is a shadow only now.
- Popovers, the right-click menu and tooltips were misplaced when the stage is zoomed (Windows scaling); `ui/stage.ts` converts.
