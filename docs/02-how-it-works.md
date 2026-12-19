# 02 · How it works

_What the code does today, not plans. Sizes and colours are in 03, the rules behind the layout in `foundation.md`. Per-version detail: `app/CHANGELOG.md`._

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
- **This week card** (Calendar, right): seven days with diamond dates, dots and "n planned", ✓ on closed days, and the next timed thing. **Hover a day (1.16.0):** after the tooltip's moment (at once when the day gets keyboard focus) a **hover list** shows "Fri 20 Nov · 11 planned" and that day's own things: timed ones in time order, then the to-dos ("to do"), up to 5, then "+N more"; outside calendars stay out, as the count does. A click still opens the day.
- **Focus card** (Focus): appears when you press the Focus diamond by the clock. It sits just above the clock. ✕ or Esc closes it, and so does a click on the app behind or on empty space (not a press on the dashboard's cards or keys).
- **The main clock** (bottom left), a diamond:
  - **Ring:** a 24-hour day (top 00 · right 06 · bottom 12 · left 18). The part of the day already gone is coloured like the sky at that hour; today's events are blocks on the ring (two at the same time: the second on a thinner inner band, 1.6.1; outside calendars' events thin in their colour, 1.7.0); Close the day is a purple diamond; now is a sun (a moon at night).
  - **Inside:** a small horizon with the sun rising and setting, a seconds ring, and the time with ":ss" (12 or 24 h, set in Settings).
  - **Click (Full):** opens the Calendar (Month), a second click closes it. While Focus runs it is the timer, and a click shows or hides the Focus card. **In Compact** a click on the small clock always brings Full back. Hover lights the clock's frame; a mark on the ring under the pointer lights up and says what it is under the time ("9.00 AM Drink my medicine"). Reminders are small dots, events blocks. **Things at the same time share one wide hover (1.13.2):** the whole group lights up, and **(1.16.0)** a hover list shows at once beside the clock: "1.30 PM · 3 planned" and each thing with its time and tag (an outside event with its calendar, "· Work"); the date stays under the time. A click opens the Calendar on today.
- **The pill** beside the clock ("what's next"): the most pressing thing, from any module. A click opens the one place it came from, a second closes it (§7).
- **The dock** (bottom centre):
  - **Reminder key:** "6 open" by day; "Close day" (purple) from 21:00; "Late" (red); "Month"; "N days" (quiet days); "Closed".
  - **Home:** opens the menu. Module keys unfold in a zigzag, and a module opens its pages on a glass shelf above. In Compact Home stands alone and smaller, and still opens the menu (pages open full there). Home turns red while something is late and the reminder key isn't already saying so (in Compact, whenever something is late).
  - All dock and Focus keys are the same **keycap** diamond (sharp corners, a pressed edge, the label under it).
  - **Search.**
- **Cards can move sides:** Settings → Home layout puts each card on the left column or the right side.
- **Clicks answer, and a second click closes (1.5.3–1.5.7):** a press snaps in fast and settles back; hover changes colour and shadow, never position (keys sink onto their edge; cards get a sky edge, violet on Focus, and give a little; ticking done pops). **Everything that opens something toggles it:** a click on Today, This week or the Focus card opens its sheet, a second closes it (Open › only opens); the clock and the pill the same (below). A click while a sheet is still growing does nothing, so quick clicks never close the Focus card. Reduce motion keeps only the colours.

## 2. The four levels (the same for every module)
| Level | What | How you get there | How you leave |
|---|---|---|---|
| 0 · card | the module's card on Home | always there (Focus: on demand) | — |
| 1 · small sheet (was "peek") | quick pages under the card (tabs; ← → flip) | click the card, or **Open ›** | a second click on the card · Esc / Close / click outside |
| 2 · panel | the module's pages, bigger, with tabs | the card's **title tag**, **Open panel ›**, or a link | Esc · ‹ Smaller |
| 3 · full page | the whole screen | **Full page ›** | Esc → back to what was open · ‹ Panel · Home |

