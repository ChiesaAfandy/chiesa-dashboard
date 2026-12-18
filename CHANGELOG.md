# Changelog

Versions (decided 3 Dec): every build that reaches the PC gets its own number, and a number that reached the PC is closed. Fix or polish: 1.5.1 → 1.5.2. New feature or a change in how something works: → 1.6.0. Big rethink or a change in how the data is stored: → 2.0.0.

## 1.19.0 · 19 Dec 2026 (dates and logs)
- **The Capture box knows what day it is.** Between 04:00 and 07:00 it used to read "tomorrow" (and the weekdays) from the world clock, a day behind; it now uses the journal day, which turns at 04:00, like everything else.
- **This week's highlighted day turns at 04:00,** not at midnight.
- **Calendar → Activity shows each line as it is now.** The log no longer keeps your words: it keeps which line it was, and Activity finds the line in your journal (an edited line shows its new words). A line deleted by hand outside the app shows as "a removed line". Older months read as before. A mood's note and what you wrote "on your mind" aren't repeated in Activity any more; they're on the day's page.
- **Nothing else looks different.** Under the hood, dates come from one place (what today is, where the week starts, how dates are written), and everything the app does goes into one log (`.dashboard/events`) that says what was opened or done, how (a click, a key, right-click, Ctrl+K) and where, and marks test runs apart from your own use, so the next usage report counts only you, page by page.

