# 08 · Release check on Windows (for Chiesa)

_Some things only switch on in the installed app: the security policy, the blocked browser keys, the log file and the tray. Claude can't run Windows, so this list is for you. It takes about 10 minutes. **The Windows gate (compass §10.6):** a new version's section is ticked before Claude starts the next version; a full run clears everything at once (the backlog run is on 1.12.0, the one exception, compass §10.6). Full runs: **14 Dec 2026 on 1.12.0** (Claude on the PC and Chiesa): all ✓ except 33 (Back up now did nothing once the day's zip existed; fixed in 1.12.1); 21, 36 and the offline message in 22 not checked; 45 skipped (done before). Since then, piece by piece by Chiesa: 1.12.1–1.14.0 on 17 Dec (1.14.0 up to date, the clock's overlap easy to hover); **1.15.0 on 17 Dec**, 50–53 all ✓ (the first update through Restart to update); **1.16.0 on 18 Dec**, 54–56 all ✓ (told in the G3 spec chat). Earlier: 1.5.2–1.5.7 piece by piece on 3–4 Dec. Write "✗" next to anything that fails, or use Ctrl+Alt+/ to report it with a screenshot._

## Install
1. Quit the running dashboard (tray → Quit). On GitHub → **Releases**, download `Chiesa Dashboard_<version>_x64-setup.exe` of the newest release and run it (it installs over the old one; to try a pull request before it's merged, take the installer from its Windows job's artifacts).
2. ☐ Start it: it fills the right monitor, with no white flash and no error card.
3. ☐ Help (**?**) shows "Chiesa Dashboard <the new version>" at its foot.

## The window
4. ☐ Right-click on empty space shows **our** quick menu, not the browser menu (Back / Reload / Inspect).
5. ☐ **F5**, **Ctrl+R**, **Ctrl+P**, **Ctrl+F**, **Ctrl+Plus/Minus** do nothing.
6. ☐ **Alt+F4** hides the dashboard; it doesn't quit (the tray icon stays).
7. ☐ Start the app again from the Start menu: the dashboard comes back, and there's still only one tray icon.

## Hide and the tray
8. ☐ **Ctrl+Alt+H** from another app (a browser, a game) hides it; again shows it.
9. ☐ The strip's **Hide** key does the same; while hidden in overlay mode only a **Show** key stays, bottom right (red when something is late).
10. ☐ **Left-click** the tray icon: hides / shows. Hovering it says the state.
11. ☐ **Right-click** the tray: Show dashboard, ✓ Overlay mode, ✓ Hidden, ✓ On the main monitor, Capture, Settings…, Quit. Each one works, and the ticks match.
12. ☐ Settings → Shortcuts: Capture, Report and Hide don't say "taken".

