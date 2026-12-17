# What's behind a count: the hover list (spec for the next minor version)

_17 Dec 2026 · M · built in a fresh chat and checked against this page. Figma: drawn first in that chat (Chiesa picked option 1 on 17 Dec; the look still gets his pick in Figma before code, compass §9)._

## The problem (Chiesa's words)
17 Dec 18.01, after 1.13.2 made a clash on the clock one hover target: "i dont like how it just say 2 planned, like what planned it didnt give any detail. let me know what each are, maybe even for example if there is 5 let me find a ways to check it at a glance without opening the calendar or journal". 18.04: "lets go with one right away now".

## Why (research)
A tooltip is one short line (NN/g; foundation D9). A preview of several items on hover is a hover card (Google Calendar's event preview, GitHub's hover cards): it shows on hover or keyboard focus, holds a few rows, and closes when the pointer leaves. The full list stays one click away.

## The rules
1. **A count never stands alone:** wherever the app sums things up as a number ("2 planned", a day's "3"), hovering it or reaching it with the keyboard shows what they are, there, without opening a page. (Goes into `foundation.md` as a new rule in Part D, with its check, in the build pull request.)
2. **The hover list** is a light surface (foundation B6): it opens after the tooltip's delay on hover, at once on keyboard focus; it closes when the pointer leaves the thing and the list, on Esc, or on any press elsewhere. Moving the pointer from the thing into the list keeps it open.
3. **Up to 5 rows,** in time order: the time (or "All day"), the name, and the tag's colour (an outside calendar's colour and name for outside events). More than 5: the 5 soonest, then a last row "+N more". Nothing in the list is clickable; a click on the thing does what it does today (the clock opens the Calendar, a day on This week opens that day).
4. **One shared part** (`ui/`), used by every count that has one, so the clock and This week look and behave the same (foundation D14).
5. A single item keeps today's one-line name (the clock already names it); the list is only for two or more.

## Words on screen
| Where | Words | Why these |
| --- | --- | --- |
| Hover list · head (clock clash) | "14.00 · 2 planned" | today's words, kept as the head |
| Hover list · head (This week day) | "Thu 18 Dec · 3 planned" | the day as This week writes it, plus the same count words |
| Hover list · a row | "14.00  Call with the florist" | time, then the name as written in the journal |
| Hover list · an all-day row | "All day  Holiday name" | the Calendar's word for it |
| Hover list · an outside row | "13.00  Team sync · Outlook" | the outside calendar's name, as the clock names a single outside event today |
| Hover list · overflow | "+2 more" | short; the click opens the full list |

## Screens it touches
- **Home · the clock:** a clash group (two or more at the same time) shows the list beside the clock instead of only "14.00 · 2 planned" under the time.
- **Home · This week card:** a day's count shows the list of that day's own planned items (today the number's tip says only "3 planned"; outside events stay out, as the count leaves them out).
- **Checked, no change expected:** the Calendar's Month view, where the picked day already lists everything; the clock's moments (reminders and Close the day at one minute), already named in full.

## Out of scope
- Ticking or editing from the list (it's a preview; the click opens the place to act).
- Counts elsewhere (none found on 17 Dec besides these two; the build chat greps for "planned" and any other count before building).
- The Focus card and the pill.

## How it's checked
- Tests: the list's rows from a clash group and from a day (order, 5 + "+N more", outside names, all-day); a guard that a count's element on Home has a hover list.
- Flows: hover a clash on the clock → the list shows both names; Tab to a day on This week → the list shows; Esc closes it; a click still opens the Calendar / the day.
- Visual pass: `npm run visual -- --only home --audit` (no new A–E findings, text ≥ 13 px), light and dark.
- Windows (`08`): hover the clock's overlap on the side monitor; the list sits beside the clock, inside the screen.

## Decisions
- 17 Dec: option 1 (a hover list, up to 5 rows, then "+N more") over naming the items in the one-line tip (unreadable past two or three) or writing names on the clock face (crowds the calm Home). Chiesa, 18.04.
- 17 Dec: it covers every count, not only the clock (compass §2.1, "a rule, not a screen"): the clock and This week today.