- **A small sheet has one header row** (since R4c): the page tabs on the left; ⇄ linked, **Expand** and **Close** as icon keys on the right (each says its name and key in a tooltip). It is as tall as its content, up to the room it has, and grows or shrinks smoothly; it floats under (or above) its card and never covers the Focus card.
- Bigger levels keep the words **Expand · Full page › · ‹ Smaller** (Peek and Panel are gone from the screen). The page stays the same at every level (Week sheet ⇄ Week panel ⇄ Week full page).
- A sheet **reopens on the page you saw last**.
- Moving between levels **grows or shrinks** the frame into the next one (off with Reduce motion).

## 3. Two sides (how several things are open at once)
- Home has a **left side** and a **right side**. Each side holds **one** sheet or **one** panel; the sides don't affect each other. So the Journal (left) and the Calendar (right) can both have a sheet or a panel open.
- Something new for the same side **replaces** what was there.
- A **panel covers its own column**; the cards under it are hidden.
- **Centre tools** (Search, Capture) open in the middle and take no side; whatever is open stays open under them.
- **Linked day:** with both sides open, "⇄ linked" shows on the sheets. Picking a day in the Calendar (Agenda, Week, Month, or the This week card) makes the Journal's Timeline or Day show that day ("‹ Back to today" returns). Open panels follow too. Click ⇄ to unlink.
- **A day on the This week card** (unlinked, since R4d S1) opens the Calendar's small Week sheet with that day marked, like every other card opens its small sheet.
- **Closing (`foundation.md` B6.1):** sheets, centre tools, the add line and the menu are *light*: a press anywhere outside closes them and the press still does its job. A press on a card closes only that card's side; a press inside one side keeps the other side. Panels and Settings close the same way (since 20 Nov), except while you're writing in them. In overlay mode the press that closes a sheet lands on the dashboard and doesn't also reach the app behind (1.5.0); the next one does.
- **Esc order:** Welcome → the add line → a ritual → a centre tool → the side opened last → the other side → a full page (it brings back what was open before it). Only the Close button Esc will close shows the `Esc` key.