## Main monitor and back
12a. ☐ **Ctrl+Alt+M** (or the strip's **Monitor** key): the dashboard fills the main monitor and you can type straight away; the key now says **Back**. Again: it returns to the side monitor. The tray's ✓ On the main monitor matches.

## Overlay
13. ☐ Overlay mode on, a game behind: one click on the game works and changes nothing on the dashboard; **two clicks** step into Compact, and Full comes back about 5 s after the last click.
14. ☐ Typing in the game never ends up in the dashboard unless you click a text field.
14a. ☐ A video playing behind (a browser, a meeting) keeps playing while you use the dashboard, and the dashboard stays on the taskbar.
14b. ☐ **Ctrl+Alt+C** from another app switches Compact and Full; in Compact a click on the small clock brings Full back.
14c. ☐ A press outside an open sheet only closes it (it doesn't also click the app behind).

## Tools
15. ☐ **Ctrl+Alt+.** from another app: the capture box opens on that monitor; Enter adds the line, the box goes, and Home says "Added · Undo".
16. ☐ **Ctrl+Alt+/**: the report box opens with a screenshot; Enter saves it to `D:\Dashboard\Reports\REPORTS.md`.
17. ☐ Help (**?**) → **Log folder** opens a folder with a `.log` file in it.

## Scaling
18. ☐ Windows Settings → Display → Scale 125 %, then back to 100 %: the dashboard refits each time without a restart; popovers and the right-click menu appear where you clicked.

## Outside calendars (1.7.0)
19. ☐ Settings → Calendar → **+ Indonesian public holidays**: "Updated …" appears, and the Month shows the next holiday by name.
20. ☐ **+ Add a calendar** with your Outlook or Google iCal link: its events appear outlined on Month, Week and Agenda, in your colour, with its letter.
21. ☐ Windows **Credential Manager** → Windows Credentials lists "Chiesa Dashboard calendars" entries; the link isn't in `D:\Dashboard\Journal`.
22. ☐ Pull the network cable (or Wi-Fi off), press **Refresh**: it says "Couldn't reach it (offline?) · showing the copy from …", and the events stay.
23. ☐ **Show on Home: Work hours**: after 17.00 or on Saturday its events leave the pill, the clock ring and This week; the Calendar pages still show them.
24. ☐ Right-click an outside event → **Write in today's log**: a normal line appears in today's log; Ctrl+Z takes it back.
25. ☐ **Remove**: it asks once; the calendar leaves, the journal is unchanged, and its Credential Manager entry is gone.
26. ☐ (1.8.0) After step 24 the event shows **once** (your line) on the Month, This week and the pill. **Ctrl+K** with a meeting's name lists it under "Outside · Work"; Enter opens the Month on its day.
27. ☐ (1.8.0) Settings → Calendar → **Remind me: 5 min before**: a notification comes 5 minutes before the next work meeting during work hours; back to **Off**, none come.

## Calendar 1.9.0 (on the side monitor, from where you sit)
28. ☐ Calendar → Month (full page): cells show titles without times; the day on the right lists the whole day at reading size, "Next" at its foot, no second This week card.
29. ☐ Week → Show hours: today's column is wide; a crowded hour is one "3 things" block; a click picks the day (full page) or opens the Month on it (sheet).
30. ☐ The **J Journal** chip hides your lines on the Calendar pages only; Home still shows them; it stays off after a restart.
31. ☐ Small sheet → Week: up to three things a day, one per line; the sheet grows down to the dock.

## Places and permissions (1.10.0)
32. ☐ First start after installing: the journal opens as before (no folder question); Settings → Files and safety shows `D:\Dashboard\Journal`, backups `D:\Dashboard\Backups`, reports `D:\Dashboard\Reports`.
33. ☐ Back up now → "Backup saved", and today's zip in `D:\Dashboard\Backups` has a new time; each Open button (journal, backups, reports, Log folder) opens the right folder.
34. ☐ Ctrl+Alt+/ → a report with its screenshot saves to `D:\Dashboard\Reports`; Undo on the toast takes it out; Esc on another one leaves nothing in `%TEMP%` named `chiesa-report-…`.
35. ☐ Tools → Reports: a picture chip opens the picture; REPORTS.md opens the file.
36. ☐ Drop a .txt on the Report box: "Only pictures and videos can be added: …"; a .png drops in.
37. ☐ Capture (Ctrl+Alt+.) still writes a line; an outside calendar still refreshes.

## Safe saves and backups (1.11.0)
38. ☐ Open today's file in Obsidian, add a line and save; within 2 s the dashboard shows it. Tick something in the dashboard: Obsidian shows the tick **and** your line.
39. ☐ Settings → Files and safety: "keeps 7 days, 4 weeks, 12 months". Back up now: older daily zips in `D:\Dashboard\Backups` are thinned to that (the newest 7, the last of each week and month); any `before-delete-….zip` is still there.
40. ☐ The GitHub pull request's Windows job shows "Rust lint (any warning fails the job)" green.

## View log (1.12.0)
42. ☐ After using the dashboard for a while (open a sheet, Search, Hide and Show), `D:\Dashboard\Journal\.dashboard\usage\` has this month's file; its lines say `start`, `open`, `hidden`, `shown`, and none has text from your journal.
43. ☐ Window mode (overlay off): minimise from the taskbar and restore; within 30 s the file has a `hidden` then a `shown` line.
44. ☐ Tray → Quit, start again: the last lines before Quit are in the file, and the new start has its own `start` line.

## Restore from a backup (1.13.0)
45. ☐ Settings → Files and safety → **Restore…** lists your backups, newest first, with "daily" / "before Delete all data"; picking one shows **Compared with now** (or "Same as now.").
46. ☐ With Obsidian open on today: add a line to today, then pick **today's** backup (yesterday's doesn't have today yet) → today's row → **Restore this day** → **Restore**. The line is gone in the dashboard and in Obsidian, the toast says "Restored · <today>", and `Backups` has a new `before-restore-….zip`.
47. ☐ Undo on that toast: the line is back. Then restore the day again, add a line to it, and press Ctrl+Z: "It was changed again since, so nothing was undone." and your new line stays.
48. ☐ **Restore everything to <date>** → **Restore**, then Undo: the journal is as it was; `.dashboard\settings.json` didn't change either time.

## Auto-update (1.14.0)
49. ☐ Settings → This PC → **Updates** says "Version 1.14.0 · …" and, after **Check now**, "Up to date".
50. ☐ When the next version is released (1.14.1), **Check now** (or wait up to 6 hours): a toast "Version 1.14.1 is ready · Restart", and Settings shows **Restart to update**.
51. ☐ Press it: a small installer window, the dashboard comes back as 1.14.1 (Help shows it), `Backups` has today's zip with a new time, the journal is as it was.

## Roles (1.15.0)
_The first version auto-update brings: 50–51 above, with 1.15.0 in place of 1.14.1._
52. ☐ After the update, everything looks and works as before: the clock opens the Calendar and a second click closes it; during a Focus session it opens the Focus card; the pill; a reminder's **Open Day**; a Search hit opens in the Journal's small sheet with the line marked; a Focus session writes "◷ … min focus" under its task.
53. ☐ Settings → Modules: switch the **Calendar** off → **Restart now**: the clock's click does nothing, the pill and the Journal still work. Switch it back on → **Restart now**.

## Hover list (1.16.0)
_Comes through auto-update (50–51 above, with 1.16.0)._
54. ☐ On the side monitor, hover the clock where things overlap: a list with a sky head ("… · 2 planned") shows at once **beside the clock, inside the screen**, naming each thing; the date stays under the time. Move off: it's gone. A click still opens the Calendar.
55. ☐ Hover a day's number on This week: after a moment its list shows (times, then "to do"; "+N more" past 5). Tab to the week and press ← →: the list follows the day at once; any other key hides it. A click opens that day.
56. ☐ Settings → Theme → Dark: the list's body is navy, the head still sky with white words.

## Actions (1.17.0)
_Comes through auto-update (50–51 above, with 1.17.0)._
57. ✓ (18 Dec) Right-click a line in the Journal (an open task, a done one, yesterday's moved one): the same items as before (Done, Make it a priority, Move to…, Tag…, Edit…), and Done, Move to… and Edit work. Right-click an outside event on the Calendar: "Write in today's log" writes it in.
58. ✓ (18 Dec; Ctrl+K works once the dashboard has the keyboard, a window key by Chiesa's pick; a second Ctrl+K didn't close Search → fixed in 1.17.1, item 61) Pick a line on Home (a click), press Ctrl+K: "The selected line" with its actions comes first; click Done: that line is ticked.
59. ✓ (18 Dec) Press **?**: after "From any app" and "On the dashboard" come Journal (with "On a line"), Calendar (with "On an outside event") and Focus.
60. ✓ (18 Dec) Settings → Modules: switch the Calendar off, Restart: Help has no Calendar group and Ctrl+K "outside" finds no outside-calendar actions. Switch it back on, Restart: they're back.

## Ctrl+K closes Search (1.17.1)
61. ✓ (18 Dec) Click the dashboard, press Ctrl+K: Search opens; press Ctrl+K again: it closes.

## Ctrl+Alt+. closes the Capture box (1.17.2)
62. ✓ (18 Dec) In another app, press Ctrl+Alt+.: the Capture box opens; type a word, press Ctrl+Alt+. again: it closes, and you're back in that app.

## Boot split (1.18.0)
The start-up file was split into parts; nothing should look or work differently. These are the parts the checks can't reach (they need Windows):
63. ✓ (19 Dec) The dashboard starts as usual (Home, today's lines, the clock), and the tray's **Settings…** opens Settings.
64. ✓ (19 Dec) Ctrl+Alt+. in another app, type a line, Enter: it lands in today's log with Undo in the toast.
65. ✓ (19 Dec) Ctrl+Alt+/ (Report box): the report's "on screen" line names what was open (for example "full page journal:…" on the Journal's full page), then Undo it from the toast.
66. ✓ (19 Dec) Ctrl+Alt+C switches Compact ⇄ Full; Ctrl+Alt+H hides and shows it.

## Dates and logs (1.19.0)
67. ✓ (19 Dec) Use the dashboard as usual for a few minutes: add a line and tick it, open the Calendar's sheet and switch its tab, right-click a line, Ctrl+K something. Then open `D:\Dashboard\Journal\.dashboard\events\2026-12.<this PC>.jsonl` in Notepad: the lines say `"session":"own"`, the actions have `"how"` (click, key, right-click, ctrl-k), and none of your lines' words are in it.
68. ✓ (19 Dec) Calendar → Activity: today's changes read as before, with the lines' words; edit a line and look again: it shows the new words.
69. ✓ (19 Dec, automatic: `dates.test`, at 05:00 and with a changed day start; Chiesa's pick) If you're up between 04:00 and 07:00 one day: Ctrl+Alt+., type `test tomorrow`: the box says it lands on tomorrow's day (it said today's before). Undo it.
70. ✓ (19 Dec, automatic: `events-writer.test` runs the real log writer as in the installed app, with the files in memory; writing to the real file is what 67 checked on the PC; Chiesa's pick) With Claude (it writes `.dashboard\test-until` through the PC bridge): the lines from then until that time say `"session":"test"`, and later ones `"own"` again.

## Delete all data (only when you mean it)
71. ☐ Settings → Start over → **Delete all data…** → type `delete` → the button. Check: `D:\Dashboard\Backups` has `before-delete-….zip`; `D:\Dashboard\Journal` no longer has `Days`, `Journal`, `.dashboard` (your `.rar` is still there); the dashboard shows Welcome. **To get it back:** close the dashboard, unzip that zip into `D:\Dashboard\Journal`, start it again.

If everything is ☐ → ✓, tell Claude "release check passed". Anything that fails goes into the next fix batch.
