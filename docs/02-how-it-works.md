# 02 · How it works (the app as it is on 28 Nov 2026, 1.2.0)

_This describes what the code does today, not plans. Sizes and colours are in 03, the rules behind the layout in 05._

## 1. Home
```
 ┌ Today · 20 Friday ───┐                              ┌ This week ──────┐
 │ "Be actionable…"     │                              │ Mon … Sun       │
 │ ① ② ③ Top 3          │                              │ Next · 23.30 …  │
 │ 6 open · 10 logged   │                              └─────────────────┘
 │              Open ›  │
 └──────────────────────┘
 [Focus card]  ← docked just above the clock when open
 ◇ CLOCK  ◇Focus           ◇ ◆HOME◆ ◇                                ◇Settings
   [pill: what's next]      reminder · Home · Search   Monitor · Overlay · Compact · Hide · Settings
```
- **Today card** (Journal, top left): the title tag, the big date with the greeting and today's intention in handwriting, the Top 3 (tick with the mark), the + key for adding, "6 open · 10 logged" and "Open ›". Shows the Focus time so far on a task that has some. (A separate date header only shows when the Today card is switched off.)
- **The keys bottom right** (on every screen, full pages too; 1.5.1): in Full all of them, always: **Monitor · Overlay · Compact · Hide · Settings** (Hide next to Settings: used most). **Monitor**: to the main monitor and back (only with two monitors; "Back" while there). In Compact only a **More** key; a click slides out **Monitor · Overlay · Full · Hide · Settings** beside it (Full where Compact is in Full), and it folds on a second click (it says Close), a key's job, Esc, a press anywhere else or a click on the app behind (that click does nothing else). One tab stop, arrows move inside it.
- **Full and Compact** (1.5.0, renamed from Quiet in 1.5.1): **Full** is the screen above. Go into **Compact** with the **Compact** key, right-click or Ctrl+K: one press closes whatever is open (sheets, tools, a full page, the menu; the Focus card stays), except a sheet you're writing in, which stays open and keeps Full ("Still writing there: Compact waits"). Only **a click on the small clock** or the **Full** key brings Full back (while Focus runs the clock opens the Focus card), and the dashboard remembers which. **Compact is a reading room** (any monitor): **Home keeps its menu**; a page on a shelf opens as its **full page**, and so does anything that would open a sheet (the pill, a Search result); closing it comes back to Compact. **Focus is the exception:** its Open ›, Expand and Full page › work as in Full (a quick look). Settings, Search and rituals open over Compact. **Compact**: no cards; a small clock (just the time) in the bottom-left corner with the **Focus key** (icon only) on its shoulder and the pill beside it; Home alone, smaller, in the middle; the More key. The Focus card opens just above the small clock, and while Focus runs the small clock is the timer. **Compact on the main monitor** (Settings, on by default, two monitors): moving to the main monitor with nothing open goes Compact; moving back brings back the view it had.
- **This week card** (Calendar, right): seven days with diamond dates, dots and "n planned", ✓ on closed days, and the next timed thing.
- **Focus card** (Focus): appears when you press the Focus diamond by the clock. It sits just above the clock. ✕ or Esc closes it, and so does a click on the app behind or on empty space (not a press on the dashboard's cards or keys).
- **The main clock** (bottom left), a diamond:
  - **Ring:** a 24-hour day (top 00 · right 06 · bottom 12 · left 18). The part of the day already gone is coloured like the sky at that hour; today's events are blocks on the ring; Close the day is a purple diamond; now is a sun (a moon at night).
  - **Inside:** a small horizon with the sun rising and setting, a seconds ring, and the time with ":ss" (12 or 24 h, set in Settings).
  - **Click:** opens the Calendar (Month). While Focus runs, it becomes the timer and a click opens the Focus card.
- **The pill** beside the clock ("what's next"): the most pressing thing, from any module. One click opens the one place it came from (§7).
- **The dock** (bottom centre):
  - **Reminder key:** "6 open" by day; "Close day" (purple) from 21:00; "Late" (red); "Month"; "N days" (quiet days); "Closed".
  - **Home:** opens the menu. Module keys unfold in a zigzag, and a module opens its pages on a glass shelf above. In Compact Home stands alone and smaller, and still opens the menu (pages open full there). Home turns red while something is late and the reminder key isn't already saying so (in Compact, whenever something is late).
  - All dock and Focus keys are the same **keycap** diamond (sharp corners, a pressed edge, the label under it).
  - **Search.**
- **Cards can move sides:** Settings → Home layout puts each card on the left column or the right side.

## 2. The four levels (the same for every module)
| Level | What | How you get there | How you leave |
|---|---|---|---|
| 0 · card | the module's card on Home | always there (Focus: on demand) | — |
| 1 · small sheet (was "peek") | quick pages under the card (tabs; ← → flip) | click the card, or **Open ›** | Esc / Close / click outside |
| 2 · panel | the module's pages, bigger, with tabs | the card's **title tag**, **Open panel ›**, or a link | Esc · ‹ Peek |
| 3 · full page | the whole screen | **Full page ›** | Esc → back to what was open · ‹ Panel · Home |

- **A small sheet has one header row** (since R4c): the page tabs on the left; ⇄ linked, **Expand** and **Close** as icon keys on the right (each says its name and key in a tooltip). It is as tall as its content, up to the room it has, and grows or shrinks smoothly; it floats under (or above) its card and never covers the Focus card.
- Bigger levels keep the words **Expand · Full page › · ‹ Smaller** (Peek and Panel are gone from the screen). The page stays the same at every level (Week sheet ⇄ Week panel ⇄ Week full page).
- A peek **reopens on the page you saw last**.
- Moving between levels **grows or shrinks** the frame into the next one (off with Reduce motion).

## 3. Two sides (how several things are open at once)
- Home has a **left side** and a **right side**. Each side holds **one** peek or **one** panel; the sides don't affect each other. So the Journal (left) and the Calendar (right) can both have a peek or a panel open.
- Something new for the same side **replaces** what was there.
- A **panel covers its own column**; the cards under it are hidden.
- **Centre tools** (Search, Capture) open in the middle and take no side; whatever is open stays open under them.
- **Linked day:** with both sides open, "⇄ linked" shows on the peeks. Picking a day in the Calendar (Agenda, Week, Month, or the This week card) makes the Journal's Timeline or Day show that day ("‹ Back to today" returns). Open panels follow too. Click ⇄ to unlink.
- **A day on the This week card** (unlinked, since R4d S1) opens the Calendar's small Week sheet with that day marked, like every other card opens its small sheet.
- **Closing (since 19 Nov, `00-compass.md` §3):** peeks, centre tools, the add line and the menu are *light*: a press anywhere outside closes them and the press still does its job. A press on a card closes only that card's side; a press inside one side keeps the other side. Panels and Settings close the same way (since 20 Nov), except while you're writing in them. In overlay mode the press that closes a sheet lands on the dashboard and doesn't also reach the app behind (1.5.0); the next one does.
- **Esc order:** Welcome → the add line → a ritual → a centre tool → the side opened last → the other side → a full page (it brings back what was open before it). Only the Close button Esc will close shows the `Esc` key.

## 4. Journal (module)
**Pages:** Timeline · Day · Month · Future · Someday · Routines (peek tabs and panel tabs in this order; the full page has ribbons Day · Month · Future · Someday · Routines).
- **Timeline:** today on a time line: events, plus notes, moods and done tasks at the time they were written. Shows "now", the next event ("in 21 min"), Close the day and Lights out (23:30). Its full page is Day.
- **Day:**
  - **Contents:** one log in the order it was written (priorities marked in place), the routines due today as tick chips, and the open line at the end.
  - **Other days:** ‹ › beside the ribbon walk a day at a time (always shown; "Today" appears when you're away); the week row has its own ‹ › for a week at a time. Lines written into a past day get no clock time.
- **Month:** a calendar of date diamonds (dot = something written that day) and Coming up (events from today, open tasks from tomorrow), then the month's Top 3 and Also this month. Pick a date and the open line writes to that day.
- **Future:** a quarter: last month, this month and the next months, with dated plans shown inline ("Cousin's wedding · 18 Oct"). Month pills choose where a line goes.
- **Someday:** ideas with "plan it" (→ this month, a Future month, or a day), and Picked lately.
- **Routines:** each routine with its rhythm, the last 14 days as diamonds, "N of M on track" over a rolling 7-day week. Hover to pause or edit. "Every day" stays on track after one miss; "whenever" isn't counted.

**Writing a line (the open line, on every page):**
- **Kind of line:** one key (◇ Task ▾) opens a small menu: Task · Event · Note · Mood; Tab cycles them. **When key** (see below). **Tag:** the chip is a picker (Me by default).
- **Shortcuts as you type:**
  - `15.00` or a range `7-9` / `07.00–09.00` / `7-9pm` sets the time, at the start, right after a day word ("tmr 15.00") or after "at". **A time keeps the kind** (since 1.2.0): a task with a time stays a task (`- [ ] 07.00–09.00 …`), shown in the schedule and on the clock. A price ("2.50") stays text. The time chip follows the 12/24 h setting.
  - The typing area keeps at least 140 px; chips and Add wrap below it.
  - `#wo` tags it (the default tag is Me).
  - Day words and dates ("fri", "tmr", "besok", "21 nov", "next week") send the line to that day; a chip shows where it will land, and × on the chip keeps the words as text.
  - The **When** key (with its word) picks a day and a time: Today · Tomorrow · Next Monday, a month, and a time list with **Starts / Ends** (picking a start turns to Ends, so a range is two clicks).

**A line (picked, not hovered):** hover only outlines a line. A **click picks it** (a sky edge) and its buttons sit under the text, every one with its name (rule R-visible, 1.2.0): **Done** · **Priority** · **When** (day, Starts/Ends, Remind me: Usual · Off · 5 · 15 · 30 min) · **Kind** (Task · Event · Note · Mood) · **Move to…** (Plan it on Someday); then the labelled diamonds Up · Down · Indent/Outdent (notes and moods) · Tag · Cancel · Edit. Esc or a click elsewhere lets go. Right-click has the same in words. The usual tag (Me) isn't shown on lines; other tags are.
- **Reorder:** drag a picked line (a sky line shows where it lands; near the list's edge it scrolls), Alt+↑ / Alt+↓, or Move up / down in the right-click menu. What is under a line moves with it. Day, Month, Future, Someday.
- **Under a line:** notes and moods go under the line above with Alt+→ and back out with Alt+← (indented, with a thin guide; in the file, an indented list item).
- **Priority:** any number of tasks, marked where they are written with a rank (`- [ ] *2 text`); the Priority button opens 1–5 · Not a priority, and ranks stay 1, 2, 3…. The **Top 3** on Home is the next three open by rank; done ones fold into "✓ n done".
- **Moving** keeps the original as "› moved to …"; the copy counts "moved 3×" (red from 3). Moving back reopens the original, with no third copy. From the 3rd move, Move to… asks **"Still worth it?"** (Someday · Drop it · or keep moving it).

**Row keys:** ↑ ↓ rows · Alt+↑ ↓ move it · Alt+→ ← under / out · Space done · E or Enter edit · T priority · M move · # tag · Esc let go · double-click edits.

**Full page (the Book):**
- **The spread:** an open book (dotted paper, spine, bookmark, ribbon tabs).
- **Right column:**
  - The **capture bar** writes to the open page. `/t /f /s /r` send a line to Today, Future, Someday or a Routine, and the bar also searches.
  - The **compass** is the clock with the other pages as diamonds: ← Day · → Future · ↑ Someday · ↓ Routines, and Month takes the slot of the page you're on. The arrow keys work the same way.
  - One **widget** per page.
- **Day spread:** the log on the left; on the right this week, the schedule, On my mind (free text), the mood and the **Close the day diamond** (bottom right, the same spot as in Close the day): quiet by day, purple from 21:00, quiet on an older day nobody closed (never red), "Closed 00.35" after (opens it again).

## 5. Rituals and evening states (Journal)
| State | When | Shows |
|---|---|---|
| Day | before 21:00 | reminder diamond "3 left" |
| Close | from 21:00 (Settings) | purple "Close day" key + the pill; a Windows notification once (since R4c the strip under Today is gone: one evening signal) |
| Late | the day isn't closed by 01:00, or yesterday was used but not closed | red "Late" key; "Close yesterday" |
| Closed | after closing | lilac "Closed" |
| Quiet days | days with nothing written since the last used day | purple "N days"; one optional line per day or Skip all ("Welcome back" after 3+ days) |
| Month start | the first days of a month, when last month had a plan or Future holds items | "month" diamond; waits for daytime (Close the day comes first in the evening) |

**Close the day** (since 1.2.0 one Book spread, purple; red only for yesterday left open or a late night):
1. **Today**: Done (ticked tasks) · Happened (events) · Noted and felt (notes and = lines), and "2 moved on · 1 cancelled".
2. **On my mind** (plain text; each line becomes a = line, the extra ones under the first) and the mood (5 words, drained → great).
3. **Still open**, a row of buttons per line: Tomorrow · Next month · Someday · Drop (from the 2nd move it says "still worth it?").
4. **Tomorrow**: the same add line as the Day page (kind, When, tag), writing into tomorrow right away, and tomorrow's lines as they will start (timed first), each with a Priority 1–5 button.

Beside the book, **When you close** lists what the button will do (which day closes, what moves where, what tomorrow starts with, what's dropped). The big purple diamond (bottom right) closes; Later goes back. Everything about today is written at the button, so one Undo takes it back. The intention isn't asked here (it lives in Settings).

**The day turns at 04.00, or at midnight once it's closed:** between 00.00 and 04.00 the app stays on yesterday only while yesterday is still open.

**Month start** (3 steps): last month's open tasks (carry over · Someday · drop) → this month's Future items → routines to pause or re-rhythm + the month's intention.

**The day clock:** a journal day runs **04:00 → 04:00** (01.30 belongs to the day before), **unless that day is already closed: then the new date starts at midnight** (1.2.0). Close from 21:00 · late after 01:00 · lights out 23:30, all in Settings.

## 6. Calendar (module, read-only)
- **What it shows:** everything any module puts on a date (today: the Journal's events, planned tasks and today's Close the day). It never adds anything itself; you add in the Journal or with Capture.
- **Pages:**
  - **Month:** a table with the first lines per day, "+n more", ✓ for closed days and the picked day below; the full page adds "On this day, a year ago".
  - **Week:** seven columns of cards (time or "to do", tag-colour bar, a now line); "Show hours ›" switches to an hour grid.
  - **Agenda:** days from tomorrow in two columns; empty days are named at the bottom.
  - **Activity:** the action log as sentences ("Finished **Room cleanup**", "Moved **Request reimbursement** to Fri 20 Nov", "Focused **25 min** on WO closing"), with "What matters" / "Everything", filters by kind, and search. The full page has **Export as Markdown** (writes `Calendar/Activity/<month>.md`) and Copy a day as text.
- **Peek pages:** Month · Week · Agenda · Activity. The card's "Open ›" opens the page you saw last; the pill opens Agenda.
- **Opening a day** from the Calendar: if the Journal is open on the other side and linked, it follows; otherwise the Journal's Day panel on that date.

## 7. The pill: what's next
Each module suggests, and the lowest rank wins:

| Rank | Suggestion | From | Click opens |
|---|---|---|---|
| 10 | an event within the hour ("21.30 adadeh · in 21 min") | Journal | Timeline peek |
| 20 | Close the day ("ready when you are" / "it's late") | Journal | the ritual |
| 25 / 35 | an event within 3 h / later today | Journal | Timeline peek |
| 30 | the first open Top 3 task ("Next: … · start Focus") | Journal | the Focus card with that task picked |
| 80 | the first thing in the coming week ("Fri 20 · 15.00 Rina's fitting · in 3 days") | Calendar | Agenda peek |
| 90 | "Nothing else today · rest well" | Journal | Timeline peek |
| 99 | "All clear · nothing waiting" (no module suggests anything) | core | — |

- **Little reminders** (Settings → Notifications, e.g. "Drink some water"):
  - **When (since 20 Nov, only at natural breaks):** on every Focus break; for a minute right after you finish or change something (at most every 30 min, never over events or Close the day); and in turn while nothing is waiting (a new one every 10 min). Never while a Focus session runs. Ranks live in one table, `core/rules/ranks.ts`.
  - **Putting one away:** a click hides reminders for at least 30 min and shows what's next.
- **Snoozed** events say "snoozed · back 18:55".

## 8. Focus (module)
- **Focus card** (by the clock; opened by the Focus diamond, by the clock while a timer runs, or by the pill), a thin strip:
  - **Idle:** [Focus] [task ▾] [25 min ▾] [Start]. Under it: today's total, the daily-goal diamonds (gold when reached), Open › and Close. The panel has Pomodoro · Timer · Stopwatch tabs and "Pick another task".
  - **Task menu:** your Top 3, "any open task: type to find", or No task.
  - **Length menu:** 25 min, 50 min, Other length…, Stopwatch.
  - **Running:** the task, Pause/Resume · Stop · +5, and "round 2 of 4 · break at 21.40 · the time is on the clock".
  - **Break:** "break · 4.12 left", Skip break, and a little reminder.
- **Pomodoro:** 25 / 5, a 15-minute break after the 4th round. Also a Timer (a plain countdown, in the panel) and a Stopwatch.
- **Done:** a soft chime and a purple card: "Focus done · 25 min · written in today's log". "What got done?" adds a note to the line. Then Start break · One more · Done.
- **The log line:** `◷ 25 min focus 14.00–14.25 · outline done`, written under the task (or at the end of the log). Stopping early logs what was worked (if at least a minute).
- **While running,** the main clock is the timer (ring = time left, purple on a break) and still shows the time of day. It keeps counting through sleep and restarts.
- **Peek:** Today (the day strip and its sessions) · Week (a bar per day). It opens above the Focus card; the Today card steps aside while it's open.
- **Panel:** the full controls, today's sessions and this week. **Full page:** today, this week, by task, the month, streak, best focus time, with the main clock big.
- **Settings → Focus:** daily goal (default 4) and break reminders on/off.
- **History** comes from the action log; there are no Focus files of its own.

## 9. Tools (core)
- **Capture:**
  - **From any app:** Ctrl+Alt+. opens a small box on the monitor the mouse is on. Enter writes the line and the box goes away, so you're straight back in your app. The dashboard says "Added · Undo".
  - **On Home:** the same box from the menu, in the centre.
  - **Where lines go:** Tab changes the mark; `/f /s /r` and day words decide where it lands, and a chip says so before Enter.
- **Report** (Ctrl+Alt+/ from any app, or right-click → **Report this…** anywhere in the dashboard; added 19 Nov):
  - Takes a screenshot of the monitor under the mouse (a red ring marks the mouse), then opens a small box over it.
  - Pick "Something is wrong" or "An idea" (Tab switches), write a line, Enter saves; Esc throws it away.
  - **Pictures and videos, as many as you like:** the screenshot (× removes it), Ctrl+V pastes pictures (Win+Shift+S first) and copied videos (Snipping Tool's Copy button, or Ctrl+C on a file in a folder; up to 100 MB each, bigger ones by drop or Add files…), drop files on the box, or **Add files…**. A screen recording made in the last 15 minutes (Snipping Tool Win+Shift+R, or Game Bar Win+Alt+R; found in `Videos\Screen Recordings`, `Videos\Captures`, `Videos`) is offered as "▶ Add your screen recording". Your own files are copied, never moved.
  - Each report goes to `feedback/REPORTS.md` in the project folder (pictures and videos in `feedback/shots/`), with what the dashboard was showing (Home or full page, both sides, tool, ritual, Focus, overlay). Without the project folder: `Dashboard reports` next to the journal folder.
  - **Right-click → Report this…** puts the ring where you right-clicked and adds what you clicked (its labels, the card it sits in, its text). Text fields keep the normal copy/paste menu.
  - The dashboard says "Report saved · N open" with **Open** (REPORTS.md) and **Undo** (removes that report and its copied files). The folder can be changed in Settings → Reports (per PC). Claude reads the list in one session and ticks what is fixed.
- **Search, the palette** (the Search diamond or Ctrl+K on Home, in the centre; since R5 21 Nov it also finds **commands and pages**: "dark" finds Settings, "mon" the Journal's and the Calendar's Month; they come first, then lines, then the typed text):
  - **What it searches:** every journal page; "show archived" adds the Archive. Every typed word must appear (any order, accents and capitals ignored). Results are grouped by page, days newest first.
  - **Using a result:** ↑ ↓ pick. **Enter** opens it in the small sheet with the line lit up (a day, Future, Someday or this month in the Journal's sheet); **Shift+Enter** opens the full page (since R4d S2). Another month or an archived line always opens the full page.
  - **Typed text:** two rows under the results, "Log … to today" and "Keep … as an idea in Someday". Enter always does the highlighted row; nothing is saved unless you pick it.
  - **Before you type:** Recent and Quick (Capture, Close the day, Focus, Hide the dashboard, Settings; from the command list).
- **Reports** (Help → "N open reports", Settings → Reports → See reports, Ctrl+K "See reports"; 1.1.2): Open · Done · All; tick or reopen, change the words (the note Claude added stays), archive (moved to done/archived.md), open a picture or video, copy the tab as Markdown. Every change has Undo.
- **Settings** (a panel on the left; a rail of sections down its left side, a card per section, 1.1.2). **Intentions** (Days and tags): one per line, Home shows one a day, taking turns:
  - **Look:** **Theme** (per PC): **Day and night** (default: light from 06.00, dark from 18.00; Windows has no schedule of its own) · Follow Windows · Light · Dark. The switch fades over a second (instant with Reduce motion) and works in every window, Capture and Report too. Reduce motion.
  - **Overlay:** Overlay mode, Always on top, **Two clicks behind: Compact** (Off · back after 3 / 5 / 10 / 30 s · until I go back to Full; default 5 s); **Compact on the main monitor** (two monitors).
  - **This PC:** Start with Windows.
  - **Home layout:** each card left or right.
  - **Days and tags:** the tag manager, a new day starts at, **Time format** (12 / 24 h; every time in the app follows it).
  - **Journal:** close-the-day time, late time, the close-day pop-up.
  - **Notifications:** event reminders (Off · 5 · 10 · 15 · 30 · 60 min; a line's own `remind:` wins), the little reminders and how often.
  - **Focus:** the daily goal and break reminders.
  - **Also:** shortcuts (Capture, Report and Hide; a shortcut another app already holds says "taken"; "All shortcuts" opens the sheet); Reports (folder, open count, View, Open folder, Change…); files and safety (journal folder, daily backup with Back up now, error log); Modules on/off with **Restart** (blue "Restart to apply" while changes wait); the version and open reports at the bottom.
- **Tag manager:**
  - **Rename and recolour:** only `settings.json` changes, never a journal file.
  - **New tag:** "+ New tag".
  - **Delete:** moves that tag's lines to Me (with Undo). Me can't be deleted.

## 10. Feedback, safety, the window
- **Undo:** every change is a command that can be undone from its toast ("Done · Room cleanup · Undo"; ticking shows one too). Undo names what it took back ("Undone: Done · …"). A change without a toast removes an older Undo toast, so Undo never takes back the wrong thing. Undo refuses if the file changed since (for example in Obsidian) and says why.
- **Tooltips:** every icon key says its name (and key) after half a second, or at once on keyboard focus; any key press or click hides it.
- **Problems:** a friendly card ("That didn't work") with Details, Copy details, Open log folder, Reload and Dismiss. Details go to the log file too.
- **Event reminders:** 15 min before by default. A card top right (Snooze 5 min · Open Day) plus a Windows notification. They only fire while the app runs.
- **Safety:**
  - **Daily backup:** a zip of the whole journal to `D:\Dashboard backups`, the newest 14 kept, made at start and at each new day.
  - **"Not saved":** a red chip if a file can't be written; the app retries every 30 s and nothing typed is lost.
  - **Delete all data** (Settings → Start over, since 22 Nov): the row opens a box; type **delete** to unlock the button. A zip of everything goes to the backups folder first (`before-delete-<date>-<time>.zip`, never pruned; if the zip fails nothing is deleted). Then `Days/`, `Months/`, `Journal/` and `.dashboard/` go, this PC's settings are cleared (the journal folder's place and the PC name stay) and the app restarts at the Welcome screen. Files the dashboard didn't make (a .rar, `.obsidian/`) stay, as do the backups and the reports. Start with Windows stays as Windows has it.
  - **Log:** errors and app events go to the app's log file (1 MB, one old copy kept); Settings and the problem card open the folder.
- **Files changed outside the app** (Obsidian) show up within about 2 seconds.
- **The window:**
  - **Placement:** borderless and transparent, it fills the side monitor above the taskbar (its work area); it refills if that monitor or its scaling changes. The 1920×1080 stage is zoomed to fit any monitor size or Windows scaling.
  - **Behaves like an app, not a page:** no browser right-click menu, F5, Ctrl+P, Ctrl+F or zoom in the installed build; a strict content policy (only the app's own code runs).
  - **Full · Compact · Hidden** (1.5.0/1.5.1): Full and Compact above. **Hidden** (until you bring it back): the Hide key, a left-click on the tray icon, **Ctrl+Alt+H** from any app, or closing the window (Alt+F4 hides, it doesn't quit). In overlay mode Hidden leaves only a **Show** key, fully visible, bottom right (red when something is late); as a window it minimises.
  - **Main monitor and back** (since 26 Nov, for comfortable typing): the Monitor key, the tray, the right-click menu, Ctrl+K or **Ctrl+Alt+M** from any app moves the dashboard to fill the main monitor, shows it and gives it the keyboard; the same again sends it back to the side monitor. It always starts on the side monitor, and the monitor watch keeps it on whichever one it's on.
  - **Tray:** left-click hides or shows; right-click: Show dashboard, Overlay mode ✓, Hidden ✓, On the main monitor ✓, Capture, Settings…, Quit. The tooltip says the state. Only one copy runs at a time (starting it again shows the dashboard).
  - **Overlay mode:** click-through on empty space (diamonds count only their diamond shape), and it never takes the keyboard from the game unless you click into a text field. **One click on the app behind changes nothing** (a missed click is safe). **Two clicks behind** (a double-click counts as one; the second within 10 s; never while a sheet or full page is open, and the click that closes something never counts: the count starts once nothing is open) step into **Compact**, and Full comes back a few seconds after the last click behind (Settings → "Two clicks behind: Compact"). Compact you chose stays.
  - **Start with Windows:** a Windows Run entry, switched in Settings.
- **First launch** asks for the journal folder and shows "Welcome, Chiesa". **Welcome back** shows after 3+ days away.

## 11. Keys
| Key | Does |
|---|---|
| Ctrl+Alt+. | Capture from any app |
| Ctrl+Alt+/ | Report a bug or idea (with a screenshot) |
| Ctrl+Alt+H | Hide or show the dashboard (from any app) |
| Ctrl+Alt+M | Move the dashboard to the main monitor and back (from any app) |
| Ctrl+Alt+C | Compact ⇄ Full (from any app; while Hidden it shows the dashboard first) |
| Right-click | the quick menu: Report this… · Capture a line · Search · Focus · Compact: just the clock / Full: show everything · Overlay mode · Hide the dashboard · Settings · Help and shortcuts (from the command list, each with its key; ↑ ↓ Enter) |
| Ctrl+Z | undo the last change (the last 20, one per press; only when the dashboard has the keyboard and you're not typing; the toast says what was undone) |
| Ctrl+K | Search (on Home); focuses the capture bar on the full page. In Search: Enter small sheet, Shift+Enter full page |
| ? | **Help** (since R6): every key (generated from the command list, the ones that do something can be tried), how lines work ("Good to know"), Report a bug or idea, open reports, the log folder, the version |
| A letter on Home | **Type to capture** (R5): opens Capture with what you typed (not on the full page, not while something has the keyboard) |
| Esc | closes the top thing (order in §3) |
| ← → | flip the peek's tabs (the side Esc would close; not while typing) · compass on the full page (with ↑ ↓) |
| Tab | change the mark on the open line |
| ↑ ↓ Space E Enter T M # | row actions (§4) |
