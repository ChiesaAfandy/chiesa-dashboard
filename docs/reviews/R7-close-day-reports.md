# R7 · Close the day and "can I see it, can I do it": the 28 Nov reports

_28 Nov 2026. Sources: the 15 open reports in `feedback/REPORTS.md` (27 Nov 11.39 → 28 Nov 00.41) with their 20 screenshots, and the day files for 26–28 Nov (read only, nothing changed)._

**Note first:** the installed app is **1.1.4** (the last installer is from 26 Nov 23.06). 1.1.5 is built and committed but not installed yet, and it already fixes part of what was reported (see "Already fixed" below).

## The main point, as a rule

> **R-visible: if something can be done, there is a control for it right where it applies, with its name on it.**
> Typing formats (`7-9`, `fri`, `#wo`, `*`) and shortcuts (Alt+↑, T, M) stay, but **only as faster ways in, never the only way.**
> An icon-only button shows its name next to it when the line is selected, not only in a tooltip.

## Hidden or typing-only today (the audit)

| Can be done | Today it's only… | Fix |
|---|---|---|
| A time **range** (7–9) | typed `07.00–09.00`; typing `7-9` breaks: it saves "- 09.00 Japanese class" at 7.00 | The When picker gets an **Until** time column (with a duration: +30m, +1h, +2h) |
| Change a line's time or day | not possible after adding (Edit shows the raw text with no time control) | A **When** button in the line's bar, the same picker; the time chip on a row opens it too |
| A **task** with a time | impossible: a time turns the line into an event ("A time makes it an event") | A time keeps the kind: `- [ ] 07.00 Japanese class` is a timed task, shown in Schedule too |
| Change Task ↔ Event | only by editing the text | **Kind** button in the line's bar (Task · Event · Note · Mood) |
| Day words (`fri`, `besok`) | typed only | covered: the When picker |
| Move up/down, nest, tag, cancel, edit | icon-only diamonds (↑ ↓ ⇥ # × ✎), names only on hover | when selected, the bar shows the words: Up · Down · Indent · Tag · Cancel · Edit |
| Close the day | only from the Home prompt or the evening reminder | a **Close the day** button on the Day page (as in Figma), also on any past day not closed |
| Reminder before an event (`remind:15m`) | in the file format, with no control anywhere | in the When picker: "Remind me: off · 5 · 15 · 30 min" (events and timed tasks) |

## The reports, one by one (each with my pick)

### Bugs
1. **Opening "Done" in Reports crashes the app** (27 Nov 23.57). Two reports share a time (27 Nov 02.14 ×2), and the list uses the time as its key → `each_key_duplicate`. *Fix: key by position. Hotfix.*
2. **The clock's seconds poke out of the diamond** (00.08) at 12.0x times. *Fix: fit the seconds inside the frame for 12-hour times.*
3. **Found while checking, not reported: a multi-line "On my mind" breaks the file.** On 27 Nov the 2nd and 3rd lines were written as bare text under the `=` line (not list lines), so other apps and the dashboard read them as loose text. *Fix: each new line becomes its own nested line. The 27 Nov file stays as it is (your data); I'll show you the 3 lines to rejoin by hand if you want.*
4. **Typing 7-9 saves the wrong thing** (00.41). See the audit: Until column + read `7-9` / `7–9am` as a range too.
5. **Can't edit a line's time** (00.37), **can't add a range without typing** (00.39), **can't time a task** (00.40). See the audit: When in the bar, timed tasks.

### Close the day
6. **The intention is styled oddly and cut off** (00.28). It's in Settings since 1.1.2; Close the day still shows it in handwriting. *Pick: remove it from Close the day.* The intention keeps living in Settings and at the top of Home.
7. **"Nino Divya visit kerumah" sits under Done** (00.28). An event isn't "done", but you want to see it. *Pick: step 1 becomes **"Today"** with two short lists: **Done** (ticked tasks) and **Happened** (events, ○).* This matches the method: events are written down, not ticked.
8. **Lots of empty space on the left** (00.29). *Pick: fill it with what the day already holds:* today's **feelings** ("=" lines, read-only, Batch A item 4), **notes** (–), and "2 moved on · 1 cancelled". It becomes the day's whole story on one page, which is the Close the day review.
9. **Tomorrow can only take a top 3** (00.34, 00.35). You need tomorrow's other lines too (Japanese class, wedding event), as a task or an event, with a time and a tag; and a still-open task isn't always a priority. *Pick: step 4 becomes **"Tomorrow"**: the same add line as the Day page (kind, When, tag) writing into tomorrow, and below it tomorrow's lines as they will be. Each has a **Priority** button with a rank (Batch A item 1).* Still-open lines sent "› tomorrow" land in that list without a priority.
10. **The right side is empty** (00.34, "Everything here saves to today"). *Pick: a **"When you close"** card that lists exactly what the button will do:* "2 lines go to Sat 28 · 1 to Someday · mood Low · 4 lines waiting for tomorrow (07.00 Japanese class…)". Nothing that closing does stays hidden.
11. **A Close the day button on the Day page** (00.29), as in Figma. *Pick: yes,* in the Day page's header area: "Close the day" while open, "Closed 00.35 · Open again" after.

### Looks
12. **Done and cancelled look the same** (00.00, re-report). On 1.1.4 both are struck. **1.1.5 already changes it:** done keeps its words readable with a ticked diamond; cancelled is struck and dimmed with ×. *Pick: install 1.1.5 and check it.* If it's still not clear enough, the next step is BuJo's own sign: an **X** drawn over the done bullet.
13. **Top 3 card: show #4, or let it slide up** (27 Nov 11.39). Already decided: the card shows the next 3 open priorities by rank, done ones fold into "✓ n done" (Batch A item 1).

### Already fixed in 1.1.5 (not installed yet)
- Done vs cancelled (12), the toast's Open opening Reports, ticking events, day words on other days, the Welcome screen that couldn't be clicked.

## Batch A, re-cut

It doubled, so it's split by risk:

**A1 · 1.1.6 hotfix (small, build now):** 1 Reports crash · 2 clock seconds · 3 multi-line On my mind · 4 `7-9` read as a range.

**A2 · 1.2.0 "See it, do it" (the main batch):**
- R-visible across the line: **When** in the bar (day, time, **Until**, remind), **timed tasks**, **Kind** in the bar, words on the bar's buttons.
- **Close the day rebuilt:** Today (Done + Happened) with feelings and notes · On my mind · Mood · Still open · **Tomorrow** (full add line + ranked priorities) · the **When you close** card · no intention · a Close the day button on the Day page.
- From the old Batch A: ranked priority `*2` and the Top 3 card (13) · "Still worth it?" on the 3rd move · hide the Me tag · backfilled days aren't Late · no empty `## Top 3` in new files.
- Moved to B: the **morning scan** (lower priority per R6, and Close the day's Tomorrow step now covers planning).

**Figma:** Close the day is a new layout, so one Figma frame first (Close the day, both pages + the When you close card), then build. Everything else builds straight.
