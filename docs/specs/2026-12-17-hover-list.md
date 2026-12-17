# What's behind a count: the hover list (spec for the minor version after G2)

_17 Dec 2026 · M · built in a fresh chat and checked against this page. Figma: the board "HL · Hover list · how it looks" on page 3 · Screens · decided, picked by Chiesa on 17 Dec (the look below, rule 7)._

## The problem (Chiesa's words)
17 Dec 18.01, after 1.13.2 made a clash on the clock one hover target: "i dont like how it just say 2 planned, like what planned it didnt give any detail. let me know what each are, maybe even for example if there is 5 let me find a ways to check it at a glance without opening the calendar or journal". 18.04: "lets go with one right away now".

## Why (research)
A tooltip is one short line (NN/g; foundation D9). A preview of several items on hover is a hover card (Google Calendar's event preview, GitHub's hover cards): it shows on hover or keyboard focus, holds a few rows, and closes when the pointer leaves. The full list stays one click away.

## The rules
1. **A count never stands alone on Home:** where Home sums things up as a number ("14.00 · 2 planned" on the clock, a day's "3" on This week), hovering it shows what they are, there, without opening a page. (Goes into `foundation.md` Part D as a new rule, with its check, in the build pull request.)
2. **The hover list is the tooltip's long form** (foundation D9), not a new surface (B6.2 allows no fifth kind): like the tooltip it takes no focus, isn't in the Esc or stacking order, and hides when the pointer leaves the thing, on any key or on any press. Nothing in it is clickable; a click on the thing does what it does today (the clock opens the Calendar, a day on This week opens that day).
3. **When it shows:** on the clock, at once on pointer enter, as the clock's "14.00 · 2 planned" line does today (the clock's marks aren't keyboard stops, as today; by keyboard the Calendar is one press away). On This week, after the tooltip's usual delay on hover and at once when a day gets keyboard focus; there the list replaces the day's "Open Thu 18 Dec" tip (the button keeps that as its spoken name).
4. **Up to 5 rows,** timed ones first in time order, then to-dos: the time (or "to do", the Calendar's word for a day's untimed task), the name, and the tag's colour; on the clock an outside event shows its calendar's colour and name. More than 5: the first 5, then a last row "+N more".
5. **Where only a number shows, the list shows from one item** (This week); **where one thing is already named, it keeps its name** (a single item on the clock, as today).
6. **One shared part** (`ui/`), used by both, so they look and behave the same (foundation D14).
7. **The look (Figma pick, 17 Dec):** a head band in sky with the words in white, bold, with a thin deep-sky edge (foundation D4's white-on-sky exception), the same in both themes; under it the rows on the theme's own body: white with a thin sky edge in light mode, the tooltip's navy (`--fill-strong`, which stays navy in dark) in dark mode. Rows 13 px, the head 14 px extra bold (as drawn and picked; D4 gives no size for "never small", so the picked board is the measure); the tag's colour as a small diamond (an outside calendar's as a thin bar), with a thin white edge on navy; corners and shadow as the tooltip's. In code: theme tokens only, no raw colours (foundation D1).

## Words on screen
| Where | Words | Why these |
| --- | --- | --- |
| Hover list · head (clock clash) | "14.00 · 2 planned" | today's words, kept as the head |
| Hover list · head (This week day) | "Thu 18 Dec · 3 planned" (one item: "1 planned") | the day as This week writes it, with today's count words |
| Hover list · a timed row | "14.00  Call with the florist" | time, then the name as written in the journal |
| Hover list · a to-do row (This week) | "to do  Buy vitamins" | the Calendar's word for an untimed task (`WeekColumns`) |
| Hover list · an outside row (clock) | "13.00  Team sync · Outlook" | as the clock names a single outside event today |
| Hover list · overflow | "+2 more" | short; the click opens the full list |

## Screens it touches
- **Home · the clock:** a clash group (two or more at the same time) shows the list beside the clock instead of only "14.00 · 2 planned" under the time. Timed items only, as the clock draws only those.
- **Home · This week card:** a day's count shows the list of that day's own items (journal events, timed tasks and to-dos; outside events stay out, as the count leaves them out).

## Out of scope (other counts; a row in `07`'s list, Later)
- This week's header total ("12 planned" for the week) and the dock's "N open".
- The Calendar's own counts: WeekHours' clash block "3 planned", Month's "+n more" and outside-calendar groups, the "planned" totals in Agenda and Month full. The Calendar is already the full view where a click lists everything; whether these get the list is decided after Home's version is in use.
- Ticking or editing from the list (it's a preview; the click opens the place to act). The Focus card and the pill.

## How it's checked
- Tests: the list's rows from a clash group and from a day (timed first in time order, then to-dos; 5 then "+N more"; outside names on the clock only).
- Flows: hover a clash on the clock → the list shows both names at once; hover a day on This week → after the delay its list shows (a day with one to-do shows "1 planned" and "to do  …"); Tab to a day → the list shows at once, any key hides it; a click still opens the Calendar / the day.
- Visual pass: `npm run visual -- --only home --audit` (no new A–E findings, text ≥ 13 px), light and dark.
- Windows (`08`): hover the clock's overlap on the side monitor; the list sits beside the clock, inside the screen.

## Decisions
- 17 Dec: option 1 (a hover list, up to 5 rows, then "+N more") over naming the items in the one-line tip (unreadable past two or three) or writing names on the clock face (crowds the calm Home). Chiesa, 18.04.
- 17 Dec, 22.14: the look, from the Figma board (options A navy note, B paper card, C sky head; Claude's pick was A): **C's head, with the body by theme** (B's white in light mode, A's navy in dark mode). Chiesa: "3 head but with 1 and 2 color depend on light or dark mode (navy dark, white light)". The words on screen are as the table above and the board show.
- 17 Dec: it covers Home's counts, not only the clock (compass §2.1, "a rule, not a screen"); the other counts are a `07` row, decided after this is in use. Framed as the tooltip's long form (D9), so no new surface kind (B6.2).
