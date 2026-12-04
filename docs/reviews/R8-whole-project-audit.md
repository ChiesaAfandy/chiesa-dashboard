# R8 · Whole-project audit before trying 1.2.0

_28 Nov 2026, 1.2.0 (commit de19e61). Every report since 19 Nov (63) and the decisions in R5–R7, checked against the app. Read-only on the journal._

## How it was checked
- **Tests:** `npm run check` 157 tests, `check:all` (layout check, cargo): clean.
- **Your real journal (a read-only copy, 61 files):** every file reads and writes back byte for byte when nothing is edited. 150 done tasks, 34 events, 22 = lines, 16 moved, 6 cancelled, 4 priorities, 2 closed days. **Two loose lines on 27 Nov** ("some of the main task…", "atleast today…") were left by the old Close the day bug (fixed in 1.1.6). They show as plain text under the = line; to tidy them, add "  - = " in front of each by hand (I didn't touch your data).
- **Every screen in the visual pass** (31 scenes), light and dark: no errors.
- **60 end-to-end checks** in the browser preview, clicking like you would (below): all pass after the fixes.

## 1.2.0 and the 28 Nov reports (32 checks)
| | Check |
|---|---|
| ✓ | Home Today card shows the open priorities |
| ✓ | No "Me" chip on Home rows |
| ✓ | Day page: Close diamond present (today) |
| ✓ | Day page: Me tag hidden on rows, other tags shown |
| ✓ | Typed "7-9" shows a time chip before adding |
| ✓ | "7-9 Japanese class" is written as a timed task 07.00–09.00 |
| ✓ | Timed task shows in the Schedule |
| ✓ | Line bar shows named buttons (Done, Priority, When, Kind, Move to, Up, Down, Tag, Cancel, Edit) |
| ✓ | When picker has Starts/Ends and Remind me |
| ✓ | When changes the range and reminder of a line |
| ✓ | Kind button turns it into an event, time kept |
| ✓ | An event can be ticked (x) |
| ✓ | Priority 1 puts the line first, others shift (*1 *2 *3 *4) |
| ✓ | Done keeps its words (not struck); cancelled is struck |
| ✓ | From the 3rd move, Move to asks "Still worth it?" |
| ✓ | No errors on the page (day flows, before Reports) |
| ✓ | Reports › Done opens without a crash |
| ✓ | No errors on the page (day flows) |
| ✓ | Close the day: Today split into Done / Happened / Noted and felt |
| ✓ | Close the day: no intention field |
| ✓ | Close the day: Still open has Tomorrow · Next month · Someday · Drop buttons |
| ✓ | "When you close" card beside the book |
| ✓ | "When you close" follows the choices (dropped, later) |
| ✓ | Tomorrow add line writes into tomorrow (timed, tagged) |
| ✓ | Tomorrow list shows it, timed first |
| ✓ | Closing writes closed:, the = lines nested, Drop → [-], Someday → [<] |
| ✓ | Tomorrow gets the ranks: Wedding event *1 |
| ✓ | After closing, Day page diamond says Closed |
| ✓ | No errors (close the day) |
| ✓ | 00.30 with yesterday open: still on yesterday (Friday 20) |
| ✓ | After closing at 00.30 the app moves to the new date (Saturday 21) |
| ✓ | No errors (midnight) |

## 19–27 Nov reports (28 checks)
| | Check |
|---|---|
| ✓ | Search key on the dock |
| ✓ | Settings key in the system strip |
| ✓ | Hide and Overlay keys in the strip (19 Nov) |
| ✓ | Home menu holds modules (no Settings/Search inside the shelf) |
| ✓ | A click outside a peek closes it |
| ✓ | Settings: a rail of sections |
| ✓ | Settings: Intentions (like reminders, 26 Nov) |
| ✓ | Settings: Delete all data (19 Nov) |
| ✓ | Settings: Theme / dark mode (19 Nov) |
| ✓ | Settings: where reports go is shown (19 Nov) |
| – | Version number visible (19 Nov) |
| ✓ | Help lists the shortcuts (19 Nov) |
| ✓ | Day page: ‹ › day chips and week arrows (26 Nov) |
| ✓ | Right-click a line: Done · Priority · Move to · Tag · Edit · Make it an event… |
| ✓ | A picked line has a drag grip |
| ✓ | Previous day opens (Thursday 19) |
| ✓ | Move to on a past day starts from that day ("Next day" = Fri 20) |
| ✓ | The moved line shows → its new day in the file |
| ✓ | A moved line offers Bring back and Change date (26 Nov 22.12) |
| ✓ | Bring back reopens it here |
| ✓ | On a past day, "besok" stays a word on that day |
| ✓ | Month page: ‹ Oct · Dec › always there (26 Nov) |
| ✓ | Future page: walks a quarter (‹ ›) |
| ✓ | No page errors (older flows) |
| ✓ | Fills a 2560×1080 screen: right parts at the right edge, no sideways scroll |
| ✓ | Fills a 1920×1200 screen: right parts at the right edge, no sideways scroll |
| ✓ | Fills a 2560×1440 screen: right parts at the right edge, no sideways scroll |
| ✓ | Light theme renders Close the day without errors |

(The version number is on the Help sheet, read from the installed app; the browser preview shows "dev" there, so that check can't pass in a browser. By design.)

## Found and fixed during the audit
1. The Day page diamond was purple all day; the design said quiet by day, purple from 9 PM. Fixed.
2. On yesterday's page, Move to listed today twice ("Today" and "Next day"). Fixed.
3. In Close the day, a line moved 3× lost its name to "still worth it?". The note now sits under the name.
4. "1 line go to later" → "goes". Tooltips that only repeated a diamond's own label removed.
5. Docs: 02 · How it works brought up to 1.2.0 (Close the day, When, ranks, timed tasks, the midnight rule).

## Can't be checked outside Windows (you, after installing)
Overlay mode and click-through, Hide (Ctrl+Alt+H), Main monitor (Ctrl+Alt+M), Capture and Report from other apps, notifications, Start with Windows, the tray, backups. These didn't change in 1.2.0.

## Standing rules
- No email in the project or docs. Your journal folder was only read. Claude never pushed to git.
- Design rules (tokens, nothing under 12 px, Phosphor icons): the design tests pass.