## 1.18.0 · 19 Dec 2026 (the start-up file split)
- **Nothing looks or works differently.** Under the hood, the file that starts the app used to do eight jobs; each now has its own file (the modules that are on, the journal on screen, changes and the log, moving between pages, Settings' actions, messages from Windows, what modules are given), and the start-up file only starts things. The modules also reach the core only through three front doors now. This is so the next steps (dates and logs, links, the Focus rebuild, Finance) each change one small part.

## 1.17.3 · 18 Dec 2026 (modules start clean)
- **Nothing looks different.** Under the hood, each module (the Journal, the Calendar, Focus) now clears what it keeps in memory every time it starts, so a module switched off and on again starts fresh: no left-over summaries, no Focus card left open, the outside calendars read again from disk. In the installed app the restart after Settings → Modules already did this; it matters for the checks, which start every module many times in one run, and for swapping Focus for its rebuilt version later.

## 1.17.2 · 18 Dec 2026 (Ctrl+Alt+. closes the Capture box)
- **A second Ctrl+Alt+. closes the Capture box** (from any app), like a second Ctrl+K closes Search. If the box is showing but hasn't got the keyboard, the key brings it forward instead.

## 1.17.1 · 18 Dec 2026 (Ctrl+K closes Search)
- **A second Ctrl+K closes Search,** like a second click on a card closes what it opened. (Ctrl+K still works only while the dashboard has the keyboard: after a restart, click it once first, as decided on 18 Dec.)

## 1.17.0 · 18 Dec 2026 (actions)
- **Help shows each module's actions in its own group.** After "From any app" and "On the dashboard" come **Journal** (Close the day, then "On a line": Done, Make it a priority, Move to…, Tag…, Edit and the rest, each with its key), **Calendar** (Outside calendars…, Refresh, Show / Hide the Journal on the Calendar, then "On an outside event": Write in today's log) and **Focus**. A switched-off module's group isn't there. The old "On a line" keys are now "Between lines" (↑ ↓ and Double-click).
- **Ctrl+K can act on the selected line.** Pick a line on Home, press Ctrl+K: its actions come first under **The selected line**, the same ones its right-click offers.
- **Show / Hide the Journal on the Calendar** is in Ctrl+K only while the Calendar is open (it's the Calendar's own chip).
- **Modules now bring their own actions.** Under the hood, the Journal, the Calendar and Focus each add theirs (a line's right-click items too), so switching one off takes them all away, and a test checks no two keys clash. The right-click menu looks exactly as before.

## 1.16.0 · 18 Dec 2026 (the hover list)
- **A count on Home now says what it is.** Hover the clock where things overlap ("1.30 PM · 3 planned"): a list beside the clock names each one at once, with its time and tag (an outside calendar's event with its calendar, "· Work"). The date stays under the time.
- **This week:** hover a day (or move to it with Tab and ← →) and a short list shows that day's own things: timed ones in time order, then the to-dos ("to do"). Up to 5, then "+N more". Outside calendars stay out, as the number leaves them out.
- The list looks like the Figma pick: a sky head with white words, white below in light mode and the tooltip's navy in dark. It's only a preview: any key or press hides it, and a click still opens the Calendar or the day.

## 1.15.0 · 17 Dec 2026 (roles)
- **Nothing looks different.** Under the hood, the modules now connect through **roles**: the clock asks for "the calendar view" and "the timer", the pill for "what's next", Open a day for "the day page", and so on, instead of naming the Journal, the Calendar or Focus. A module switched off, or one day replaced, no longer leaves anything pointing at a name that isn't there.
- Settings → Modules takes each module's name and description from the module itself (the same words as before).
- Built and tested but not on screen yet: the **"Used for…"** choice in Settings, for when two modules can do the same job (it first appears with the new Focus).
- This is the first version auto-update brings: Settings → This PC → Updates → **Check now**.

## 1.14.0 · 14 Dec 2026 (auto-update)
- **The dashboard updates itself.** It checks a minute after it starts and every 6 hours; a new version downloads quietly, then a toast says "Version … is ready · Restart". Nothing changes until you press it, and today's backup is made again just before the installer runs. Settings → This PC → **Updates** shows where it stands, with **Check now**.
- This is the last version you install by hand (it also brings 1.13.2's fixes).

## 1.13.2 · 14 Dec 2026 (small fixes)
- **The clock:** things at the same time are one wide target. Hovering any of them lights them all and says "1.30 PM · 3 planned"; before, the marks sat on top of each other and were hard to hover (report of 10 Dec).
- **Undo** keeps an item's own name: "Undone: Added · Call Dr. Rina" (a full stop in the text cut it to "Added").
- **Reports page:** Undo after Marked done, Reopened or Report changed takes back that change (it took back your last journal change instead).
- Under the hood: the 6 old code warnings are gone, including a day picker that read its starting month in a fragile way, and a new warning now fails the checks.

## 1.13.1 · 14 Dec 2026 (Restore, after trying it on the PC)
- **Restore from a backup** reads better: the small "daily" / "before …" labels are no longer cut off in a long list; it opens on yesterday's backup (today's is usually the same as now); the list is in the order the backups were made; line counts count journal lines only (an empty day said "7 lines"); the confirm says "Restore Mon 14 Dec from the backup of Sun 13 Dec?"; the page compares again after an Undo.
- **"Before a restore" copies** no longer pile up: beyond the newest 10, copies over a day old are removed (each restore and each Undo makes one; anything an Undo might still need stays). Daily and "before Delete all data" zips are untouched.
- **Settings → Daily backup** says "last 14 Dec" (the full date wrapped over three lines).

## 1.13.0 · 14 Dec 2026 (restore from a backup)
- **Settings → Files and safety → Restore…** (or Ctrl+K "Restore from a backup"): pick a backup and see which days differ from now; restore **one day** or **everything**, without the file manager.
- Safe by design: a copy of now is saved first (`before-restore-….zip`, never thinned), the backup is checked before anything changes, files are replaced one by one, and if anything fails the ones already done are put back ("Nothing was changed"). The toast has **Undo**. Your settings and the app's logs stay as they are.

## 1.12.1 · 14 Dec 2026 (Back up now, from the Windows check)
- **Settings → Back up now** makes today's backup again from your journal as it is now and says "Backup saved". Before, it did nothing once the day's backup existed (no new zip, no message). It also thins the old backups to 7 days, 4 weeks and 12 months, as the daily backup does.
- **Undo on a saved report** says "Undone: Report saved" (it said "2 open" when one was left).
- **A backup that fails** (for example while Google Drive holds the old zip) leaves no half-written file in the Backups folder, and replacing today's zip is tried twice.
- **The view log** names Settings, Help and the other tools separately, so the usage report can tell them apart.

## 1.12.0 · 13 Dec 2026 (the view log)
- **The dashboard now notes what you look at, not only what you change.** When it's shown or hidden (overlay Hidden, or minimised in window mode), Full or Compact, and each sheet, full page, tool, card or ritual you open, as one short line in `.dashboard\usage\` in your journal folder (one file per month and PC). No text from your journal, no clicks or keys, nothing sent anywhere; Obsidian doesn't show the folder. Nothing on screen changed.
- **Why:** before a new module starts, a usage report shows what you open daily and what you never open, so you decide what to keep or hide from facts (compass §10.6, the evidence gate). Changes and finished rituals were already in the action log; the report reads both.
- **Tray → Quit** now waits a moment so the last lines are written.

## 1.11.0 · 13 Dec 2026 (safe saves and a year of backups)
- **The dashboard never writes over a change you made in Obsidian.** Every action already read the file fresh, but in the split second between reading and saving an edit from Obsidian (or a sync) could be lost. Now the save is refused when the file changed since it was read, and the dashboard reads it again and makes its change on top. You won't see this happen; both changes are kept.
- **A setting changed while settings.json was edited by hand** keeps both, the same way.
- **The red "Not saved" chip, when a file changed meanwhile:** if a save had failed (a full disk, a locked file) and you then changed that file in Obsidian, the chip no longer tries again and writes over your edit. It says "Not saved · 1 file · changed in another app", and opened: "<file> was changed in another app since, so it wasn't written over." **Copy my version** puts the dashboard's text on the clipboard; **Drop my version** lets it go (it's written to the log file first).
- **Saves reach the disk before they count:** a power cut right after a save can't leave an empty or half-written day.
- **Backups keep a year:** the last 7 days, one per week for the last 4 weeks and one per month for the last 12 months (about 23 zips), instead of the newest 14. "before-delete" zips are never removed. Settings → Files and safety says "keeps 7 days, 4 weeks, 12 months".

## 1.10.0 · 13 Dec 2026 (the app only touches its own folders)
- **Nothing you'd see changes in daily use.** Under the hood each window can now use only what it needs, and the app reads and writes only inside your journal folder, its Backups and its Reports. Before, a fault in the page could have asked the app for any file on the PC.
- **Reports go to `Reports` next to the journal folder** (`D:\Dashboard\Reports`) unless you chose another folder in Settings. The app no longer looks for the project folder on D:.
- **Your folders are remembered by the app itself now**, not by the page. On the first start of 1.10.0 it takes over the journal folder and reports folder you already chose, so nothing asks you again.
- **The Report box takes pictures and videos only.** Another kind of file dropped on it says "Only pictures and videos can be added: <name>".
- **A calendar link that answers with something huge stops at 15 MB** while reading, instead of filling memory first.

## 1.9.2 · 13 Dec 2026 (the journal folder can move)
- **A moved journal folder no longer starts an empty journal.** If the folder you chose was moved, renamed or is on a drive that isn't connected, the app now says so and asks where it is, instead of quietly making a new empty folder at the old place.
- **Settings → Files and safety → Journal folder → Change…** picks another folder; the app restarts with it. Nothing is moved or copied for you: move the folder first, then point the app at it.
- **Backups now go to a folder called "Backups"** next to the journal folder (was "Dashboard backups"), so `D:\Dashboard\Journal` backs up to `D:\Dashboard\Backups`.

## 1.9.1 · 9 Dec 2026 (the crowded block's wording)
- **A crowded hour says "3 planned · 1.30–3.30 PM"**, the dashboard's own count word and the span it covers, instead of "3 things". Where the column is too narrow for the span it shows "3 planned" alone, never a cut "1.30–3.30 …".
- **The block shows only the titles that fit whole**, instead of cutting the last one in half; the count says how many there are.

## 1.9.0 · 9 Dec 2026 (the Calendar, one system)
- **Readable from where you sit.** The Calendar's text is sized by its job: the lines you read (the day, Agenda, lists) at 16 px, the overview (Month cells, hour blocks) at 14 px, labels at 13 px. Nothing in the Calendar is smaller than 13 px any more (it was mostly 12).
- **The overview points, the day reads.** Month cells show titles without times, and the picked day beside or under the table has everything, times included. On the full page the day runs the whole height with "Next" at its foot; the second This week card is gone.
- **A crowded hour is one block:** "3 things" and their titles, instead of three slivers. In the sheet a click opens the day's list; on the full page it picks the day.
- **The picked day's column is wide** in the hour grid (today until you pick another); the other days show their titles without the time.
- **A month is only as tall as its weeks:** no empty row of the next month, so the cells get a line more. In the expanded sheet each cell shows one title with "+n", and the whole day reads under the table.
- **The Week list shows a day's things one per line**, up to three, then "+n more"; the small sheet grows with its content as far as the dock.
- **A Journal chip** beside your calendars hides your journal's lines on the Calendar's pages (Home keeps them), e.g. to see only Work. Also in Ctrl+K.
- The now line runs under the blocks; the This week card shows its counts as numbers.

## 1.8.1 · 9 Dec 2026 (the Calendar, readable)
- **A closed day's ✓ has its own room.** It no longer lies on the next word ("✓Mon", "✓Thursday") in the Week list, the hour grid's head, Activity's day headings or anywhere else. (Report 14.35)
- **Each date sits beside its own weekday** in the hour grid's head ("Mon 16 ✓", not "16 ✓ Tue").
- **Quiet text is readable:** "1 done", "+9 more", the hour labels and "to do" pass 4.5:1 in light and dark (they were 2.7–3.9:1), and the numbers in small date diamonds are never under 12 px.
- **Nothing cut in half:** a half-hour block shows time and title on one line, the last block of the night and "24.00" stay inside the grid, a long day in the Week list ends in …, Month cells keep "+n more" and "n done" on one bottom row, Activity's times stay on one line ("1.40 PM"), and full-page titles keep their g and y.
- **Lists fade out at the bottom** instead of stopping halfway through a row (the day beside the Month page, Agenda).

## 1.8.0 · 9 Dec 2026 (the reference point, finished off)
- **Once, not twice.** After you write an outside event into your log, the Calendar, This week, the clock ring and the pill show only your line, not your line and the meeting side by side.
- **Ctrl+K finds outside events** by title, place or calendar name ("design" → "Design review with FXMedia", under "Outside · Work", "Fri 20 · 2.30 PM"), coming ones first. Enter opens the Calendar's Month on that day.
- **A crowded hour opens the day's list.** In the Week's hour grid, a block that shares its hour with others (the narrow ones) opens the Month with that day picked, where every title reads in full.
- **Remind me before outside events** (Settings → Calendar): Off · 5 · 10 · 15 min before. Off by default; only while that calendar shows on Home, so Work hours keeps meetings quiet in the evening.

## 1.7.1 · 9 Dec 2026 (things stay where your mouse is)
- **The Calendar's arrows and tabs never move.** In the sheet and on the full page, ‹ Today › and Month · Week · Agenda · Activity sit at the right edge, in the same place on every page and every month; the title takes the rest. Stepping through months no longer needs a mouse move, and Agenda keeps their place empty. (Reports 09.45, 09.47)
- **The small month in Activity is tidy:** a closed day's ✓ sits on its diamond's corner, not over the next day. (Report 09.44)
- **Settings' choices open the app's own list** (Show on Home, event reminders, little reminders, two clicks behind): the chosen one ticked, arrows move, Enter picks, Esc closes only the list. (Report 09.50)
- **Ctrl+K and right-click know outside calendars:** "Outside calendars…" opens Settings at them, "Refresh outside calendars" fetches them now. **?** Help explains them, including where to find your Outlook or Google link (that text left the Add form).
- **Keyboard:** the calendar colours, the work days and the calendar chips are one Tab stop each, with arrows inside.
- **After midnight belongs to the evening before,** like your journal: with your day starting at 04.00, a 23.30–00.30 call stays whole on its day, and a 02.00 flight shows at the end of the evening, not the next morning.

## 1.7.0 · 9 Dec 2026 (outside calendars)
- **Your Outlook and Google calendars in the Calendar, read-only.** Settings → Calendar → **+ Add a calendar**: a name, the calendar's iCal link and a colour. **+ Indonesian public holidays** adds the holidays in one click. The dashboard only reads them and never changes them. The link is kept in Windows Credential Manager, not in your journal folder.
- **Never mixed into the journal.** Outside events are drawn outlined in their calendar's colour with its letter (W, H); journal things stay filled. They show on Month, Week and Agenda, on This week, faint on the clock ring and on the pill ("2.30 PM Design review · in 10 min · Work"), but never in Day, Timeline, Close the day or your files, and "n planned" counts only the journal.
- **Calm Month:** a work meeting is a small "W" beside the date (W 2 for two), not a line; a holiday says its name.
- **Show on Home: Always · Work hours · Never** per calendar. Work hours are Mon–Fri 08.00–17.00 (change them in Settings): after work, work meetings leave Home; the Calendar still shows them.
- **A chip per calendar** in the Calendar's head hides it there, and shows it again.
- **Up to date by itself:** every 30 minutes, when you open the Calendar, when the PC wakes, or with Refresh. Offline, it keeps the last copy and Settings says why ("Couldn't reach it (offline?) · showing the copy from 2.08 PM"). No pop-ups.
- Something over midnight or over several days shows on each day it covers. Only https links are taken (the link is a secret), and only what the Calendar shows is kept: descriptions, people and meeting links aren't stored.
- **Right-click an outside event → Write in today's log** makes your own journal line from it, with Undo. Nothing is copied by itself.
- **What you did:** past days on the Month show a quiet "12 done". Close the week adds your Focus time and the week's meetings to "the week in one look".

## 1.6.1 · 9 Dec 2026 (things at the same time)
- **Two things at the same time no longer hide each other.** In the Calendar's Week → Show hours they sit side by side (up to three, then "+n"), each as tall as it lasts; side by side they show just the title, the place says the time.
- **The pill says "+1"** when something else happens at the same time ("1.30 PM Fitting with Rina +1 · in 20 min"). It doesn't cycle. A click opens the Timeline, which lists both.
- **On the clock ring** the second one sits on a thinner inner band instead of covering the first.
- **In the Calendar's lists** (Agenda, the day beside the Month page, the sheets) a thin sky bracket joins things that happen at the same time: a group, not a warning.
- The hour grid's now line is a plain line with its dot (the "now" label covered the blocks).
- Opening a day works the same from everywhere (the other side follows when linked, otherwise the Journal's day).

## 1.6.0 · 5 Dec 2026 (the Timeline as a schedule)
- **A line with a When sits at its time, ticked or not.** Log "Japanese class 08.00–10.00" at 10.10 without ticking it: on the Timeline page it's in the day so far at 08.00 with its open mark (before, 1.5.8 put it under now in Still to come). Ticking changes the mark, not the place.
- **Something going on right now shows its start above now and a quiet "ends" row below** ("3.00 PM · Fitting with Rina · ends"), on Home's Rest of today, the Timeline sheet and page, and the Book's Rest of today box.
- On Home, an unticked task whose time has passed still stays above now until you tick it.

## 1.5.8 · 5 Dec 2026 (a late task stays on the Timeline)
- **An open task whose time has passed stays on the Timeline** until you tick it, move it or let it go. Write "09.00 Japanese class" at 10.11 and it shows at 09.00 in Rest of today (Home), and at the top of Still to come on the Timeline sheet, its full page and the Book's Rest of today box. Before, it showed nowhere. It isn't greyed out like the past, and there's no red: it's still to do, nothing more.

## 1.5.7 · 4 Dec 2026 (the clock toggles Focus)
- **During a Focus session the clock toggles the Focus card:** click once to show it, again to put it away (before, it only showed it).
- **In Compact the clock always brings Full back**, during a session too (before, a session made it show the Focus card instead). The Focus key still does Focus there.

## 1.5.6 · 3 Dec 2026 (the pill toggles)
- **A second click on the pill closes what the first opened**, whatever it says: the next event and "Nothing else today" (the Timeline sheet), "Next: … · Start Focus" (the Focus card), the coming week (the Calendar's Coming sheet). Quick clicks alternate cleanly. If another page of the same sheet is open, the pill switches to its own page instead of closing. Close the day (the ritual covers the screen) and a little reminder (a click puts it away) work as before.

## 1.5.5 · 3 Dec 2026 (quick clicks, and cards that toggle)
- **Quick clicks on the Focus card no longer close it.** While a sheet is still growing (a quarter of a second) the browser lays its picture over the whole page, so a quick second click hit "nothing", counted as a click on empty space, and closed the Focus card. A click in that moment now does nothing and lets the animation finish, so the next one lands.
- **A card toggles its sheet:** click Today, This week or the Focus card once to open its sheet, again to close it. Open › still only opens.
- **In Full the clock toggles the Calendar** the same way: a second click closes it.

## 1.5.4 · 3 Dec 2026 (the Home cards answer)
- **The Home cards** (Today, This week, Focus): over the card itself, a sky edge (violet on Focus) and a deeper shadow; a press on it makes it give a little. Over a line, a day or a button inside, only that answers.

## 1.5.3 · 3 Dec 2026 (clicks you can feel)
- **Clicks you can feel**. One set of effects: a press snaps in fast and settles back, hover changes colour and shadow but never moves things.
  - **Keys:** the face sinks onto its edge with the icon and word (before, only the word moved: the hover lift was winning over the press).
  - **The clock:** hover gives the frame a sky tint and a deeper shadow; a press makes it give a little. **A mark on the ring under the pointer** (an event, Close the day, a nudge) lights up: thicker and sky, with a halo.
  - **The pill:** hover gives it a sky edge and a faint sky wash; a press makes it give a little.
  - **Ticking a task done:** the mark sinks as you press, then pops (a small overshoot), the tick draws in and a faint outline spreads and fades. On the Today card the ticked line stays a moment so you see it, then folds away while the next one slides up. A done mark, or a numbered Top 3 mark, no longer turns pale under the pointer (a fresh tick looked empty).
  - Also: the small row keys, the action buttons, date diamonds, list rows, the week's days, the right-click menu and the Focus card's pickers answer a press.
  - With Reduce motion on, nothing moves; only the colours change.

## 1.5.2 · 3 Dec 2026 (videos behind keep playing)
- **Videos behind the dashboard keep playing**. In overlay mode, touching the dashboard froze a meeting or video in Chrome or Edge behind it, so it flickered: the browser saw a full-screen window on top and paused the page. In overlay mode the dashboard is now a "tool window", which browsers don't count as covering them. It stays in the taskbar and Alt+Tab (checked on your PC).

## 1.5.1 · 2 Dec 2026 (Compact, and keys you can see)
- **Quiet is now called Compact** (and Full stays Full). Right-click and Ctrl+K say "Compact: just the clock" / "Full: show everything"; a Compact you chose before stays Compact.
- **No hover row any more.** In Full the keys are all there, as before 1.5.0: **Monitor · Overlay · Compact · Hide · Settings**, with the old small gap.
- **In Compact, one More key** (bottom right). Click it and **Monitor · Overlay · Full · Hide · Settings** slide out beside it; Full sits where Compact is in Full. It folds when you click it again (it says Close), use a key, press Esc or click anywhere else. **A click on the small clock** brings Full back too (while Focus runs it opens the Focus card, as in Full).
- **Compact in one press:** with a sheet, a tool or a full page open, the Compact key closes it all and goes Compact at once (the Focus card stays). If you're writing something in a sheet, it stays open and the view stays Full ("Still writing there: Compact waits").
- **The click that closes a sheet or the Focus card never counts as a click behind**, on Windows too: closing took the cover away while the mouse button was still down, so the same click was seen a second time as a click on the app behind. Now a click counts as behind only if the dashboard was already letting the mouse through when the button went down.
- **Compact on the main monitor** (Settings, on unless you turn it off): moving the dashboard to the main monitor with nothing open makes it Compact; moving it back brings back the view it had. With something open it stays as it is (you moved it to work in that).
- **Compact is a reading room** (side and main monitor alike): **Home keeps its menu**, the whole of it: the reminder key (Close day, Month…), the modules and Search, folding away again with the menu. A page on a module's shelf opens as its **full page**, and so does anything that would open a sheet (the pill, a Search result). **Focus is the exception:** its Open › gives the quick sheet above the card, Expand the panel and Full page › the full page, all inside Compact. Closing the full page brings you back to Compact. Settings and Search open over Compact. **Only the small clock and the Full key** (in the More row) bring Full back.
- In Compact a full page has no ‹ Smaller (it would only turn back into the full page). After two clicks behind, using the dashboard (the menu, a page) holds the return to Full, so the screen never jumps under the mouse; your next click behind starts the countdown again.
- **The Focus card closes on a click outside the dashboard** (the app behind, or empty space), not on a press on the dashboard's own things. With overlay mode that click only closes it, like a sheet.
- Hidden → Show comes back to the view you were in (Compact stays Compact). **The Show key is bottom right now**, where the other keys are.
- **Ctrl+Alt+C from any app** switches Compact ⇄ Full (while Hidden it shows the dashboard first). Also in Settings → Shortcuts (it says if another program owns the key), Help, right-click and the keys' tooltips.
- Settings → "Two clicks behind: Compact" (… · until I go back to Full).

## 1.5.0 · 2 Dec 2026 (Full, Quiet and Hidden: one ladder you control)
- **No more fading.** A click on the app behind never dims the dashboard or makes you wait 5 seconds.
- **A click outside a sheet only closes the sheet** (overlay mode too): that click no longer also goes to the app behind. Your next click does.
- **Quiet:** a small clock in the corner, the Focus key beside it, the pill, Home alone and smaller, the Settings key; no cards. Go in with the new **Quiet** key (rest on Settings), right-click or Ctrl+K; come back with **Home**, the one way out. In Full, Home is the menu button it always was. The dashboard remembers which one you left it in.
- **Focus works in Quiet:** the Focus key opens the Focus card just above the small clock; while it runs the small clock is the timer.
- In Quiet the clock is just the time; anything that opens a page (the pill, Search, a ritual) shows Full so you can see it. Focus keeps you in Quiet.
- **Two clicks behind:** two clicks on the app behind (a double-click counts as one) step into Quiet; a few seconds after your last click behind it comes back by itself. Settings → "Two clicks behind: Quiet": Off · back after 3 / 5 / 10 / 30 s · until I press Home. Quiet you chose with Home never comes back by itself.
- **One Settings key**, bottom right. Rest the mouse on it and **Monitor · Overlay · Quiet · Hide** appear beside it (the one you use most next to it); click Settings itself for Settings. It opens after a short rest, stays while the mouse is anywhere over the row and closes half a second after it leaves.
- **Hidden:** only one **Show** key stays, fully visible, bottom left (red when something is late).
- Right-click and Ctrl+K have "Quiet: just the clock" / "Show everything".

## 1.4.2 · 2 Dec 2026 (Journal and how it felt, reports 1 Dec 21.34–35)
- **Journal:** the box on the Day page is now called **Journal**, for writing as much as you like (paragraphs too). It stays as text in the day file and **never becomes a mood line**.
- **Close the day uses the same Journal:** step 2 shows what you already wrote on the Day page, so you can keep writing there; it's one text, not two boxes doing different things.
- **How it felt** (step 3): the mood, plus an optional few words that are kept as a = line (the feeling line, as before). Still open and Tomorrow are now steps 4 and 5.

## 1.4.1 · 2 Dec 2026 (your reports of 30 Nov – 1 Dec)
- **Future and the Calendar stay quiet:** repeating tasks show only once they are written (when you start the month); months ahead no longer fill up with every repeat ("Drink my medicine" every 3 days is gone from Future).
- **Reminders are a dot, not a block:** on the Home clock a reminder is a small dot at its time (no longer a 1-hour block), and reminders no longer appear on the Calendar.
- **Hover a mark on the clock** and it says what it is under the time ("9.00 AM Drink my medicine"; several at once are joined: "9.00 PM Close the day · Close Week 48").
- **Close the day: mark done without leaving.** Still open has a **Done** choice first, and the line's sign is a checkbox you can tick (tick again to send it back to Tomorrow). The side panel counts "n lines marked done".
- **Calendar:** the closed-day check sits beside the date, no longer over the number.
- "Start Focus" capitalised on Home.

## 1.4.0 · 30 Nov 2026 (repeating tasks, and the Journal working together)
- **Repeating tasks** (Routines, beside Reminders and Habits): duties that come back, like staff wages on the 25th, the motorcycle service once a month, a deep clean every 2 weeks, laundry 3× every 2 weeks, a yearly tax. Set each one as a sentence: **Every** n day / week / month / year · **On** a date, "the last Friday", set weekdays, or **any day × n** (spread over the period) · **Heads-up** none · 1 day · 3 days · 1 week · **Starts / Ends** · **Next:** the coming dates. **Edit** and **Pause** like the others.
- They become **real tasks**: **Start the month** has a new step, **Repeating in December**, each time on its day (**Change day…** or **Skip this time**); once a month, any day goes on the month's list. Added mid-month, **Also this month** writes this month's times too. From then on they tick, move and show on the Calendar like any task; months not started yet show them on the Calendar ahead.
- **Coming:** from the heads-up day, a gold chip on the Day page and the Routines widget ("Pay staff wages · Fri 25 · in 3 days").
- **The Journal works together** (the 30 Nov synergy check):
  - Close the week (Sundays 18.00, still due Monday–Wednesday) and Start the month (the month's last day) show on the **Timeline** (weekly / monthly ritual) and the **Calendar**.
  - **Search** finds month targets, the month's focus, your week reviews and repeating tasks.
  - **Start the month** shows last month's week reviews (toward / away) in step 1.
  - **Close the week's** "The week ahead" shows what's already planned on each day (events, open tasks, repeating tasks), so you plan only what fits.
  - **Sunday's Close the day** can go straight on: **Then close Week 48** (on by default).
- **Mood on the Month page:** each day's mood as a small diamond before its date, and the month's moods counted under "The month in numbers".

## 1.3.1 · 30 Nov 2026 (sizes and the line panel)
- **The line panel is simpler (option D).** Two rows of quiet buttons: ✓ · **Priority** · **When** · **Move to…** · **Month**, then **Task** · # · ✎ · ↑ · ↓ · **Indent** · ✕. A word only where the icon could mean several things; hover names the others ("Done · Space"), right-click lists everything. The mixed word buttons and labelled diamonds are gone.
- **Everything you click is at least 32 px tall** across the Journal and its pickers, and the small buttons in heads (‹ Smaller and others). Small-looking things (the tag on a line, "Routines ›", "Shuffle") keep their look with a 32 px area around them.
- **Centred:** the ① ② ③ numbers in their diamonds, the ‹ › week arrows on the Day page (now icons). Icons come in three sizes only (12, 16, 20).
- **Habits on Routines:** the month in two halves (1–15, 16–end), each day about 24 px wide, every day numbered.
- **Reports 30 Nov:** a Journal quick view on Home is the Journal's paper colour (it was blue); the Calendar's month panel fits all six weeks (the last week was cut off).

## 1.3.0 · 30 Nov 2026 (Close the week)
- **Close the week, the method's weekly reflection.** From Sunday 18:00 until Wednesday a purple **Close Week 48** diamond sits on the Month page beside Start December, and the dock's Journal key offers it too (**Week**). It opens as a Book spread, like Start the month, and nothing is written until you press it; one Undo takes it all back, **Later** goes back.
- **1 The week in one look:** done, days closed, left open; the seven days with their mood; **tap a day to read it back** and send any of its lines to **Toward** or **Away**; what moved most.
- **2 Toward and away** from the month's focus, up to 3 each, typed or picked from a day.
- **3 Left open** on the week's days: **A day…** (in the week ahead) · **This week** (no day: the month's list) · **Someday** · **Drop**. A line moved twice or more asks "still worth it?".
- **4 Targets:** **On track · Behind · Reached** (Reached ticks it on the Month page).
- **5 Missed habits:** **Another day…** or **Skip**.
- **6 The week ahead:** only what you can do, each on a day (written into that day), or **This week, no day** (the month's list).
- **The review stays:** `Journal/Weeks/2026-W48.md` (Toward · Away · Targets · Next week). On the Month page a closed week says **· closed** with **Open the review**.

## 1.2.9 · 30 Nov 2026 (the Journal pages work together)
- **The panels on Home match their full pages.** Month: Focus and Targets, "Lately on the month" (the last days you put lines on the month), the month's tasks and the add line; no calendar grid, Coming up or old intention. Future: the next three months with targets, waiting lines and dated days, and the month buttons. Someday: ideas by tag with Plan it… and Picked lately. Routines: today's chips first, then the reminders and habits with Edit and Pause. The explanation lines are gone.
- **The Day panel has the Reminders and Habits strip** too, so you can tick vitamins from Home. The old routine ticks at the bottom of the Day page are gone (the strip replaces them).
- **Reminders are on the Timeline:** today's reminder times still to tick are in Still to come, on the Day page's schedule and in the Rest of today widget ("8.00 PM · Vitamins · reminder").
- **Move to… from a day** now offers **This month** (the month's list, no day yet: the method's daily migration) and the next three months (the Future log), besides the next days and Someday.
- **Widgets:** the Timeline page's widget is **Today's routines** (the same chips as the Day strip); the Someday widget's "plan it" link is a **Plan it…** button.

## 1.2.8 · 29 Nov 2026 (Routines: daily reminders and habits)
- **Two kinds, as in your notebook.** **Daily reminders** are the small things you forget (vitamins 3× a day, watering the plants, 5-minute cleaning): a nudge at each time (the clock's next-up chip and a notification), a tick on the Day page, nothing tracked. **Habits** are what you build (workout, reading, drawing): tracked on the month, and a missed planned day gets a replacement.
- **Routines page:** Daily reminders, Habits and Resting, each with its rhythm, a reminder's times (dots fill when ticked today), a habit's week ("3 of 4 · on track", "missed Fri 27 Nov"), and visible **Edit** and **Pause** (**Start again** when resting). The add line picks **Reminder** or **Habit**, the rhythm, and a reminder's times. A 4th habit asks which one should rest (the method's three at a time); **Add anyway** is always there.
- **Right page:** this month's habit grid, 1 → 30 with no sideways scroll (click a day to tick it), and the month in numbers. The 14-day grid and the instruction texts are gone.
- **Day page, a strip under the date:** today's reminders as chips (the one due now lit) and the habits planned for the day; one tap ticks. A habit with set days missed this week asks once: **Today · Mon 30 · Tue 1 · Skip this week**. The new day shows it as a replacement.
- **Start the month** asks of each habit: **Keep · Change… · Rest** (Change shows the rhythm). The Month page counts habits ("2 of 3 habits").
- In the files: `## Reminders` in Routines.md, a reminder's times after "@" (`rhythm:daily@08.00,13.00,20.00`), one tick per time; a missed day says where it went (`- [>] Workout → [[2026-11-30]]`), the replacement day holds it as planned (`- [ ] Workout from:[[2026-11-27]]`).

## 1.2.7 · 29 Nov 2026 (Someday: plans without a time yet)
- **Someday, the far end of the Journal's time axis** (Timeline → Day → Month → Future → Someday). Collections (pages by subject) are for Notes later, not here.
- **Left page:** your ideas by tag (Me first), each with a visible **Plan it…** button and **since 21 Nov**, or **waiting 3 months** once it's that old. The add line has only words and a tag (an idea has no time or kind). The line's bar has no When or Kind here, and Cancel is **Let go**.
- **Right page:** **Picked lately** (where each idea went), **Let go** (this year, with **Bring back**), and **Someday in numbers**. The "How it works" text is gone.
- **Start the month asks "Still wanted?"** of up to 5 ideas waiting 3 months or more: **Keep** (it waits 3 months again) · **Plan for December** · **Let go**. The method's filter: what isn't worth rewriting probably doesn't matter.
- An idea remembers the day it was written or came from (`from:[[2026-11-21]]`); a let-go idea stays in the file, struck out with its day (`archived:…`).

## 1.2.6 · 29 Nov 2026 (Future by quarter, the month's Focus and Targets, Start the month as a book)
- **Future, one quarter per page** (like Carroll's three months a page): today Q4 2026 on the left, Q1 2027 on the right; ‹ › a quarter at a time. A month that has started is one line (its targets, what got done, **Open ›** to its Month page). A month ahead shows its **targets**, the lines waiting for it, and what your days already hold in it (faint, date first, click to open the day). **Add a target** per month; the add line writes into the month picked with the month buttons. The explanation line under the title is gone.
- **The Month page's "This month" box:** **Focus**, one of your intentions (Settings → Intentions), picked with a button, and **Targets**, the month's milestones as real lines with a tick (the method: the intention is the compass, the goals are landmarks). Home shows the month's focus two days in three. This replaces the Intention row.
- **Start the month is a book spread like Close the day:** last month in one look (each open target: Reached · Carry · Drop), still open (the new month · Later… a month ahead · Someday · Drop, "still worth it?" from the 3rd move), the new month's lines from the Future log (On the month · Target · A day… · Not yet), the focus, targets and routines to pause. A "When you start December" card beside it says what will happen; one Undo.
- **The Start diamond on the Month page,** in the Close the day spot: **Start December** (purple) in the last 3 days of November, the method's "set up the month at the end of the one before"; **Start November** (quiet) while the month you're in hasn't been started. Started early, everything lands in the new month as if it had begun. The dock's reminder on the 1st opens the same book.
- Targets live in each month's own file (`## Targets`), also for months ahead; the focus is `focus:` in the month's front matter.

## 1.2.5 · 29 Nov 2026 (Month as a record; the Timeline in time order)
- **Month, new left page: the month as a record.** Every day from the 1st to the last, a label per week, and **the lines you put on the month** under their day. Days with nothing chosen stay blank, like the notebook. The page opens at today ("today" line above today's row); the **Today** button brings you back after scrolling.
- **"To the month"** on any line of a day: in the line's button bar on the Day page, and on each line in Close the day. A line on the month shows "On the month"; press again to take it off. The line stays in its day: the month file only keeps a link to it (`## On the month` · `[[2026-11-15#^id]]`, Obsidian block links).
- **Write straight onto the month:** pick a day on the Month page and its own add line opens under it; the line is written into that day and put on the month. The picked day also has **Open the day** and **Take off** on its lines.
- **Routines per day:** "2 of 3 routines" on days you ticked any (only the routines asked for that day count).
- **The month's intention** on top, with Edit.
- **Month, right page:** Tasks this month (priorities first, then the rest by tag, Me first), the add line, the Future log's items for the month, and **the month in numbers** (done, open, on the month, routine days). The calendar grid and Coming up are gone (the Calendar has the month grid); the instruction line under the list is gone.
- **The Timeline reads top to bottom in time order** (panel and full page): the day so far (morning first), then **now**, then **Still to come**. It opens with now in view; the **Now** button scrolls back to it.

## 1.2.4 · 29 Nov 2026
- **Long lines wrap on the Timeline** (panel and full page) instead of being cut off with a sideways scroll bar.
- **The ribbons start from the spine:** Timeline's right edge meets the middle of the book, so Routines no longer sits on the book's rounded corner (report 28 Nov 23.39).

## 1.2.3 · 28 Nov 2026 (the compass and the ribbons with six pages)
- **The clock opens the Timeline; on the Timeline page it opens Day.** The four diamonds stay in place (← Day · → Future · ↑ Someday · ↓ Routines) and Month takes the place of whichever is the clock or the page you're on, so every page is one click away from every other.
- **The box under the clock follows the page before**, in the order Timeline · Day · Month · Future · Someday · Routines: Day shows **Rest of today** (new), Timeline shows Routines, Month shows Today, Future the month, Someday what's coming, Routines Someday.
- **Ribbons:** the six sit at full width again, ending at the book's right edge; Timeline is over the left page.

## 1.2.2 · 28 Nov 2026 (the Timeline gets its own full page, to try; report 22.51)
- **Timeline full page** (a new ribbon before Day): left, Still to come at the real time with the end and how long ("7.00 PM to 9.00 PM · 2 h"), the lines written under it, the now bar, and the day so far grouped; right, **Anytime today** (the open tasks without a time, as real lines you can tick, rank or give a time), the add line, **the day in numbers** (done, open, events, moved on, focus minutes, mood) and the Close the day diamond. No hour grid: only things that have a time sit at one.
- **Open tasks without a time are "still to come"**: the panel lists them under the timed items as **Anytime** (priorities first, numbered); the small sheet says "and 6 open tasks without a time".
- The panel's **Full page ›** opens the Timeline page (it opened Day).
- **The clock in the middle of the compass opens the Timeline** (it opened the Calendar and left the Book).
- A task with a time that's done stays on the timeline at its time (Japanese class at 7.00 PM), and shows in the Day page's schedule.

## 1.2.1 · 28 Nov 2026 (the Timeline, reports 22.23 / 22.25)
- **The Timeline, split at now** (option C): **Still to come** at the real time things happen (events, timed tasks, Close the day, Lights out), then the **now** bar, then **so far today** as a compact log, newest first, grouped Night · Evening · Afternoon · Morning. Lines written under a line stay under it; a time shows once per burst of lines written in the same minute; written times are lighter than the times things happen. Open tasks without a time stay on the Day page.
- Another day in the small sheet's Timeline shows that day's log the same way.
- The note's dash (and the other signs) sit centred on the line, not on the text's baseline.
- No "Me" chips on the Timeline (only other tags), as on the Day page.

## 1.2.0 · 28 Nov 2026 ("See it, do it": R7, the Close the day reports)
- **Rule R-visible:** anything you can do has a button where it applies, with its name on it. Typing and shortcuts stay, as faster ways in only.
- **Close the day, rebuilt** (one place: the book):
  - Left page: **Today** splits into **Done** and **Happened** (events aren't "done"), with the day's notes and = feelings, and "2 moved on · 1 cancelled". On my mind in plain text (several lines stay several lines), then the mood.
  - Right page: **Still open** with real buttons per line (Tomorrow · Next month · Someday · Drop). **Tomorrow** has the same add line as the Day page (kind, When, tag), writing into tomorrow, and tomorrow's lines as they will start (timed first), each with a **Priority 1–5** button.
  - Beside the book, **When you close** says exactly what the button will do. The intention is gone from here (it lives in Settings).
  - The **Close the day diamond** sits bottom right, in the same spot on the Day page: purple today, quiet on an older day you never closed, "Closed 00.35" afterwards (opens it again).
- **The day turns at midnight once it's closed.** Before 04.00 the app stays on yesterday only while yesterday is still open.
- **Times:**
  - A time keeps a task a task (`- [ ] 07.00–09.00 Japanese class`); it shows in the schedule and on the clock.
  - **When** on every task and event (in the line's buttons): day, **Starts / Ends** (a range is two clicks), and **Remind me** (Usual · Off · 5 · 15 · 30 min).
  - The add line's When shows its word, and a typed time shows as a chip.
- **The line's buttons:** Done · Priority · When · Kind (Task, Event, Note, Mood) · Move to, then Up · Down · Indent · Tag · Cancel · Edit, each with its name.
- **Ranked priorities:** Priority opens 1–5 · Not a priority (`- [ ] *2` in the file); ranks stay 1, 2, 3…. The Today card shows the next three open by rank, done ones fold into "✓ n done".
- **Still worth it?** From the 3rd move, Move to… asks first (Someday · Drop it · or keep moving it); Close the day says it next to the line.
- **Calmer:** the Me tag isn't shown on lines (only other tags are); an older day filled in later isn't red when you close it; new day files have no empty "## Top 3".
- **Fixed:** a picker opened on one page of the book showed under the other page; on yesterday's page Move to listed today twice (Today and Next day); a line moved 3 times lost its name in Close the day.

## 1.1.6 · 28 Nov 2026 (hotfix from trying Close the day)
- **Reports: Done no longer crashes.** Two reports written in the same minute made the list crash; they now stay apart, and ticking or archiving one touches only that one.
- **A range typed in front works:** "7-9 Japanese class", "07.00–09.00 …", "7.30 - 9 …", "7-9pm …" make 07.00–09.00 (or 19.00–21.00). Before, "7-9" saved "- 09.00 Japanese class" at 7.00.
- **Several lines "on your mind" stay list lines** when you close the day: the first is the = line, the others sit under it. Before, the extra lines went into the file as loose text. (27 Nov's file is left as you wrote it.)
- **The clock's seconds stay inside the diamond** from 10.00 to 12.59.

## 1.1.5 · 27 Nov 2026 (reports from filling in October)
- **Done vs cancelled, as in the Bullet Journal:** done changes only the mark (ticked diamond), the words stay readable; only a cancelled line (it no longer matters) is struck through, with ✕. "moved 3×" is red only while the task is still open.
- **Events can be ticked:** click the circle when it happened (`- (x)` in the file, `- (o)` while it's ahead).
- **Writing on another day:** on a day page that isn't today, typed day words stay words ("Prepare untuk WO besok" on 29 Oct stays on 29 Oct); the When key still sends a line elsewhere. The chips (where it goes, the time) sit under the line, so Add no longer jumps.
- **The report toast's Open** opens the Reports list in the app.
- **Fixed:** after Delete all data (with overlay mode on before), the Welcome screen couldn't be clicked; the window was left ignoring the mouse.

## 1.1.4 · 26 Nov 2026 (hotfix: moving)
- **Moving counts from the line's own day:** on a past (or future) day, "Next day" is the day after it, the next days follow it, and a typed "4 oct" means that year's 4 October. Before, it counted from today, so a move from 3 Oct to "4 Oct" landed in 2027.
- **Dates in another year say the year** ("→ Mon 4 Oct 2027").
- **Take a move back or change its date:** a moved line (› → Tue 1 Dec) shows **Bring back** (the copy goes, the line opens here again) and **Change date…** (a new day or month in one step, one Undo); both in the right-click menu too. A moved line no longer offers Done.

## 1.1.3 · 26 Nov 2026 (hotfix)
- **Fills any monitor:** on a screen that isn't 16:9 (2560 × 1440 above the taskbar) the dashboard covers the whole window instead of leaving a strip; things on the right stay at the right edge, the centre stays centred.
- **Future walks a quarter at a time:** ‹ › beside the ribbon (Now comes back); months that have started show their month plan, and the month pills let you write into any shown month, past ones too.
- **One "When" picker** for the day and the time (the calendar key on the add line): Today · Tomorrow · Next Monday, a month calendar, and a list of times every 15 minutes opening on the time coming up. A day click marks it, a time click takes both and closes, Done takes just the day; the line at the bottom says what you'll get. Replaces the hour grid and the separate day diamonds.

## 1.1.2 · 26 Nov 2026
- **Priority, as many as you like:** any task can be a priority (T, or Priority under a picked line), numbered in log order. The Top 3 on Home is the first three.
- **Intentions in Settings:** one per line (Settings → Days and tags → Intentions); Home shows one a day, taking turns, and updates as soon as you edit them.
- **Reports in the app** (Help → open reports, Settings → Reports → See reports, or Ctrl+K "See reports"): Open, Done and All; tick, reopen, change the words, archive (kept in done/archived.md), open a picture or video, copy a tab as Markdown. Every change has Undo.
- **Settings has a rail of sections** down the left, and each section is a card.
- **Line rows (reports 26 Nov).** Hover only lights a line; a click picks it and its buttons sit on their own row under the text (Done, Top 3, Move to…, ↑ ↓, tag, cancel, edit). Esc or a click elsewhere lets go.
- **Reorder any list:** drag a picked line (a sky line shows where it lands; the list scrolls at its edges), Alt+↑ / Alt+↓, or Move up / Move down in the right-click menu. What is under a line moves with it. Day, Month, Future and Someday.
- **Top 3 keeps its place:** a priority task is marked where it is written (`- [ ] * …`, the bullet-journal priority sign) and shows ① ② ③ in the log. Old files move their Top 3 back into the log the first time Top 3 is changed.
- **Notes and moods can sit under a line:** Alt+→ (Put under the line above) and Alt+← (Bring it out); they show indented with a thin guide.
From the first evening of filling in old days (reports 26 Nov).
### Fixed
- No grey flash when a sheet opens or changes size in overlay mode.
- A full page no longer steps back when you click the app behind.
- The window stays above the taskbar on every monitor.
- Undo on the toast is readable in dark mode.
- Lines written into an old day don't get today's clock time; ticking an old day's task doesn't either.
- Right-click → **Report this…** is always the first item again (a quick right-click once archived a line).
### Changed
- **‹ › on every Book page,** also on today and this month, so older days and months are one click away; the week row has its own ‹ › for a week at a time.
- **The add line is compact:** one key for the kind of line (Task, Event, Note, Mood) with a small menu, a **time picker** (makes it an event) and a **tag picker**. Typing still works as before.
- **Done tasks are clear:** a ticked sky diamond and the words struck through.
- **Long lines wrap** so you can read them (the Today card keeps one line each).
- **Click a line's tag** to change it.
- **Right-click a line → Make it a task / an event / a note / a mood.**
- Future offers task, event and note.
- Fewer hint lines: "Nothing logged yet" instead of instructions.

## 1.1.1 · 26 Nov 2026

Fixes from the first days of use, and two new things. Your journal files and settings carry over as they are.

### New
- **Move to the main monitor and back** for comfortable typing: the **Monitor** key in the strip (shown with two monitors), the tray (✓ On the main monitor), the right-click menu, Ctrl+K, or **Ctrl+Alt+M** from any app. It comes forward with the keyboard; the same key sends it back. It always starts on the side monitor.
- **Delete all data** (Settings → Start over): type "delete" to confirm. A zip of everything goes to the backups folder first; then the journal is emptied and the settings reset, and the dashboard starts like a fresh install.
### Fixed
- In overlay mode Settings, Search, Capture, Help and the expanded sheets step back and hide like everything else; Settings closes on a click outside.
- The Focus card stays open when you click elsewhere (Esc closes it); Hide, Overlay and Settings don't close what's open.
- Leaving a full page no longer squashes it; the Timeline draws its marks; a stale tooltip goes away.
### Changed
- **+ on the Today card opens Today's log** with the add line at the bottom, so you see the list as you add; a new line flashes.
- **Lines have mouse actions everywhere:** "Done" and "Top 3" on hover, and a right-click menu in words (Done, Make Top 3, Move to…, Tag, Edit, Cancel, Archive).
- The add line has a real **Add** button.

## 1.1.0 · 21 Nov 2026

The first update since 1.0: the restructure (R0–R6), dark mode and a run-through. Your journal files and settings carry over as they are.

### New
- **Dark mode.** Navy glass outside, the journal stays warm paper. Settings → Theme: **Day and night** (light from 06.00, dark from 18.00; the default), Follow Windows, Light, Dark. It fades over a second when it switches.
- **Ctrl+K is a palette.** It finds commands and pages ("dark" → Settings, "mon" → Month) as well as lines. Enter opens the small sheet; Shift+Enter the full page.
- **Type to capture.** Start typing on Home and Capture opens with what you typed.
- **Help (?).** Every key, generated from one list, plus how lines work, Report a bug or idea, your open reports, the log folder and the version.
- **Hide the dashboard.** The Hide key, the tray icon or **Ctrl+Alt+H** from any app; closing the window hides it too.
- **Shown, stepped back, hidden.** In overlay mode a click on the app behind steps the dashboard back for a few seconds.
- **A proper tray.** Left-click hides or shows it; the menu has Show dashboard, Capture, Overlay mode, Hidden, Settings and Quit.
- **Fits any monitor and Windows scaling,** and refits when they change.

### Changed
- **Home:** the Today card carries the date and greeting; a staggered keycap dock; Hide · Overlay · Settings on the bottom-right edge, on every screen.
- **Sheets** float from their card and fit their content, with one header row; one way to change level: Open › · Expand · Full page ›.
- **One look everywhere:** Phosphor icons, one list row, keycap buttons, tooltips with keys, nothing smaller than 12 px.
- **One time format:** the 12/24 h setting reaches every time in the app.
- **Calmer:** one evening signal; red only means late (moods and Sunday aren't red); no instruction lines on the screens (they're on Help).
- **Settings** holds only settings.

### Fixed
- In overlay mode every button and tab takes its own click (the Book's ribbons let clicks fall through).
- A day on the This week card and a Search result open the small sheet instead of jumping to a bigger level.
- A time right after a day word ("tmr 15.00") makes an event; a price ("2.50") stays text.
- Undo can't take back the wrong change, and it names what it undid.
- Contrast: text passes 4.5:1 in light and dark (white on sky stays, as decided).
- Keyboard: every diamond key shows a focus ring.

### Under the hood
- Window permissions per window with a test; no browser behaviour (F5, Ctrl+P, Ctrl+F, the browser menu) in the installed app; a strict content policy; a log file.
- Every colour is a token (a test allows no raw colours), so themes only change values.
- `npm run visual` takes screenshots of 26 screens to look at before a change ships.
- 137 tests.

## 1.0.0 · 17 Nov 2026
The first version: the journal (Day, Month, Future, Someday, Routines), the Book, the Calendar, Focus, Capture, Search, Close the day, Month start, the overlay.