## 4. Journal (module)
**Pages, along the Journal's time axis:** Timeline · Day · Month · Future · Someday · Routines (sheet tabs, panel tabs and the Book's ribbons in this order; the ribbons start from the spine).
- **Timeline** (1.2.1–1.2.5): today in time order, top to bottom: the day so far (morning first; lines written under a line stay under it), the **now** bar, then **Still to come** at the real time things happen (events, timed tasks, today's reminders still to tick, Close the day, Close the week, Start the month, Lights out), then **Anytime** (open tasks without a time, priorities first). **A line with a When sits at its time, ticked or not** (1.6.0): once passed it's in the day so far with its own mark; on Home's Rest of today an unticked task stays above now until ticked. **Something going on now** shows its start above now and a grey "ends" row below. It opens with now in view; **Now** scrolls back. Full page: left the timeline (end and length, "7.00 PM to 9.00 PM · 2 h"); right **Anytime today** (real lines you can tick, rank or time), the add line, **the day in numbers**, the Close the day diamond.
- **Day:** a strip under the date with **today's reminders** as chips (the one due now lit) and the **habits** planned for today; one tap ticks. Then one log in the order it was written (priorities marked in place) and the open line. A gold chip warns of a **repeating task coming** ("Pay staff wages · Fri 25 · in 3 days"). The right page: this week, the schedule, **Journal** (free writing, kept as text, never a mood line; the same box as in Close the day), the mood and the **Close the day diamond**. ‹ › walk a day at a time ("Today" when you're away), the week row a week at a time; lines written into a past day get no clock time.
- **Month** (1.2.5–1.2.6, 1.4.0): left page **the month as a record**: every day from the 1st with a label per week, its mood as a small diamond, "2 of 3 routines", and **the lines you put on the month** under their day (a link to the day's line, the line stays in its day). Pick a day and its own add line opens under it (**Open the day**, **Take off**). Top: **This month** = **Focus** (one of your intentions, picked) and **Targets** (milestones with a tick). Right page: Tasks this month (priorities first, then by tag), the add line, the Future log's items for the month, **the month in numbers**. The **Start the month** diamond sits bottom right (purple "Start December" in the last 3 days; quiet "Start November" while the month isn't started) with **Close Week 48** beside it from Sunday 18.00 to Wednesday; a closed week says "· closed" with **Open the review**.
- **Future** (1.2.6): one quarter per page (‹ › a quarter at a time). A started month is one line (targets, what got done, Open ›); a month ahead shows its targets, the lines waiting for it, and what your days already hold in it (faint). **Add a target** per month; month buttons choose where a line goes. Repeating tasks show only once written.
- **Someday** (1.2.7): ideas by tag, each with **Plan it…** (this month, a Future month or a day) and "since 21 Nov" / "waiting 3 months". The add line has words and a tag only; the line's Cancel is **Let go**. Right page: **Picked lately**, **Let go** (this year, with Bring back), Someday in numbers.
- **Routines** (1.2.8, 1.4.0), three kinds as in the notebook:
  - **Daily reminders** (vitamins 3× a day): a nudge at each time (pill + notification), a tick on the Day strip, nothing tracked.
  - **Habits** (workout, reading): tracked on the month (a grid in halves, 1–15 and 16–end; click a day to tick); a missed planned day asks **Today · another day · Skip this week**, and the new day holds it as a replacement. A 4th habit asks which should rest (**Add anyway** is there).
  - **Repeating tasks** (wages on the 25th, a service every month, laundry 3× every 2 weeks): set as a sentence (**Every** n day/week/month/year · **On** a date, "the last Friday", weekdays or any day × n · **Heads-up** · **Starts / Ends**). They become real tasks when you start the month.
  - Each with visible **Edit** and **Pause** (**Start again** when resting). Right page: this month's habit grid and the month in numbers.
- **Widgets** (the box under the Book's compass) follow the page before: Day → Rest of today, Timeline → Today's routines, Month → Today, Future → the month, Someday → what's coming, Routines → Someday.

**Writing a line (the open line, on every page):**
- **Kind of line:** one key (◇ Task ▾) opens a small menu: Task · Event · Note · Mood; Tab cycles them. **When key** (see below). **Tag:** the chip is a picker (Me by default).
- **Shortcuts as you type** (faster ways in; everything also has a button):
  - `15.00` or a range `7-9` / `07.00–09.00` / `7-9pm` sets the time, at the start, right after a day word ("tmr 15.00") or after "at". **A time keeps the kind:** a task with a time stays a task (`- [ ] 07.00–09.00 …`), shown in the schedule and on the clock. A price ("2.50") stays text. The time chip follows the 12/24 h setting.
  - `#wo` tags it (the default tag is Me).
  - Day words and dates ("fri", "tmr", "besok", "21 nov", "next week") send the line to that day; a chip shows where it will land, and × on the chip keeps the words as text.
  - The typing area keeps at least 140 px; chips and Add wrap below it.
- The **When** key picks a day and a time: Today · Tomorrow · Next Monday, a month, and a time list with **Starts / Ends** (a range is two clicks), and **Remind me** (Usual · Off · 5 · 15 · 30 min).

**A line (picked, not hovered; option D, 1.3.1):** hover only outlines a line. A **click picks it** (a sky edge) and two rows of quiet buttons sit under the text: ✓ · **Priority** · **When** · **Move to…** · **Month**, then **Task** (the kind) · # · ✎ · ↑ · ↓ · **Indent** · ✕ (rule R-clear: a word only where the icon could mean several things; the tooltip names the rest with its key; right-click shows Report this…, the line's own actions, then the quick menu's commands, decision 0014). Esc or a click elsewhere lets go. The usual tag (Me) isn't shown on lines.
- **Reorder:** drag a picked line (a sky line shows where it lands; near the edge it scrolls), Alt+↑ / Alt+↓, or Move up / down in the right-click menu. What is under a line moves with it. Day, Month, Future, Someday.
- **Under a line:** notes and moods go under the line above with Alt+→ and back out with Alt+← (indented, with a thin guide; in the file, an indented list item).
- **Priority:** any number of tasks, ranked where they are written (`- [ ] *2 text`); Priority opens 1–5 · Not a priority, ranks stay 1, 2, 3…. The **Top 3** on Home is the next three open by rank; done ones fold into "✓ n done".
- **Moving:** Move to… offers the next days, **This month** (the month's list), the next three months and Someday. The original stays as "› moved to …"; the copy counts "moved 3×" (red from 3, while open). Moving back reopens the original. From the 3rd move it asks **"Still worth it?"** (Someday · Drop it · keep moving).
- **Done and cancelled look different:** done keeps its words readable with a ticked mark; only cancelled is struck, with ✕. Events can be ticked too.

**Row keys:** ↑ ↓ rows · Alt+↑ ↓ move it · Alt+→ ← under / out · Space done · E or Enter edit · T priority · M move · # tag · Esc let go · double-click edits.

**Full page (the Book):**
- **The spread:** an open book (dotted paper, spine, bookmark, ribbons).
- **Right column:** the **capture bar** writes to the open page (`/t /f /s /r` send a line to Today, Future, Someday or a Routine; it also searches); the **compass** is the clock with the other pages as diamonds (← Day · → Future · ↑ Someday · ↓ Routines; Month takes the slot of the page you're on; the clock opens the Timeline, on the Timeline page Day; arrow keys work the same); one **widget** per page.

## 5. Rituals and evening states (Journal)
| State | When | Shows |
|---|---|---|
| Day | before 21:00 | reminder diamond "3 left" |
| Close | from 21:00 (Settings) | purple "Close day" key + the pill; a Windows notification once |
| Late | the day isn't closed by 01:00, or yesterday was used but not closed | red "Late" key; "Close yesterday" |
| Closed | after closing | lilac "Closed" |
| Week | Sunday 18:00 → Wednesday | the dock's Journal key offers **Week** (Close the week) |
| Quiet days | days with nothing written since the last used day | purple "N days"; one optional line per day or Skip all ("Welcome back" after 3+ days) |
| Month start | last 3 days of the month, or a month not yet started | "Month" key; waits for daytime (Close the day comes first in the evening) |

All three big rituals are **Book spreads**: nothing is written until the big purple diamond (bottom right) is pressed, a card beside the book says exactly what the button will do, one Undo takes it all back, **Later** goes back.

**Close the day** (purple; red only for yesterday left open or a late night), five steps:
1. **Today:** **Done** (ticked tasks) · **Happened** (events) · noted and felt, and "2 moved on · 1 cancelled"; any line can go **To the month**.
2. **Journal:** the same text as the Day page's Journal box, to keep writing.
3. **How it felt:** the mood (5 words, drained → great) and an optional few words kept as a = line.
4. **Still open**, a row of buttons per line: **Done** (the sign is a checkbox too) · Tomorrow · Next month · Someday · Drop ("still worth it?" from the 2nd move).
5. **Tomorrow:** the same add line as the Day page (kind, When, tag), writing into tomorrow right away, and tomorrow's lines as they will start (timed first), each with a Priority 1–5 button.
- Beside the book: **When you close** (which day closes, what moves where, "n lines marked done"). On Sunday: **Then close Week 48** (on by default) goes straight on. The intention isn't asked here (it lives in Settings).

**Close the week** (1.3.0; saved as `Journal/Weeks/2026-W48.md`): 1 the week in one look (done, days closed, left open, and since 1.7.0 the Focus time and the meetings on outside calendars when there are some; the seven days with their mood; tap a day to read it back) · 2 **Toward / Away** from the month's focus, up to 3 each, typed or picked · 3 **Left open** (A day… · This week · Someday · Drop) · 4 **Targets** (On track · Behind · Reached) · 5 **Missed habits** (Another day… · Skip) · 6 **The week ahead**, only what fits, each on a day (what's already planned shows on each day).

**Start the month** (1.2.6): last month in one look (each open target: Reached · Carry · Drop; last month's week reviews), still open (the new month · Later… · Someday · Drop), the new month's lines from the Future log (On the month · Target · A day… · Not yet), **Repeating in December** (each time on its day: Change day… · Skip this time), the focus and targets, habits (**Keep · Change… · Rest**), and **"Still wanted?"** for up to 5 Someday ideas waiting 3 months (Keep · Plan for December · Let go). Started early, everything lands in the new month.

**The day clock:** a journal day runs **04:00 → 04:00** (01.30 belongs to the day before), **unless that day is already closed: then the new date starts at midnight**. Close from 21:00 · late after 01:00 · lights out 23:30, all in Settings.

## 6. Calendar (module, read-only)
- **Overview + day** (1.9.0, `specs/2026-12-09-calendar-readability.md`): every Calendar view is a quiet overview (Month table, week, hour grid) plus the picked day written out in full; the overview only signals (titles without times, counts), the day reads. Text by its job: **read 16 px** (the day, Agenda, lists), **scan 14 px** (cells, blocks, cards), **label 13 px**; nothing in the Calendar under 13 px.
- **Calendar chips** (1.9.0): **J Journal** first (filled), then the outside calendars; a click hides that source on the Calendar's pages (struck through, remembered); Home always follows Show on Home and keeps the journal. Ctrl+K: "Hide/Show the Journal on the Calendar".
- **What it shows:** everything any module puts on a date (the Journal's events, planned and repeating tasks, Close the day, Close the week, Start the month). Reminders don't show here (they are dots on the clock). It never adds anything itself; you add in the Journal or with Capture.
- **Outside calendars** (1.7.0, R12): Outlook, Google or any iCal link, **read-only**: the dashboard only reads them and never writes to them. They're a reference next to the journal, never mixed into it.
  - **Ctrl+K / right-click (1.7.1):** "Outside calendars…" opens Settings at them; "Refresh outside calendars" fetches them now. **?** Help explains them and where to find the link.
  - **Settings → Calendar → Outside calendars:** each calendar has its letter (W, H; two letters when two start the same), its name, "Updated 2.08 PM" (or why the last fetch failed: "Couldn't reach it (offline?) · showing the copy from 2.08 PM"), **Refresh**, **Remove** (asks once; the journal is never touched), **Show on Home** (Always · Work hours · Never) and one of six calm colours. **+ Add a calendar**: a name, the iCal link (https only; kept in Windows Credential Manager, never shown again), a colour. Only what the Calendar shows is kept from it (title, time, place, all day, free); descriptions, people and meeting links never are. **+ Indonesian public holidays** adds Google's public holiday calendar in one click. **Work hours** (Mon–Fri 08.00–17.00 by default) decide "Work hours".
  - **Fetched** every 30 minutes, when the Calendar opens and its copy is older than 5 minutes, when the PC wakes or the app comes back, and with Refresh. The last good copy is kept, so it works offline.
  - **How they look:** outlined, never filled (journal things are filled): their letter instead of a mark, the time chip outlined in their colour, the place where a tag would be; free time is dashed. Week cards and hour blocks are hollow with an outline; on the Month, timed events are the calendar's letter beside the date ("W", "W 2"; not on today's cell, whose day list shows them), and an all-day event (a holiday) says its name.
  - **Where:** the Calendar's pages (a chip per calendar in the head hides one there, remembered), the This week card (outlined dots, "Next" names the calendar), the clock ring (thin, in their colour) and the pill ("2.30 PM Design review · in 10 min · Work"), the last three only while Show on Home allows. **Never** in the Journal's Day, Timeline, Close the day or files, and "n planned" counts only the journal.
  - **Remind me** (1.8.0, Settings → Calendar, **Off** by default · 5 · 10 · 15 min before): a notification before an outside event that has a time and isn't free, only while its calendar shows on Home (so Work hours mutes meetings in the evening).
  - **Once, not twice** (1.8.0): when your journal has the same thing on the same day at the same time (after Write in today's log), only your line shows, on the Calendar's pages, This week, the clock ring and the pill (title compared without capitals or accents).
  - **Search** (1.8.0): Ctrl+K finds outside events by title, place or calendar name, from two months back to six months ahead, under "Outside · Work" ("Fri 20 · 9.00 AM"), coming ones first; Enter opens the Calendar's Month on that day.
  - **Into the journal, only by hand:** right-click an outside event → **Write in today's log** (or that day's) writes your own normal line ("09.00–09.30 Team standup"), with Undo.
- **What you did on the Month** (1.7.0): a quiet "12 done" at the bottom of each past day that had finished things (the action log); nothing on empty days.
- **Pages:**
  - **Month:** a table as tall as the month's weeks (5 rows for a 5-week month, 1.9.0), titles without times (the day has them, 1.9.0), ✓ beside the date for closed days (with its own room, never on the next word, 1.8.1), one bottom row for the holiday, "+n more" and "n done" (it takes one line's place, 1.8.1) and the picked day below; the expanded sheet shows one title per cell with "+n" and the whole picked day under the table (scrolling, 1.9.0); the full page's cells take as many lines as the row allows, the picked day beside them adds "On this day, a year ago".
  - **Week:** seven columns of cards (time or "to do", tag-colour bar, a now line); "Show hours ›" switches to an hour grid. In the hour grid a block is as tall as it lasts (an hour without an end), and things at the same time are one block, "3 planned" and their titles, with the time span in the wide column (1.9.0, wording 1.9.1); the picked day's column is twice as wide (today until you pick another) and its blocks show the time, the others only the title (the place says the time); a half-hour block shows time and title on one line, the last block of the night stays inside the grid, each date sits beside its own weekday in the head (1.8.1); a click on a crowded block opens that day's list in the sheet (the Month with the day picked, 1.8.0), on the full page it picks the day beside. The now line runs under the blocks. The sheet's Week list shows up to three things a day, one per line, then "+n more" (1.9.0).
  - **Things at the same time** (1.6.1, one rule in `core/rules/overlap.ts`): a thing without an end lasts an hour; back to back isn't a clash. Lists (Agenda, the day beside the Month page, the sheets) join them with a thin sky bracket on the left, like [: a group, not a warning.
  - **Agenda:** days from tomorrow in two columns; empty days are named at the bottom.
  - **Activity:** the action log as sentences ("Finished **Room cleanup**", "Moved **Request reimbursement** to Fri 20 Nov", "Focused **25 min** on WO closing"), with "What matters" / "Everything", filters by kind, and search. Since 1.19.0 each line reads as it is now in the journal (the log keeps only which line it was); one deleted by hand reads "a removed line". The full page has **Export as Markdown** (writes `Calendar/Activity/<month>.md`) and Copy a day as text.
- **The heads (1.7.1):** the sheet and the full page keep ‹ Today › and the tabs at the right edge, always in the same place (the full page adds the calendar chips before them); the title takes the rest and is cut with … only when there's no room. A view without arrows keeps their room empty.
- **Sheet pages:** Month · Week · Agenda · Activity. The This week card opens its sheet (a second click closes it); "Open ›" opens the page you saw last; the pill opens Agenda; the Home clock opens Month. The small sheet grows with its content as far as the dock (1.9.0).
- **The full page's right column** (1.9.0) is the picked day, the whole height down to the dock, with "Next" at its foot; the This week card isn't repeated there.
- **Opening a day** from the Calendar (and from anywhere, `ctx.openDay`, 1.6.1): if the Journal is open on the other side and linked, it follows; otherwise the Journal's Day panel on that date; with the Journal off, the Calendar's Month.

## 7. The pill: what's next
Each module suggests, and the lowest rank wins:

| Rank | Suggestion | From | Click opens (a second click closes it) |
|---|---|---|---|
| 10 | an event within the hour ("21.30 adadeh · in 21 min") | Journal | the Timeline sheet |
| 20 | Close the day ("ready when you are" / "it's late") | Journal | the ritual (no toggle: it covers the screen) |
| 25 / 35 | an event within 3 h / later today | Journal | the Timeline sheet |
| 30 | the first open Top 3 task ("Next: … · Start Focus") | Journal | the Focus card with that task picked |
| 80 | the first thing in the coming week ("Fri 20 · 15.00 Rina's fitting · in 3 days") | Calendar | the Agenda sheet |
| 90 | "Nothing else today · rest well" | Journal | the Timeline sheet |
| 99 | "All clear · nothing waiting" (no module suggests anything) | core | — |

- **An outside calendar's event** (1.7.0) ranks like the Journal's events (rank 10 within the hour, 25 within 3 h, 35 later today), says its calendar ("in 10 min · Work"), and opens the Calendar's Month sheet. Only calendars shown on Home now; never free time.
- **Two things at the same time** (1.6.1): no cycling. The pill shows the first and "+1" ("1.30 PM Fitting with Rina +1 · in 20 min"). When they're all the Journal's, a click opens the Timeline, which lists them; when another module has one at that time too, a click opens the Calendar's Month sheet, whose day list shows them all.
- If the same module's sheet is open on another page, the pill switches it to its own page instead of closing. Hover gives it a sky edge; a press makes it give a little.
- **Little reminders** (Settings → Notifications, e.g. "Drink some water"):
  - **When (since 20 Nov, only at natural breaks):** on every Focus break; for a minute right after you finish or change something (at most every 30 min, never over events or Close the day); and in turn while nothing is waiting (a new one every 10 min). Never while a Focus session runs. Ranks live in one table, `core/rules/ranks.ts`.
  - **Putting one away:** a click hides reminders for at least 30 min and shows what's next.
- **Snoozed** events say "snoozed · back 18:55".

## 8. Focus (module)
- **Focus card** (by the clock; opened by the Focus key, by the clock while a timer runs, or by the pill; each toggles it), a thin strip:
  - **Idle:** [Focus] [task ▾] [25 min ▾] [Start]. Under it: today's total, the daily-goal diamonds (gold when reached), Open › and Close. The panel has Pomodoro · Timer · Stopwatch tabs and "Pick another task".
  - **Task menu:** your Top 3, "any open task: type to find", or No task.
  - **Length menu:** 25 min, 50 min, Other length…, Stopwatch.
  - **Running:** the task, Pause/Resume · Stop · +5, and "round 2 of 4 · break at 21.40 · the time is on the clock".
  - **Break:** "break · 4.12 left", Skip break, and a little reminder.
- **Pomodoro:** 25 / 5, a 15-minute break after the 4th round. Also a Timer (a plain countdown, in the panel) and a Stopwatch.
- **Done:** a soft chime and a purple card: "Focus done · 25 min · written in today's log". "What got done?" adds a note to the line. Then Start break · One more · Done.
- **The log line:** `◷ 25 min focus 14.00–14.25 · outline done`, written under the task (or at the end of the log). Stopping early logs what was worked (if at least a minute).
- **While running,** the main clock is the timer (ring = time left, purple on a break) and still shows the time of day. It keeps counting through sleep and restarts.
- **Sheet:** Today (the day strip and its sessions) · Week (a bar per day). It opens above the Focus card; the Today card steps aside while it's open.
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
  - Each report goes to `REPORTS.md` in the reports folder chosen in Settings (by default `Reports` next to the journal folder: `D:\Dashboard\Reports`) (pictures and videos in `shots\` inside it), with what the dashboard was showing (Home or full page, both sides, tool, ritual, Focus, overlay). Only pictures and videos can be added (1.10.0).
  - **Right-click → Report this…** puts the ring where you right-clicked and adds what you clicked (its labels, the card it sits in, its text). Text fields keep the normal copy/paste menu.
  - The dashboard says "Report saved · N open" with **Open** (REPORTS.md) and **Undo** (removes that report and its copied files). The folder can be changed in Settings → Reports (per PC). Claude reads the list in one session and ticks what is fixed.
- **Search, the palette** (the Search diamond or Ctrl+K on Home, in the centre; since R5 21 Nov it also finds **commands and pages**: "dark" finds Settings, "mon" the Journal's and the Calendar's Month; they come first, then lines, then the typed text):
  - **What it searches:** every journal page; "show archived" adds the Archive; outside calendars (1.8.0, `§6`). Every typed word must appear (any order, accents and capitals ignored). Results are grouped by page, days newest first.
  - **Using a result:** ↑ ↓ pick. **Enter** opens it in the small sheet with the line lit up (a day, Future, Someday or this month in the Journal's sheet); **Shift+Enter** opens the full page (since R4d S2). Another month or an archived line always opens the full page.
  - **Typed text:** two rows under the results, "Log … to today" and "Keep … as an idea in Someday". Enter always does the highlighted row; nothing is saved unless you pick it.
  - **Before you type:** Recent and Quick (Capture, Close the day, Focus, Hide the dashboard, Settings; the actions with a place in Search's first rows).
  - **A selected line** (picked on Home, G3): its actions come first under **The selected line** (the same ones right-click on it offers: Done, Make it a priority, Move to…, Tag…, Edit…), before you type and while you type. Search remembers the line when it opens, so clicking a row in Search still acts on it. On the full page Ctrl+K is the capture bar, so this is Home only.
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
  - **Also:** shortcuts (Capture, Report and Hide; a shortcut another app already holds says "taken"; "All shortcuts" opens the sheet); Reports (folder, open count, View, Open folder, Change…); files and safety (journal folder, daily backup with Back up now · **Restore…** · Open, error log); Modules on/off with **Restart** (blue "Restart to apply" while changes wait); the version and open reports at the bottom.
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
  - **Daily backup:** a zip of the whole journal to `D:\Dashboard\Backups`, made at start and at each new day. Kept in rotation (1.11.0): the last 7 days, one per week for the last 4 weeks, one per month for the last 12 months (counting weeks and months that have a zip). `before-delete` zips are never removed.
  - **Journal folder (1.9.2):** Settings → Files and safety → Journal folder → Change… picks another folder and restarts. If the saved folder is missing at start (moved, renamed, a drive not plugged in), the app says "Your journal folder isn't there" with the old path and asks for the new one; it never starts an empty journal. Backups go to `Backups` next to the journal folder.
  - **Safe saves (1.11.0):** a save never writes over a file changed since the app read it (Obsidian, a sync). Actions and settings read the file again and make their change on top, unseen; Undo says "It was changed again since, so nothing was undone."
  - **"Not saved":** a red chip if a file can't be written; the app retries every 30 s and nothing typed is lost. If the file was changed in another app before the retry worked, the chip stops trying: "Not saved · 1 file · changed in another app", opened "<file> was changed in another app since, so it wasn't written over." with **Copy my version** (the app's text to the clipboard) and **Drop my version** (written to the log file first).
  - **Restore from a backup** (1.13.0, Settings → Files and safety → **Restore…**, or Ctrl+K): the backups newest first (daily, before Delete all data, before a restore); pick one to see **Compared with now**, one row per day that differs ("12 lines then · 14 now", "missing now", "not in this backup"), with **Restore this day**; **Restore everything to <date>** at the foot. Both ask first inside the page. A copy of now goes to `Backups\before-restore-<date>-<time>.zip` first (beyond the newest 10, copies over a day old are removed, 1.13.1); the journal's `Days/`, `Months/` and `Journal/` files are replaced one by one, and if any fails, the ones done are put back and it says "Nothing was changed". `.dashboard/` (logs, settings) stays as it is. The toast **Restored · <date>** has Undo (a restore from that copy). Spec `specs/2026-12-14-restore.md`.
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
| Ctrl+Alt+. | Capture from any app (a second press closes the box) |
| Ctrl+Alt+/ | Report a bug or idea (with a screenshot) |
| Ctrl+Alt+H | Hide or show the dashboard (from any app) |
| Ctrl+Alt+M | Move the dashboard to the main monitor and back (from any app) |
| Ctrl+Alt+C | Compact ⇄ Full (from any app; while Hidden it shows the dashboard first) |
| Right-click | Report this…, then on a journal line or an outside event its own actions (from the module's actions: a line's Done · Make it a priority · Move to… · Tag… · Edit…; an outside event's Write in today's log), then the quick menu: Capture a line · Search · Focus · Compact: just the clock / Full: show everything · Overlay mode · Hide the dashboard · Settings · Help and shortcuts (from the action list, each with its key; ↑ ↓ Enter) |
| Ctrl+Z | undo the last change (the last 20, one per press; only when the dashboard has the keyboard and you're not typing; the toast says what was undone) |
| Ctrl+K | Search (on Home; a second Ctrl+K closes it; with a line selected, its actions first under "The selected line"; a window key, so it works while the dashboard has the keyboard); focuses the capture bar on the full page. In Search: Enter small sheet, Shift+Enter full page |
| ? | **Help** (since R6): "From any app" and "On the dashboard" (the core's keys), then one group per module with all its actions, key or not (G3: Journal with "On a line", Calendar with "On an outside event", Focus; a switched-off module's group isn't there), the reference keys ("Between lines" holds ↑ ↓ and Double-click), how lines work ("Good to know"), Report a bug or idea, open reports, the log folder, the version. Generated from the action list; the ones that can run now can be tried |
| A letter on Home | **Type to capture** (R5): opens Capture with what you typed (not on the full page, not while something has the keyboard) |
| Esc | closes the top thing (order in §3) |
| ← → | flip the sheet's tabs (the side Esc would close; not while typing) · compass on the full page (with ↑ ↓) |
| Tab | change the mark on the open line |
| ↑ ↓ Space E Enter T M # | row actions (§4) |
