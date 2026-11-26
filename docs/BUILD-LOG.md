# Build log
Newest first. Each entry: what was built, how it was checked, what Chiesa needs to test on Windows.

## Focus card · strip (17 Nov 2026) — delivered (Figma page 4, "Focus card · round 2", option A)

- The Focus card is a ~96 px strip: [◷ Focus] [task ▾] [length ▾] [Start], and under it today's total, the goal diamonds, Peek › and ✕.
- Task menu: Top 3, "any open task: type to find…", No task. Length menu: 25 min, 50 min, Other length…, Stopwatch.
- Running: the task, Pause/Resume · Stop · +5, and "round 1 of 4 · break at 14.50 · the time is on the clock". Break: "break · 4.12 left" + Skip break, with a little reminder. Done/stopped: the purple card under the strip.
- The peek is still its own box under it (v2). The pill: never empty after a reminder is put away ("All clear").

## Home layout rules (17 Nov 2026) — delivered

Rules in `docs/HOME-LAYOUT.md`, numbers in `src/core/rules/layout.ts` (CSS `--zone-…`), checked by `npm run audit:layout` (≈50 scenes; 0 problems).

**Found by the audit and fixed**
- With the Calendar moved left, its Month peek (500 tall) and its panel (834 tall) ran into the clock. Now the left column always ends at 796 and peeks give way (min 200); every panel is 772 tall.
- Settings was 878 × 1030 and covered the clock, chip and dock; now a normal left panel (840 × 772) that covers its column.
- Search and Capture reached 12 px into both columns and replaced your left peek; now centre tools (688 wide, end above the dock) that take no side: peeks and panels stay open under them.
- Close the day's ritual card could end 14 px into the clock corner; now stops at 796.
- A panel without a widget covered nothing (cards showed through under Settings); now it covers its side.

## Pill + Restart (17 Nov 2026) — delivered

- **The pill opens one place:** an event or "Nothing else today" → the Timeline peek only. New: when today has nothing left, the Calendar suggests the first thing in the coming week ("Fri 20 · 15.00 Rina's fitting · in 3 days") → the Agenda peek.
- **Agenda starts tomorrow** (today is the Timeline's).
- **Little reminders:** clicking one puts reminders away for at least 30 minutes and shows what's next (before, a new one came back within 10 minutes when nothing was waiting today, so the next thing never showed).
- **Settings → Modules → Restart:** always there; blue "Restart to apply" when module changes wait. The pop-up bar is gone.
- The Focus card "grows" try (screens 135–137) was undone; back to the Figma drawing board.

## Peek and panel tidy-up (17 Nov 2026) — delivered

- **Peek head:** the ‹ 1/2 › pager is gone; the tabs stay, and ← → flip them (on the side Esc would close; not while typing).
- **Esc badge:** with both sides open, only the Close button Esc will close shows `Esc`.
- **Cards end the same way:** "Peek ›" at the bottom right of Today, This week and Focus; clicking the card's title (the dark tag) opens its panel.
- **Peek remembers:** a card's peek opens on the page you saw last (the pill still opens Timeline + Agenda).
- **Grow / shrink:** peek → panel → full page morph into each other (and back with Esc). Off with Reduce motion.
- **Esc from a full page** opened from a peek or panel goes back to them (both sides as they were). The Home button still goes straight Home.
- **Linked day:** with both sides open, "⇄ linked" shows on the peeks. Pick a day in the Calendar (Agenda, Week, Month, the This week card) and the Journal's Timeline/Day peek shows that day ("‹ Back to today" returns); an open panel follows too. Click "⇄ linked" to unlink.
- Not built: hovering a Focus session to light up its task (Focus and the Journal share the left side, so they're never on screen together), and shrinking the other side's cards (panels sit over their own side, so there was nothing to gain).

**Checked here:** type check 0 errors, 99 tests pass. Browser: chip → two peeks with one Esc badge, ← → flip, pick Sat 21 → Journal shows Sat 21, back to today, unlink, peek memory (Week), panel → full page → Esc → panel, title → panel. No errors.

## Side by side + Focus additions (17 Nov 2026) — delivered

**Arrangement rule (Home)**
- Home has two sides, left and right. Each side holds one peek or one panel; the two sides are independent.
- So the Journal (left) and the Calendar (right) can each have a peek or a panel open at the same time: peek + peek, panel + panel, or one of each.
- Two things for the same side replace each other (Focus and Journal are both left, so a Focus panel replaces a Journal peek).
- Esc closes the most recent side first, then the other. A full page or a ritual closes both.
- Each level control (peek ⇄ panel ⇄ full page) moves only its own module.

**Next-up chip**
- An event or "Nothing else today" now opens the Journal Timeline peek and the Calendar Agenda peek beside it (when the Calendar sits on the other side and isn't already open there).

**Focus**
- After a session: "What got done?" on the done card. It is added to the log line: "◷ 25 min focus 14.00–14.25 · outline done".
- The Journal shows the focus time on each task: "◷ 1 h 15 so far" (Today card and full pages).
- Daily goal (Settings → Focus, default 4): the card's diamonds fill up to it and turn gold when reached.
- Breaks bring a little reminder (Settings → Focus → Break reminders): in the card and on the chip.
- The card in a break shows a short line; the big countdown stays on the main clock.
- With the Focus peek open, the date and intention step aside so the card and peek fit (they come back on Esc). The Journal's own peek keeps them.

**Checked here:** type check 0 errors, 99 tests pass (new: focus time under a task). Browser: chip → two peeks, Esc order, Journal panel + Calendar panel, Focus card + Calendar peek, a full session with a note, the break reminder, Settings → Focus. No errors.

## Main clock rebuild + Focus v2 (17 Nov 2026) — delivered (Figma 129–134)

**Main clock (as designed)**
- The 24-hour ring: the day so far as one smooth band in the sky's colours (night navy → dawn pink → day sky → sunset orange), the rest a light track.
- Events as thick blocks as long as they last (an hour when the line has no end; grey once past), Close the day as a purple diamond, now as a sun on the ring (a moon at night).
- Inside the bottom corner the sun rises and sets over a small horizon; a crescent moon and stars at night.
- Seconds: a thin inner ring that fills once a minute, and ":25" next to the time.
- Settings → Days and tags → Clock: 12 hour (6.45 PM) or 24 hour (18.45).
- While Focus runs: the ring is the time left, the countdown big, and the time of day under it.

**Focus v2**
- The Focus diamond by the clock opens the Focus card under the Today card (quick actions: start, length, task; while running the task and Pause · Stop · +5 min). The clock while running, the next-up chip and Search open it too. ✕ closes it; the timer keeps going in the clock.
- Open peek: the card takes the Today card's place, the peek (Today · Week) opens under it.
- Panel: the usual panel over the left column (controls with the countdown, today's sessions, this week).
- Full page: the details (today, this week, by task, the month, streak, best focus time) and the main clock big with the controls.
- History comes from the action log (no new files).

**Checked here:** type check 0 errors, 98 tests pass (new: clock face geometry and 12/24 h, focus history). Browser: the clock at 07.10 / 18.45 / 23.30; card → start → peek → panel → full page → back. No errors.

## Fixes (17 Nov 2026) — delivered

- **Peek and panel together on Home:** a peek on the other side stays open when a panel opens (Journal panel on the left + Calendar peek on the right, or the other way). A peek opened on the side a panel covers takes its place. Esc closes the peek first, then the panel.
- **Focus no longer hides the Today card:** a small tool panel without a Home widget covers nothing; it only takes the left peek spot.
- **Full page compass (bug):** since the module restructure the diamonds around the clock shifted with every page, so the arrow keys meant something different on each page. Back to fixed slots: ← Day · → Future · ↑ Someday · ↓ Routines, Month takes the slot of the page you are on.

## Calendar v2 · Week, Agenda, level control (17 Nov 2026) — delivered (Figma screens 122–128)

- **Level control (core, every module):** peek ◆◇◇ `Open panel ›` · panel `‹ Peek` ◆◆◇ `Full page ›` · full page `‹ Panel` ◆◆◆. The diamonds are clickable. The page stays the same at every level (Week peek ⇄ Week panel ⇄ Week full page). In the Journal's panels (next to the ribbon), the Calendar's panel (new top row), every peek and the full page's top bar. The Journal's Timeline opens the Day full page.
- **Calendar Week:** seven columns (cards with time or "to do", title on two lines, tag-colour bar, now line in today's column), "Show hours ›" → hour grid in the same panel (no more tall panel). Full page: the hour grid big.
- **Calendar Agenda:** two columns of days from today (today / tomorrow / in n days / next week), empty days named at the bottom. Full page: three columns, This week · Next week · In 2 weeks.
- **Every Calendar page has all four levels.** Peek pages in the tab order: Month · Week · Agenda · Activity (the widget opens Agenda, 3 of 4), with a row of page names to jump.
- The full pages share one right column (the picked day + the widget).

**Checked here:** type check 0 errors, 96 tests pass. Browser: widget → Agenda peek → Week peek → Week panel → Week full page → ‹ Panel → ‹ Peek; Agenda panel → full page; Journal Day full page → ‹ Panel → ‹ Peek. No errors.

## Calendar module v2 (17 Nov 2026) — delivered (Figma page 1 · "Calendar module · v2", screens 117–121)

**What is there**
- **Action log v2 (core).** Every command now says what it did, written at the time: `{"kind":"done","item":"Room cleanup","where":"2026-11-17","tag":"me","matters":true}` next to the old fields in `.dashboard/history/<month>.<device>.jsonl`. Older lines still show, as their command's title. `core/activity.ts` reads it back as sentences ("Finished **Room cleanup**", "Moved **Request reimbursement** to Fri 20 Nov", "Focused **25 min** on WO closing") and writes Markdown.
- **Widget (117):** "This week" on Home, right side. Day-name band, diamond dates, dots, "n planned", today's column sky, ✓ on closed days, the next timed thing. Click a day → the panel on it; click the card → the peek.
- **Home layout:** Settings → Home layout: each widget on the left column or the right side. A module's peek opens under its widget; its panel covers that side.
- **Peek (118):** Coming up · This week (what you did each day) · The month at a glance.
- **Panel (119):** 840 × 790 over the widget's side. Month as a table (first lines, "+n more", ✓, TODAY); the picked day below. New tab **Activity**: the month (deeper sky = busier) and the picked day's log. Week and Agenda keep their look for now.
- **Full pages (120, 121):** their own layout, not the Book (`fullFrame: 'own'`). Month: the big month title, one tab bar, the month table, the picked day big ("On this day, a year ago"), the widget. Activity: the month at a glance, totals, **Export as Markdown** (writes `Calendar/Activity/<month>.md`), Copy a day as text; the log with What matters / Everything, filters by kind, and a search.
- The Journal offers `closedDays` on the connections board; with the Journal off the Calendar simply shows no ✓.

**Checked here:** type check 0 errors, 96 tests pass (new: the log's sentences, old lines, Markdown export). Browser: Home, peek pages, panel Month and Activity, both full pages, the widget moved to the left, and the Journal off — no errors. Rust unchanged.

**Your test (10 minutes)**
1. Home: the week card top right. Click it (peek), flip the pages.
2. "Open calendar ›": the month table; click a day twice.
3. Activity tab, then "Whole month…": do a few things in the Journal first (tick a task, add a line), they show up as sentences. Press Export: open `Calendar/Activity/2026-11.md` in your journal folder.
4. Settings → Home layout: move "This week" to the left column and back.
5. Note: actions from before today only show their command's title (they were written before the log could describe them).

## Revision 1c · The chip beside the clock, core again; little reminders (17 Nov 2026) — delivered

- **The chip is core** (the clock's caption). Modules suggest (`api.home.next`), the core shows the most pressing one, a click opens where it came from. The Journal suggests, in this order: an event within the hour, Close the day when due, an event within 3 hours, the first open Top 3 task ("Next: … · start Focus", which opens Focus with that task picked), a later event, then "Nothing else today".
- **Little reminders** (Settings → Notifications): lines like "Drink some water" roll in when nothing is waiting (a new one every 10 minutes), and also every 30 minutes for one minute over the rest, never over an event within the hour. Click one to put it away. You choose how often (only when empty, 15, 30, 60 min, 2 h) and edit the lines, one per line.
- With every module off, the chip shows only the little reminders.

**Checked here:** type check 0 errors, 93 tests pass; browser at set times: 12:07 → "Next: Prepare MoE… · start Focus" (click opens Focus with it picked), 12:30 → a little reminder rolls in, 21:40 → "Close the day · ready when you are", Journal off → little reminders.

## Revision 1b · Next-up chip in the Journal, restart bar (17 Nov 2026) — delivered

- **The chip beside the clock** ("16.00 SingHealth meeting · in 3 h 51 min") now belongs to the Journal: it reads today's timeline and opens the Timeline peek. With the Journal off it disappears. Core gives a slot for it (`home.besideClock`).
- **Restart bar in Settings:** switching a module on or off brings up a bar at the bottom: "Restart to apply" with Later and Restart now. It goes away by itself if you switch back to what is running.

**Checked here:** type check 0 errors, 93 tests pass, browser check: the chip shows with the Journal on and is gone with it off; the bar appears and clears.

## Revision 1 · Modules, step 1: restructure (17 Nov 2026) — delivered, nothing looks different

The code now follows the module map (Project doc 14). Nothing on screen changes with all modules on.

**What moved**
- **Core** (the container): Home, clock, date, menu, panels, overlay, tray, notifications, files, Undo and toasts, Settings, tags, Search, Capture box, reminders, the action log.
- **Journal module** (`src/modules/journal/`): day files, Top 3, Month, Future, Someday, Routines, Close the day, the evening state, and its Home parts: the Today card (its widget), the peek pages, the dock reminder and its Settings part (close time, late time, close-day pop-up, the key).
- **Focus** is its own module (`src/modules/focus/`), shown under Tools.
- **Calendar** stays read-only.
- **Connections board** (`core/connections.ts`): modules offer things by name and ask for them. The Journal offers tasks and "a line under a task", and Focus asks for them. With the Journal off, Focus still times and writes to the action log only.
- Where a captured line goes is decided by the modules. With the Journal off, Capture says "Nothing takes captured lines" and Search stops offering "add to Someday".

**Checked here:** type check 0 errors, 93 tests pass, UI build passes, browser check with all modules on and with the Journal off (Home keeps the clock, date, menu, Calendar, Focus, Search; no errors). Rust unchanged.
**Try in the browser:** `?off=journal` (or `&off=calendar`) starts with that module off.

**Your test (5 minutes)**
1. Use it as before: nothing should look or behave differently.
2. Settings → Modules: switch the Journal off, then Restart now. Home should show only the date card, clock and menu; Focus should still run.
3. Switch it back on.

**Next:** step 2: design the Calendar and Focus four levels (widget, peek, panel, full page) and the Activity view in Figma.

## Phase 5b · Finish v1 (17 Nov 2026) — delivered: build the installer and you have v1.0

**What is there**
- **Start with Windows** (Settings → This PC): the dashboard opens by itself when you log in, on the side monitor. It is a Windows setting (a Run entry for your user), so the switch reads Windows itself.
- **First launch** (Figma 005): a brand-new journal folder shows "Welcome, Chiesa" with three things to know, Got it · Show me around (opens the menu on the Journal pages). The empty Today card says "Nothing here yet. Press + or Ctrl+Alt+. and write your first line."
- **Welcome back** (Figma 100): away 3+ days → "Welcome back, Chiesa · you were away 4 days", one optional line per day.
- **Accessibility pass** (design system §12, all ticked):
  - text ≥ 12 px everywhere (the small key hints were 10–11 px);
  - focus ring (3 px sky) on everything you can Tab to;
  - every control has a name for screen readers (checked automatically on Home, Search, Focus, the Full page and Settings);
  - click targets ≥ 28 px (the mark diamonds and calendar diamond in the add line, row action diamonds, switches, text links, widget tabs; same look, bigger area);
  - colour is never the only signal (late says "late", moved says "moved 3×", moods have names);
  - reduce motion respected (Settings switch, and the Windows setting).
- **App icon:** a sky diamond in the dashboard's style (all sizes in `src-tauri/icons`).
- **Installer:** version 1.0.0, a Windows setup (NSIS) that installs for your user only (no admin needed), Start menu entry.

**Checked here:** 92 tests, type check, `cargo check` (new: `startup.rs`, autostart plugin), the accessibility audit script, screens in a browser.

**Make v1.0 (15 minutes)**
1. Stop `npm run tauri dev`.
2. `npm run tauri build` (the first release build takes a while).
3. Run `src-tauri\target\release\bundle\nsis\Chiesa Dashboard_1.0.0_x64-setup.exe`. It installs and opens; the journal folder is asked once (choose `D:\Dashboard data`).
4. Settings → This PC → **Start with Windows** on. Log out and in: it comes back on the right monitor.
5. Use the installed app from now on (Start menu → Chiesa Dashboard). `npm run tauri dev` stays for trying changes.
6. If the project is in Git: `git add -A`, `git commit -m "v1.0"`, `git tag v1.0`.

**Left for later (decided 17 Nov):** sync with the home server and conflict files; dark mode and wallpaper. Next: revisions on the parts you choose, then Phase 6 (live with it).

## Phase 5a · Settings, tags, reminders, overlay, safety (17 Nov 2026) — delivered, waiting for your hand test

Built from the Figma screens 008, 010, 032–035. Choices (17 Nov): two drops; reminders = Windows notification + card; backups outside the journal; **sync postponed until after v1**.

**What is there**
- **Settings** (Tools → Settings, the Search quick list, or "Settings" on the Full page)
  - Look: Light (Dark, Auto and Wallpaper come after v1), **Reduce motion** (nothing slides, pops or fades).
  - Overlay: **Overlay mode** and **Always on top** (both this PC only).
  - Journal: Tags (opens the tag manager), a new day starts at, close-the-day time, day is late at (type 24-hour times, "21:00"), the key.
  - Notifications: event reminders (Off · 5 · 10 · 15 · 30 · 60 min before; a line's own `remind:` wins), close-the-day pop-up on/off.
  - Shortcuts list. Files and safety: journal folder (opens in Explorer), daily backup (last date, Back up now, Open), error log folder. Sync: after v1.
  - Modules: Calendar on/off (takes effect after "Restart now").
- **Tag manager:** click a name or short name to rename it, a dot to change its colour, "+ New tag". Renaming and colours only change settings.json. **delete** moves that tag's lines to Me in every file (Undo in the toast). Me can't be deleted.
- **Reminders:** a timed event reminds 15 min before (Settings changes it): the card top right ("Kelas bahasa Jepang · in 15 min", Snooze 5 min · Open Day) and a **Windows notification**. Snoozed: the chip by the clock says "snoozed · back 18:55" and it comes back then. At the close-the-day time one notification "Close the day · 4 open" if the day is still open.
- **Overlay for real:** in overlay mode the dashboard can't take the keyboard from the game: buttons work, the game keeps focus. Clicking into a text field lets you type, and the keyboard goes back when you leave the field.
- **Safety**
  - Daily backup: one zip of the whole journal folder per day in `D:\Dashboard backups` (next to `D:\Dashboard data`, not inside it), newest 14 kept. Made when the app starts and when a new day begins.
  - **Not saved:** if a file can't be written (disk full, folder gone, file locked), a red chip top right says so; the text stays in the app and is written again every 30 s until it works.
  - Error log: every error card and failed write also goes to `errors.log` in the app's log folder (Settings → Error log → Open folder).

**Checked here:** 92 tests (reminder timing, tag removal + undo, failed-write keeping and retry, backup folder), type check, `cargo check` (new Rust: `safety.rs`, `notify.rs`, overlay typing; plugins notification + zip). Screens in a browser: Settings, tag manager + colours, reminder card, snoozed chip.
**Not checked:** the Windows notification, the zip, Explorer opening, and overlay focus need Windows.

**Your test (10 minutes)**
1. `npm run tauri dev` (the first build downloads the new Rust packages).
2. Settings → Daily backup → **Back up now**, then **Open**: `D:\Dashboard backups\2026-11-17.zip` is there.
3. Add an event 16 minutes from now (`19.30 test #me`). Within a minute: the card top right and a Windows notification. Snooze it; it comes back in 5 minutes.
4. Tags: rename "Tm" to "Tomo", change its colour, add a tag, delete it again.
5. Overlay: switch Overlay mode on over Chill with You. Click Home diamonds: the game must keep the keyboard. Click into the add line, type, Enter: it works; click the game: the game has the keyboard again.
6. Reduce motion on: panels open without sliding.
7. Settings → Error log → Open folder: Explorer opens (the folder may be empty).

**Next:** Phase 5b (start with Windows, accessibility pass, first launch, installer, v1.0).

## Phase 4 · Tools: Capture, Search, Focus (17 Nov 2026) — delivered, waiting for your hand test

Built from the Figma screens 013–031. Choices (17 Nov): Capture from another app = a small box on your monitor; Focus end = soft chime + card; Pomodoro 25 / 5, 15 after the 4th.

**What is there**
- **Tools in the menu** (right of Calendar): Capture · Focus · Search. Settings joins in Phase 5.
- **Capture**
  - Ctrl+Alt+. from any app: a small Capture box opens on the monitor the mouse is on. Enter writes the line and the box disappears, so you are straight back in your app. The dashboard shows "Added · Undo". Clicking elsewhere or Esc closes it.
  - The same box from the menu (Tools → Capture) on Home.
  - Tab changes the mark (task · note · mood · event). `/f /s /r` send it to Future · Someday · a Routine; a day word ("fri") sends it to that day. The chip says where it lands before Enter.
- **Search** (Search diamond or Ctrl+K on Home)
  - Every journal page: days (Top 3, Log, notes under lines, On my mind), Months, Future, Someday, Routines; "show archived" adds the Archive.
  - Every typed word must appear (any order, accents and capitals ignored). Results grouped by page, days newest first.
  - ↑ ↓ pick, Enter opens the page in the Full page with the line highlighted for a moment. The last row logs the typed text to today; with no results Enter keeps it in Someday as an idea.
  - Before typing: Recent (what you opened from Search) and Quick (Capture, Close the day, Hide, Focus).
  - The Full page bar searches too: matches are listed under the "Enter adds it here" chip; ↓ picks one, Enter opens it.
- **Focus** (the Focus diamond by the clock, or Tools → Focus)
  - Pomodoro (25 / 50 / any length), Timer, Stopwatch. Work on: today's open Top 3 (#1 picked), or any open task from the log (type to filter), or none.
  - Running: time left, when the break comes, session diamonds, Pause / Resume, Stop, +5 min. Esc hides it; the clock becomes the timer (ring = time left, "left · Focus · 6.45 PM"), and clicking the clock opens Focus again.
  - Time is up: soft chime, the purple card "Focus done · 25 min · written in today's log", then Start 5 min break · One more · Done. The break is purple in the clock.
  - The day file gets `◷ 25 min focus 18.20–18.45` under the task (or at the end of the Log without a task). The Day page shows it under the task, also under Top 3 lines.
  - Stopping early writes what was worked (if at least a minute). Stopwatch: "Stop & log", then Start again · Edit time · Done.
  - It keeps counting through sleep and restarts (it remembers when it ends, saved in the app, not in the vault).

**Changed on the side**
- Toasts now say where a line went when it left the page ("Added to Someday").
- `src-tauri`: new `capture.rs` (the small window + the key), plugin `tauri-plugin-global-shortcut`, the capture window in `capabilities/default.json`.

**Checked here:** 87 tests (capture routing, search, Focus rules, the focus log line), type check, and `cargo check` of the Rust side (it compiles here now, on Linux). Screens checked in a browser against Figma: Search empty / typing / no results / opened highlighted, Focus idle / running / hidden in the clock / done / break, Capture panel, the Full page bar.
**Not checked:** the global key and the small window need Windows.

**Your test (10 minutes)**
1. `npm install`, then `npm run tauri dev` (the first build downloads one new Rust package).
2. In another app (VS Code, a browser), press **Ctrl+Alt+.** → the Capture box appears on that monitor. Type `call Rina #wo`, Enter → the box goes, you are back in your app, the line is in today's log. Try `/s pottery class` → Someday.
3. If nothing happens on Ctrl+Alt+., another program owns the key: say so and it becomes configurable earlier.
4. **Ctrl+K** on Home, type a word you know is in an older day, Enter → that day opens in the Full page with the line lit up.
5. **Focus** → Start 25 min → Esc: the clock counts down. Click the clock: Focus is back. Pause, Resume, +5 min, Stop.
6. Leave one short Timer (Timer → … → 1 min) running while you play: chime + card when it ends, `◷ 1 min focus …` in the day file.
7. Report anything off against Figma, and any error text (the error card shows it).

**Next:** the rest of Phase 5 (Settings, tag manager, reminders, overlay polish, backups, sync, installer).

## Full page (the Book) · moved forward from Phase 5 (17 Nov 2026) — delivered, waiting for your corrections

Built from the Figma "… · Full page" screens (043–110 in `design/screens`).

**What is there**
- **Opening it:** "Open full page ›" on every Panel page and on the Today card. Esc or "Home · Esc" goes back to Home.
- **The layout:** "Home · Esc" + the three level diamonds + greeting and intention at the top left. The book spread (1110 × 800) has dotted paper, the spine, a sheet behind it, the bookmark and the ribbon tabs Day · Month · Future · Someday · Routines.
- **Right column:**
  - **Capture bar:** writes to the open page; the preview says where Enter puts it. `/t /f /s /r` send it to Today · Future · Someday · a Routine. Ctrl+K focuses the bar. Searching from it arrives with Search in Phase 4.
  - **Compass:** the clock with the other pages as diamonds; arrow keys work too.
  - **Widget:** one per page.
- **Day:**
  - Left page: Top 3, Log and routines, plus the open line.
  - Right page: this week as date diamonds (click one to turn to that day), today's schedule with the now line, On my mind and the mood.
  - On my mind is free text saved in the day file under `## On my mind` when you leave the box.
  - Past days get ‹ · › chips beside the ribbon.
- **Month:**
  - Left page: calendar, Coming up and the open line (pick a date to write to that day).
  - Right page: This month (Top 3), Also this month, and From the Future log with "put on today".
- **Future:** the quarter across both pages; the right page ends with the month pills and the open line.
- **Someday:**
  - Left page: ideas with "plan it".
  - Right page: Picked lately and How it works.
- **Routines:**
  - Left page: every routine with its rhythm, and the line to add one.
  - Right page: this week's count and the last 14 days as a grid. Click today's column to tick.
- **Widgets:** Day → Routines (Daily · Weekly · Habits, with week bars and today's tick). Month → Today (Top 3 + next). Future → this month's Top 3 + the next plan. Someday → Coming months. Routines → Someday (shuffle, plan it).
- **Close the day as a spread:** "Open the full page ›" in the Close the day panel opens the Day tab in purple, with all four parts at once and the big purple "Close the day ✓" diamond plus "Later". What you already filled in carries over.

**Choices made** (say if you want them different)
- Esc on the Full page goes straight to Home, as the "Home · Esc" pill says. The alternative is one level down to the Panel.
- Arrow keys: ← Day · → Future · ↑ Someday · ↓ Routines, and Month takes the slot of the page you are on (as in the Figma hints). They don't fire while you are typing or on a row.
- Settings in the footer says "Settings arrive in Phase 5"; "Hide" goes Home.

**Checked here:** 77 tests pass (new: On my mind replaces only its own section). Type check clean. All five pages, the capture preview, the arrow keys and the Close the day spread were screenshotted at 1920 × 1080 and compared with the Figma screens.

**Your test:** open each page in the Book and compare with Figma page 1, band by band. Write a line, use the capture bar (try `/s an idea`), use the arrow keys, tick a routine in the grid, write On my mind, and walk Close the day as a spread after 21:00. Send the corrections; I'll fix them before Phase 4.

## Phase 3b · Back in line with Figma + Timeline + Calendar (17 Nov 2026) — delivered

**Back in line with Figma** (from `design/INDEX.md`, measured off the Figma layers)
- Panel: tabs 76 × 30 with **Timeline** first, the dark page ribbon ("◇ Today"), the level diamonds and the sky "Open full page ›" pill (greyed until Phase 5), heading 30 + meta ("3 open · 1 moved · close the day at 21:00").
- Rows 19 px; tags tinted in their own colour with a coloured border; the open line has 18 px mark diamonds, the tag it will get ("Me" until you type #…), a **calendar diamond** (pick any day from a mini month) and the key chip.
- Another day: "‹ Sun 9 · Today · Tue 11 ›" chips under the meta and the note "Looking back. Adding a line here writes to that day."
- Month: Figma's big calendar (dots = lines that day) and Coming up first, then the month's Top 3 and Also this month (your pick).
- Future: Figma's quarter ("Oct — Dec 2026": last month · this month · next months, more as you scroll), dated plans inline ("Cousin's wedding · 18 Oct").
- Someday: "plan it" on every idea; Picked lately says "now in November".
- Routines: big "N of M on track", weekday letters over the strip, today's column highlighted, the rhythm in sky on the right ("4× a week · 3 of 4", "once a week · done").
- Rituals (Close the day, Close yesterday, Month start "Hello, December", quiet days): Figma's glass panel under the Today card with the step line, text-link choices (› tomorrow · future · someday · drop), "Not now / Later" and the purple diamond Next. Header and Today stay visible.
- Home: the quick view now opens on a click (Today card → Day, the class chip → Timeline) instead of always showing; the evening drawer is Figma's slim strip; the dock reminder shows a moon ("close" / red "late"), "month", "N days" or "closed".

**New**
- **Timeline tab**: today on a time line: events, and notes, moods and done tasks at the time they were written; "now", the next event highlighted ("in 15 min"), Close the day in purple, Lights out.
- **Quick view** (level 1): ‹ n/6 › flips Timeline · Day · Month · Future · Someday · Routines; "Open panel ›" goes up; routines can be ticked right there.
- **Clock ring**: today's events as small diamonds on the ring (the next one sky, past ones grey), Close the day in purple. Clicking the clock opens the Calendar.
- **Calendar module** (as decided in Figma, screens 113–116): Month (date diamonds + the picked day; click again opens it), Week (day columns; "Show hours ›" opens the hours grid, "‹ Back to the list" returns), Agenda (two columns, skips empty days, names the next free day). It reads only the date spine, so later modules show up in it on their own. Today's open tasks stay on the Day page; the Calendar shows events, planned tasks and today's evening ritual.
- Month start can now change a routine's rhythm ("change rhythm").
- Settings: `"clock": { "lightsOut": "23:30" }` sets the Lights out time on the Timeline.

**Checked here:** 76 automatic tests pass (new: the time line order and "in 15 min", after-midnight times, the week starting Monday, Month start changing a rhythm). Type check clean. Every screen above was screenshotted at 1920 × 1080 with a fake clock (18.45, 21.15, 1 Dec 09.02) and compared with the saved Figma screens.
**Not checked:** no Rust changes.

**Your hand test** (`npm run tauri dev`)
1. Home: click the Today card (not a diamond): the quick view opens on Day. Flip with ‹ › through all six; tick a routine on the Routines page; "Open panel ›".
2. Click the class chip next to the clock: quick view on Timeline ("Rest of today").
3. Panel tabs: Timeline (your day on a line), Day (open line: click the calendar diamond and pick a day, then write a line), Month, Future, Someday ("plan it"), Routines (today's column). Compare each with the Figma screen of the same name.
4. On Day, go ‹ to yesterday: chips and the "Looking back" note show.
5. Click the clock: the Calendar opens on Month under the Today card. Click a date, then again (opens the day). Week → "Show hours ›" → "‹ Back to the list". Agenda.
6. After 21:00 (or `"clock": { "closeFrom": "14:00" }`): the slim drawer and the moon diamond; walk Close the day and compare with Figma "Close day · 1–4".
7. Report anything that still looks different from Figma.

**Next:** Phase 4 (Capture Ctrl+Alt+., Search, Focus).

## Phase 3a · Journal pages (16 Nov 2026) — DONE

**Built**
- **Places** (`core/places.ts`): every journal page is a "place" (a day, `month:2026-11`, `future`, `someday`, `routines`). Done, cancel, tag, edit, move, archive and Top 3 now work the same on every page.
- **Files** (all inside the Journal folder, as the module rule says): `Journal/Months/2026-11.md`, `Journal/Future.md` (one `## 2026-12` per month), `Journal/Someday.md` (`## Ideas`), `Journal/Routines.md` (`## Routines`, `## Paused`). Routine ticks go into the day file under `## Routines`.
- **Month page:** the month as date diamonds (dot = something written that day), Coming up from the date spine, Top 3 of the month, Also this month. Pick a date and the open line writes to that day's file; click the picked date again to open the day. ‹ This month › walks months.
- **Future page:** the next six months. Each shows its Future-log lines plus the plans that already have a day in that month. Month pills pick where a new line goes; typing "jan" or "4 dec" works too. A month that has started but still holds lines shows first, marked "month started · move these".
- **Someday page:** ideas, and Picked lately. › on an idea is "Plan it": this month, a Future month, or a day.
- **Routines page:** every routine with its rhythm, the last 14 days as diamonds (click today's to tick), "on track" / "behind", and "This week · N of M on track" (rolling 7 days, as you picked). Hover: II pause · ✎ edit (name, rhythm, Pause, Archive). Paused routines fold away. New routine = rhythm pills + the line.
- **Day page:** the routines asked for that day, as tick chips at the end of the list.
- **Month start ritual** (purple, 3 steps): last month's open tasks (carry over · Someday · drop) → this month's Future items (this month · a typed day · not yet) → routines to pause and the month's intention. One Undo takes it all back. It shows (drawer + "Month" diamond) on the first days of a month when last month had a plan or Future holds something for it; "Not now" keeps the reminder. It waits for the daytime: in the evening Close the day comes first.
- **Date spine** (`core/dates.ts`): "what is on these dates?" Day files answer in core (events, and tasks still open); modules can add their own through `api.dates.provide`. Month and Future already use it; the Calendar uses it in 3b.
- Popovers (move, tag, Top 3 full) are now fixed to the screen, so a short or scrolling list can't cut them off.

**Choices made while building** (also in decisions.md)
- Moving inside one file (Future December → January) only changes section; between files it keeps history ([<] here, copy there).
- Planning for the current month goes to the Month page; a later month goes to the Future log.
- Coming up shows events from today and open tasks from tomorrow (today's tasks are on the Day page).
- Routines: "every day" is still on track after one missed day this week; "whenever" is not counted.
- Routine ids are readable: `^r-japanese-k3f9`.
- Archived Future lines remember their month: `from:[[Future#2026-12]]`.

**Checked here:** 70 automatic tests pass (20 new: month words, adding on each page, moves between pages, Top 3 of the month, routine rhythms / due / on track / strip, routine commands, Month start end to end with Undo, the date spine). Type check clean. All pages, Plan it, routine edit and the three Month start steps were looked at in a browser at 1920 × 1080.
**Not checked:** no Rust changes this phase.

**Your hand test** (`npm run tauri dev`)
1. Home → Journal → Month. Pick a date diamond (e.g. next Friday): the line shows "→ Fri …". Type `15.00 Fitting #wo`, Enter: it lands in that day's file (`Days\2026\…`), the date gets a dot and Coming up lists it. Click the date again: the Day page opens on it.
2. On Month, without a date, write `Renew the domain #fx`: it lands under "Also this month" in `Journal\Months\2026-11.md`. Hover it → ① puts it in the month's Top 3.
3. Future: pick the Jan pill and write `Tax report #fnb`; then write `Christmas gifts dec`. Check `Journal\Future.md`. Hover a line → › to another month: it just moves section.
4. Someday: write an idea, then › Plan it → This month: it shows under Picked lately and appears on the Month page.
5. Routines: add `Water the plants` (Every day), `Japanese practice` (− / + to 4× a week), `Evening walk` (tap M W F). Click today's diamond on one; open the Day page: the routines due today show at the end as chips, and the tick is in today's file under `## Routines`. Double-click a routine: change the rhythm, then Pause it; "show" under Paused brings it back with Resume.
6. Edit a routine's name in Obsidian or here: its 14-day strip keeps its history.
7. Month start: easiest on 1 December. To test now, add a line under `## 2026-12` in Future, and in `Journal\Months\` make sure November's file exists; then on Dec 1 (or by setting your PC date) the purple "Month" diamond and drawer show up. Walk the three steps, then check the files and press Undo once.
8. Report anything that looks off, and how Week/Agenda should feel before 3b.

**Next:** Phase 3b: Timeline tab, events on the clock ring, the Calendar module (Month grid, Week, Agenda) and the Quick view pages for Month/Future/Someday/Routines.

## Phase 2 · Daily journal (16 Nov 2026) — DONE (Chiesa: going well)

**Built**
- **Day panel** (`modules/journal/DayPanel.svelte`): Today / Past day / Planned tag, level dots, heading + meta + intention, ‹ Today › to walk days, Top 3 and Log in a scroll area with the open line pinned under it, empty states.
- **Rows** (`journal/DayRow.svelte`): hover or keyboard focus shows the diamonds ① › ✕ # ✎. Move picker (tomorrow, this week, Future, Someday, or a typed day), tag picker, "Top 3 is full" card, edit in place with Archive.
- **Keys on a row:** ↑ ↓ move between rows · Space done · E or Enter edit · T Top 3 · M move · # tag · double-click edits. ↑ on the empty open line edits the last line. Esc closes only the topmost thing (a picker, then the edit, then the panel).
- **Open line:** day words and dates ("fri", "tmr", "besok", "21 nov", "next week") show a chip "→ Fri 20 Nov" and send the line to that day; × on the chip keeps the words as text. A time in front of a task makes it an event.
- **Commands (each with Undo):** add, done, cancel, tag, edit (a day word in an edit moves the line), archive (to `Journal/Archive/YYYY-MM.md`), move (moving back reopens the original, no third copy), Top 3 add / replace / remove, set mood, close the day, catch up.
- **Undo is safe:** it refuses ("It was changed again since, so nothing was undone.") if the file was changed after, for example in Obsidian.
- **Close the day** (4 steps, purple; red when late): what got done (you can still tick) → mood + "On your mind" → still open: Tomorrow / Future / Someday / Drop → tomorrow's Top 3 (up to 3, in order, from tomorrow's page or new) + tomorrow's intention. Nothing is written until the last button; one Undo takes it all back.
- **Evening states:** the drawer under the Today card and the dock diamond left of Home. From 21:00 purple "Close", after 01:00 red "Late" (Home turns red too), lilac "Closed" after closing. Yesterday used but not closed → red "Late" for yesterday. Days with nothing written → purple "Quiet" / "Welcome back" (3+ days), one optional line each, or Skip all.
- Home: Today card rows and "Open panel ›" open the Day panel; Quick view "+N more · Open panel ›". The Next up chip now knows 01.30 comes after 23.30.

**Choices made while building** (also in decisions.md)
- A focus line (◷) stays on the day it happened when its task moves.
- "next week" = the Monday after.
- Future items don't get a `from:` link; the `[<]` original on the day already points to the month.
- The Full page button shows but is greyed until Phase 5; "Open panel ›" is the way up for now.

**Checked here:** 50 automatic tests pass (all commands and their undo, move and move back, Future/Someday, archive, Top 3 full/replace, close the day end to end, catch-up, evening phases, quiet days, day words). Type check clean. In a real browser at 1920 × 1080 with a fake clock: Day panel, hover diamonds, move picker, edit, open line chip, planned day, 21:30 drawer, all four Close-the-day steps, the closed state and 01:30 late state.
**Not checked:** the Rust side (no Rust changes this phase, so Phase 1's build should still compile as is).
**Not yet in:** the Full page (Phase 5), Month/Future/Someday/Routines pages (Phase 3), Backspace on a chip (× does it for now).

**Your hand test** (`npm run tauri dev`)
1. Home → Journal → Day, or "Open panel ›" on the Today card. Your real day shows with Top 3 and Log.
2. Type `Dentist fri 15.00` in the open line: chip "→ Fri …" and "○ 15.00". Enter: the toast says where it went; `Days\2026\…-20.md` has it as an event. Undo removes it.
3. Type `Plan fri dinner`, press × on the chip, Enter: it stays today, words kept.
4. Hover a task: the diamonds show. › → Tomorrow. Today shows "› … → Wed …", tomorrow's file has it with `moved:1`. On tomorrow (› in the header) move it back to today: the original opens again, no copy left.
5. Move one task three times over days: "moved 3×" turns red.
6. Double-click a line (or E): change the text and add `#wo`, Enter. Then edit again → Archive: gone, toast "Archived … · Undo"; check `Journal\Archive\2026-11.md`, then Undo.
7. With three in Top 3, press ① (or T) on another task: the "Top 3 is full" card. Replace one: it goes back to the log.
8. Keyboard only: click a row once, then ↑ ↓, Space, E, Esc, M, #. Click the open line and press ↑: the last line opens for editing.
9. Edit today's file in Obsidian, then press Undo on an earlier toast: it refuses and says why.
10. ‹ to yesterday: the tag says "Past day"; add a line there.
11. After 21:00 (or, to test now, set `"clock": { "closeFrom": "14:00" }` in `.dashboard\settings.json` and restart): purple drawer + "Close" diamond. Do all four steps. Check today's file (`mood:`, `= …` line, `closed:`) and tomorrow's file (Top 3, intention). Undo once: both files are back.
12. Red state: leave one day used but not closed (or use Undo after closing). Next day: red "Late" diamond, red Home, drawer "… is still open"; Start closes yesterday. (After 01:00 the same red shows for today.) Put `closeFrom` back afterwards.
13. Quiet days: rename yesterday's file away (or test on a copy of the vault), restart: "Quiet" diamond → one line or Skip all.
14. Report anything that looks off against Figma, plus any error text.

**Next:** use it daily for a week (milestone), then Phase 3 (Month, Future, Someday, Routines, the date spine, the Calendar panel).

## Phase 1 · Foundation (16 Nov 2026) — DONE, hand test passed
**Built**
- **File format** (`src/core/format/`): line-by-line reader and writer for day files. Every line is kept as written; only a changed line is rewritten. Line IDs, repair of copied IDs.
- **Day clock** (`src/core/rules/time.ts`): a day runs 04:00 → 04:00.
- **Commands + Undo + history** (`src/core/commands/`, `src/state/ui.svelte.ts`): `entry.done`, `entry.add`. Each change is one line in `.dashboard/history/<month>.<device>.jsonl`.
- **Files** (`src-tauri/src/files.rs`, `src/platform/`): safe writes (temp file, then swapped in), vault folder picked on first launch.
- **Home** (`src/features/home/`): header, Today card with the real Top 3, add line (+), Quick view of the rest of the log, clock with the sky ring, next-event chip, dock.
- **Modules** (`src/core/modules.ts`, `src/modules/`): Journal and Calendar registered through `setup(api)`; the Home menu, shelf and Panel tabs are drawn from that list. Pages are empty shells until Phases 2–3.
- **Shell**: tray (Show/Hide, Overlay on/off, Quit), only one copy of the app can run, files changed outside the app are picked up within 2 seconds.

**Checked here:** 26 automatic tests pass (round trip on messy hand-edited files, one change = one line, every command and its undo, the day clock, modules can't reach outside their folder or import each other). Type check clean. Home, the add line, the menu and a Panel were run and looked at in a real browser at 1920 × 1080.
**Not checked:** the Rust side (files, tray, single instance, folder picker) could not be compiled here. A first-compile error is possible; paste it and it gets fixed.
**Not yet in:** window position is not remembered (the window always goes to the side monitor); Search and Focus diamonds are placeholders; the sun/horizon in the clock.

**Your hand test**
1. In `app`: `npm install`, then `npm run tauri dev` (the first compile takes a few minutes again: new Rust parts).
2. First launch asks for the journal folder. Choose `D:\Dashboard` (create it first; copying `vault-template` into it is optional).
3. Home appears on the right monitor. Check `D:\Dashboard\Days\2026\` has today's file and `.dashboard\settings.json` exists.
4. Press **+** on the Today card, type `Try the new app #wo`, Enter. Tab changes the mark; add a note and a mood too. The lines show under "the rest of the log" and in the file.
5. In Obsidian (or Notepad), add three tasks under `## Top 3` in today's file and save. They appear on the Today card within 2 seconds. Look at the file again a moment later: each line got a small `^id`.
6. Click a task's diamond: it turns grey, the file shows `[x]` and `@time`. Click again to untick.
7. Add a line, then press **Undo** on the toast: the line is gone from the file.
8. **Home** → the menu shows Journal and Calendar → Journal → Day: an empty Panel with five tabs opens. Esc closes it.
9. Close the app, set `"calendar": false` in `.dashboard\settings.json`, start again: Calendar is gone from the menu. Set it back.
10. Tray icon: Show/Hide, Overlay on/off (over Chill with You: empty space and diamond corners click through), Quit. Starting the app twice shows the running one.
11. Report anything that looks off against the Figma Home, and any error text.

**Next:** Phase 2 (Day panel: rows, hover actions, move, edit, archive, Top 3, keyboard, Close the day).

## Phase 0 · Prepare (16 Nov 2026) — DONE, overlay test passed
**Result (Chiesa, 16 Nov):** compiled, sits on the right monitor, see-through, clicks pass through empty space, button and text box work. One fix: a diamond's empty corners were clickable; diamonds are now marked `data-hit="diamond"` and only the diamond shape counts. Tauri is confirmed.

**Built**
- Project: Tauri 2 + Svelte 5 + TypeScript + Vite (no SvelteKit), Vitest, bundled fonts.
- `src/ui/tokens.css`: every design token as a CSS variable, text-style classes.
- Overlay test screen (`src/App.svelte`) and the click-through loop (`src-tauri/src/overlay.rs`, `src/platform/overlay.ts`).
- The window is borderless, transparent, always on top and fills the side monitor (`src-tauri/src/lib.rs`).

**Checked here:** type check and UI build pass; the test screen was looked at in a browser.
**Not checked:** the Rust side could not be compiled in the build environment (it needs Windows). First compile on your PC may show an error; send it and it gets fixed.

**Your test (5 minutes)**
1. `npm install`, then `npm run tauri dev`.
2. Start Chill with You in borderless window mode on the right monitor.
3. Follow the five points on the card.
4. Report: did it compile · does the window sit on the right monitor · is the background see-through with Overlay on · do clicks on empty space reach the game · do the button and the text box work · any flicker or slowdown.

**Next:** Phase 1 (Home, file format, first command, module shell).

## Paper journal style · tried 17 Nov, reverted the same day
Chiesa wants to use the current journal thoroughly first. The change is kept in tools/paper-journal.tgz to bring back later.

## Report from anywhere · 19 Nov
Ctrl+Alt+/ (global): `report.rs` screenshots the monitor under the mouse with `xcap` (red ring at the mouse), opens the Report window (`ReportWindow.svelte`): Bug/Idea, text, Enter saves, Esc discards, Ctrl+V pastes your own picture. Saved to `D:\Project\Personal Dashboard\feedback\REPORTS.md` + `shots/`, with the dashboard's on-screen context. Settings lists the key. New deps: xcap 0.9, base64 0.22. Checks: svelte-check 0, vitest 99, cargo check (Linux) clean.
Same day: right-click anywhere in the dashboard → "Report this…" (`ContextMenu.svelte`, command `report_here`): the ring goes where you right-clicked and the report names what was clicked (labels › class path › text). Text fields keep the native menu.
Same day: several pictures and videos per report — paste, drop files, Add files… (dialog), and the newest screen recording from the last 15 min is offered (`report_recent_recording`). Files are copied into shots/ as `<time>-<n>.<ext>`; videos are linked as `[▶ video n]`. Box height 600.
Same day: Ctrl+V also pastes copied videos (Snipping Tool Copy, or files copied in Explorer), up to 100 MB each, with a video preview; Save waits while they are read.

## Batch A from the first-impression reports · 19 Nov
Hint line under the dock removed. Click on empty Home closes peeks (`closePeeks`); in overlay mode Rust's mouse loop reads the left button (GetAsyncKeyState) and emits `clicked-through`, which also closes peeks and fades the dashboard away (`state/fade.svelte.ts`: hit areas paused, back after `device.fadeBehind` s, default 5). Report: toast Open/Undo (`report_undo`), `report_place` + folder choice per PC (`device.reportsFolder`), `report_open` / `capture_open` from the Settings shortcut rows, version + open count at the bottom of Settings, ContextMenu names small elements only.
Same day: right-click is now a quick menu (Report this… · Capture · Search · Focus · Overlay mode · Settings · Shortcuts, keys shown, ↑ ↓ Enter). New Tools page `keys` (ShortcutsPanel, centre, `offShelf`), opened by ? or the menu; Settings → Shortcuts points to it. New Page flag `offShelf`.

## R1 · surface model · 19 Nov
`core/rules/surfaces.ts`: four kinds (light, pinned, modal, page), `openSurfaces` (top first = Esc order), `pressCloses` (light dismiss: outside closes, inside keeps, the two sides are peers, a card's press closes only its side, the menu closes on any press outside the dock, nothing under a modal), `escModule`. `state/ui.svelte.ts`: `surfaces`, `closeSurface`, `dismissPress`, `back` from the model; `setToolKind` (centre tools light). App: one capture-phase pointerdown (`data-surface`, `data-module`, `data-side`, `data-neutral`). A1 done: `ViewState` read-only, verbs `addLine`, `alert`; Journal/Calendar use verbs. `tests/surfaces.test.ts` (10). `app/CLAUDE.md` points to `docs/00-compass.md`.

## R1.1 · 20 Nov
Panels are light too (`surfaces.ts`): a blank click closes them; any surface with written text (text inputs/textarea with a value, or `[data-draft]`; Search and filters are `data-throwaway`) is kept (`busySurfaces` in ui). `PanelHost` marks `data-surface="panel:<side>"`. Ambient mode replaces the fade: `main.faded` hides everything but `[data-ambient]` (clock, pill) which shrink to 0.82; hit areas while faded = the ambient ones only (`platform/overlay.ts`); rest on them 350 ms or click (first click swallowed) to come back; default 30 s, options never/5/10/30/until I come back. Tests 110.

## R1.2 · 20 Nov
E5: undo stack keeps `{undo, what}`; Ctrl+Z (App, not while typing, dashboard focused) → `undoLast`, toast "Undone · <what>" ("Nothing to undo" when empty). E4: Search shows "Log … to today" and "Keep … as an idea in Someday" as rows; Enter acts on the highlighted row only. E7: little reminders only on Focus breaks, for a minute after a change (`ui.lastChange`, gap ≥ Settings value), and while nothing waits; never during a running session or over ranks ≤ 35. E14: `core/rules/ranks.ts` + `tests/ranks.test.ts` (no raw ranks in modules). Tests 113.

## R2 · parts kit · 20 Nov
tokens.css: roles layer (`--surface-*`, `--text-*`, `--action*`, `--attention*`, `--press-in/out`) and the Focus skin (`[data-skin='focus']`, violet). `ui/controls.css`: Keycap `.btn` / `.main` / `.quiet` / `.small` / `.on` / `.segmented`. Switched: CloseButton, ToolPanel/RitualPanel/Settings close, LevelBar (Expand ⤢ / ‹ Smaller / Full page ›), Open › on the Today, This week and Focus cards, "+N more · Expand ⤢", Journal "Full page ›", Settings pills and value buttons. Focus files use role tokens; FocusCard/Panel/Full and peeks carry data-skin. `tests/design.test.ts` (words, colour ratchet via `tests/style-baseline.json`). Tests 115. Fix same day: the dock line runs through every diamond's centre (it sat 22 px low on the small ones); the evening reminder is a 76 px Keycap with its label below, like the rest. Then measured against the Figma board at 1:1: keys 60 (Home 104, shelf 46), sharp corners, edge 3 px (4 on Home), key shadow and sky glow tokens, labels 12 px semibold 6 px below the corner (shelf 11 px, 2 px), the zigzag (right starts high, left starts low; centres −12 / −46, equal diamond distance 170 from Home and 136 between keys), shelf 22 px above the highest key with a 16×9 pointer, Home centre 124 px from the bottom. Closed dock: the keys beside Home sit on its centre line, 30 px from its corners (they floated 10 px high and 160 px out); a late key is the only red one (Home stays sky while a dock key shows the alert; `homeRed`), red keys get a red label and glow.

## R4a · Home, dock, system strip · 20 Nov
Figma page 4 decisions built. TodayCard head: big thin day number (Jost 200, 46 px), "Friday, November", greeting; intention as the first line in handwriting (`--font-hand`); counts moved to the foot next to Open ›. Home shows `Header` only when the Journal's Today card is off. Dock rewritten (`features/home/Dock.svelte`): every item absolutely placed (`--x/--y`), staggered up/down on a connecting line, labels below, Keycap diamonds (`Diamond keycap below`), bold icons (`Icon weight`), modules only; Home is a WAI-ARIA menu button (aria-expanded; keyboard open focuses the first module); sky ring at rest pulls into the key on open, hover tightens it; CSS transitions (transform/opacity, ease-out, 30 ms stagger), Reduce motion fades only. Search sits on the dock, Settings left the Tools shelf; Tools icon is now `tools`. New `SystemStrip.svelte` (toolbar, ← → roving focus): Hide (overlay: `hideNow()` ambient until you come back; window: minimise), Overlay on/off, Settings. `layout.ts`: `STRIP`, `RIGHT_BOTTOM` (right column stops 20 px above the strip). Tests 115. Fix same day: the dock line runs through every diamond's centre (it sat 22 px low on the small ones); the evening reminder is a 76 px Keycap with its label below, like the rest. Then measured against the Figma board at 1:1: keys 60 (Home 104, shelf 46), sharp corners, edge 3 px (4 on Home), key shadow and sky glow tokens, labels 12 px semibold 6 px below the corner (shelf 11 px, 2 px), the zigzag (right starts high, left starts low; centres −12 / −46, equal diamond distance 170 from Home and 136 between keys), shelf 22 px above the highest key with a 16×9 pointer, Home centre 124 px from the bottom. Closed dock: the keys beside Home sit on its centre line, 30 px from its corners (they floated 10 px high and 160 px out); a late key is the only red one (Home stays sky while a dock key shows the alert; `homeRed`), red keys get a red label and glow.

## R4b · sheets float, one way each · 20 Nov
Home (`features/home/Home.svelte`): no more step-aside filter or docked-peek column; every card sits in a `.card-slot`; the open small sheet renders inside its card's slot (`.sheet.under`, top 100% + gap), above the Focus card by the clock (`.sheet.above`), or from the column top when its module has no card. Room is measured (`roomUnder`, `roomAboveClock`); a left sheet ends above the Focus card. `Peek` takes `room` and sets its height (page height, min 200). New `ui/TitleTag.svelte` (label; shadow = skin accent) on Today, This week, Focus card and Focus page; the title no longer opens the panel (E1). New `ui/Tabs.svelte` (segmented, WAI-ARIA tabs, ← → Home End, `disabled`) in the small sheet, the panel, the Calendar frame and full page, Routines and Focus modes. `morph` swallows skipped view transitions. Layout audit opens panels via Open › → Expand ⤢. design.test: no title-tag buttons, no hand-made tablists. Tests 117, audit 0.

## R4c · the app audit, built in one swoop · 20 Nov
Decisions: Q1 white on sky stays (Chiesa), Q2 stepped back B + hidden A, Q3 Phosphor. Docs `reviews/R4c-app-audit.md`, compass §11.
- **Shell (Rust):** capabilities split per window (`capabilities/main|capture|report.json`, minimise granted) + `tests/capabilities.test.ts`; `tauri-plugin-prevent-default` (no reload/print/find/zoom keys in release; text fields keep their menu; DevTools + reload in debug); CSP (self, ipc, data/blob images) + `freezePrototype`; closing the main window hides it (CloseRequested → `visibility::set_hidden`); tray per Windows guidelines (`tray.rs`: left click toggles Hidden, Show dashboard · ✓ Overlay mode · ✓ Hidden · Capture · Settings… · Quit, tooltip says Hidden); `visibility.rs` owns Hidden (overlay: UI keeps the Show key; window: minimise) for the Hide key, tray, Ctrl+Alt+H (new global key) and closing; `watch_monitors` re-places the window every 5 s if its monitor changed, and on scale changes; log file in release (log plugin, 1 MB, KeepOne); `shortcut_status` for Settings.
- **Visibility (UI):** `state/fade.svelte.ts` `toggleHidden` / `setHidden`; stepped back = dim 28 % + scale .97, clock and pill .82, default 5 s (3 · 5 · 10 · 30 · never; old 600 → 5); `main.hidden` keeps only the strip's Hide key ("Show", eye-slash, red when late); hit areas `[data-show-key] [data-hit]`. The system strip moved to App (on full pages too); the Book footer and its "⌂ Home" pill are gone (a Home keycap diamond instead).
- **Fit any monitor:** `main` zoom = min(innerWidth/1920, innerHeight/1080).
- **Icons:** `ui/icons.ts` generated from Phosphor by `tools/icons.cjs`; `Icon` takes regular · bold · fill (old names aliased); `ui/Mark.svelte` draws the journal marks; every text-character icon replaced (Close, Expand, linked, carets, Focus, rituals, row actions, activity log, toasts' ✓). Test: no icon characters in markup.
- **Type and colour:** nothing below 12 px (28 places), test; moods without red.
- **Parts:** `ui/Tooltips.svelte` (every `title` becomes the app's tooltip, 500 ms, on focus, keys shown as keys); switch moved to controls.css; Today + and the Focus diamond are Keycap diamonds; Focus card and Calendar ‹ Today › on `.btn`; Close the day / Month start / catch-up on Keycap buttons in the ritual colour; the add line names its mark; friendly error card (plain words, Details, Copy details, Open log folder, Dismiss).
- **Screens:** small sheet in one header row (tabs · linked · Expand · Close as icon keys with tooltips) and sized to its content; one evening signal (the strip under Today removed: `Evening.svelte` deleted); one time format (`core/rules/showtime.svelte.ts`, Settings "Time format"); Settings without Theme/Wallpaper placeholders and without blur; "free" gone from the week; the week card is one Tab stop with ← →; Welcome takes focus; cards lift on hover.
- **Not in this swoop:** the shared Row part (R4c 6) and Top 3 by keyboard on Home (I7); one capture input (with R5); permanent hint lines (R6).
Checks: svelte-check 0, vitest 124, audit:layout 0, cargo check clean.
Fix same day (Chiesa's screenshots + a visual pass of every screen): full pages kept content under the system strip (Calendar side day + This week, Activity log, Journal side widget) → they end above it; the layout audit now opens the full pages too. The Focus key by the clock has its label inside again (the label under it crossed the clock's frame). Focus session times no longer wrap in 12-hour format. The dock reminder's labels are capitalised ("6 open", "Close day", "Late"). Compass: a visual pass of every touched screen before every delivery.

## R4d · one list row · 20 Nov
`ui/ListRow.svelte`: lead (journal mark, icon or a snippet) · time chip (Settings time format) · text · meta · tag · trailing; densities book 40 / sheet 32 / compact 28; a button when it has `onclick` (hover, focus ring, `role="option"` + selected for Search). Used by the Calendar lines (`ItemLine`), the date spine lines (`DateRow`), the Week sheet's day rows, Search (results, typed text, Recent, Quick), the Focus pickers (card and panel). The journal's own line (`parts/Row`) keeps its tick and hover actions; Top 3 marks are keyboard-reachable (I7). Search's "Hide (overlay mode)" was two words for one thing: now "Hide the dashboard · Ctrl+Alt+H" (the toggle). Focus panel: Start is a Keycap main button, "Pick another task".
Visual pass found two bugs I had made: the card hover lift (a transform) moved fixed popovers inside the card off screen → hover is shadow only; popovers, the right-click menu and tooltips were placed in screen pixels inside the zoomed stage → `ui/stage.ts` `stageZoom()` converts (checked at 125 %).
Flow review (docs/reviews/R4d-flow-review.md): "tmr 15.00" / "at 9.30" make events (draft.ts, tests/draft-time.test.ts); the add line keeps 180 px for the words and wraps its chips; the time chip uses the time format; ticking says "Done · …" with Undo, a change without a toast removes an older Undo toast (it would have undone the wrong thing), Undo says "Undone: …"; tooltips hide on any key.
S1/S2 (approved): `ctx.peek(module, page, date, highlight)` with `ui.sheetDay` / `ui.sheetHighlight`; a day on the week card opens the Calendar small sheet on that day; Search Enter/click opens the Journal small sheet with the line marked (Row `highlight`), Shift+Enter or Shift+click the full page.

## 20 Nov · Dark mode (C · navy glass, warm paper)
- Step 1: ~90 raw colours in 40 files onto tokens; `tests/design.test.ts` now scans every component and `controls.css` (hex, rgb, white, black) and allows none; `style-baseline.json` removed. New roles: `--surface-glass/-soft/-faint`, `--surface-muted`, `--surface-under`, `--surface-wash`, day tints, heat ramp, activity kinds, problem card, `--shadow-tint`, `--fill-strong`, `--action-edge`, `--tag-lift`.
- Step 2: drafts A/B/C rendered with `npm run visual -- --css draft.css`; board on Figma page 4. Chiesa: C, default Day and night.
- Step 3: `:root[data-theme='dark']` in `ui/tokens.css`; `core/rules/theme.ts` (`isDark`, 06.00/18.00, tests in `tests/theme.test.ts`); `ui/theme.svelte.ts` (`startTheme` in every window from `main.ts`, checks every 30 s, follows Windows' setting, `storage` event across windows, 1 s colour fade unless Reduce motion); device pref `theme` (default `daynight`); Settings → Look → Theme. The problem card is opaque now. Visual pass: `--theme light|dark|daynight`.
- 21 Nov · Overlay clicks: every control (button, tab, link, field) is its own hit area, not only `data-hit` boxes; the Book's ribbons stuck out of the spread and clicks went to the app behind (`platform/overlay.ts`). Compass: frame line and hint line removed.

## 21 Nov · R5 (one command list) and R6 (words)
- `core/commandList.ts` (type, `matches` by word start, `clashes`, `REFERENCE_KEYS`) and `features/shell/commands.svelte.ts` (the list: Capture, Report, Hide, Search, Undo, Help, Overlay, Settings, Focus, Close the day, and every module page). The right-click menu (`menuItems`), the Help sheet and the palette all read it. Tests: `tests/command-list.test.ts`.
- Ctrl+K is the palette: "Commands and pages" first, then lines, then typed text. Enter runs or opens the small sheet; Shift+Enter the full page. Quick (before typing) comes from the list.
- One capture input: the Capture box uses the add line's mark order (task · event · note · mood) and shows the time chip; the landing chip follows the time format. Type to capture: a letter typed on Home with nothing else holding the keyboard opens Capture with it (`features/tools/captureSeed.svelte.ts`).
- R6: every permanent instruction line removed (Timeline, Week sheet, Calendar full pages, Focus panel and full page, add line, row edit, routine edit, Month, Search, Capture, Report box, tag manager, full-page bar placeholder); the explanations are on the Help sheet (? · keys from the list, reference keys, Good to know, Reports and this app, version). Settings keeps settings only (no error-log row, no version, no "after v1" placeholder). Test: `tests/design.test.ts` "no instruction lines on the screens".

## 21 Nov · Run-through before the checkpoint
- Every time follows the 12/24 h setting: the Activity log, "Day closed at", "until 23.30", "close the day at", Focus "break at / ends at / started", the Week columns, the clock's tooltips, Welcome; `showTime` also turns "21:00" into "21.00" in 24 h. Focus lost "the time is on the clock".
- Undo names the change, not its message ("Undone: Day closed"; `undoneName`, test).
- Contrast (axe, light and dark): deep sky text #0B8DC2 → #0877A3 (key edges keep #0B8DC2 via `--action-edge`); the Timeline's "evening ritual" in deep purple; weekend head cream lighter; weekend text #9A5718; Sunday no longer red (red only means late): Sat and Sun match. Left as decided: white on sky; done lines faded.
- Diamond keys show a keyboard focus ring with a gap (the keycap shadow hid it).
- Palette: typed-text rows are options of the list (screen readers); PanelHost tab switch no longer warns.

## 22 Nov · Bug round 1 (1.1.1)
- **Settings, Search, Capture, Help and the Calendar/Focus expanded sheets didn't step back or hide** in overlay mode: their hosts are `display: contents` wrappers, which have no box, so the fade on them did nothing. The wrappers are marked `data-frame="own"` and App.svelte fades or hides their children.
- **Settings never closed** on a click outside or behind: its time fields always hold text, which counted as "writing". Now only the focused field with text (or `data-draft`) keeps a surface open.
- **The Focus card** is a pinned surface (`card:focus`): Esc closes it when on top; a press outside doesn't; the timer keeps running. `registerPinned` in ui.svelte.ts, test in surfaces.test.ts.
- **Hide, Overlay and Settings in the strip** no longer close what you have open (`data-neutral`).
- **Leaving the full page** no longer squashes a picture of the whole page into the sheet: level morphs crop and fade the content instead of stretching it (tokens.css).
- **The Timeline** drew note/mood/moved marks as typed characters ("–Phaser", "=Tired"); now `ui/Mark`. Future's empty state lost its dash. A test catches typed marks.
- **A tooltip stayed** over the stepped-back dashboard; stepping back or hiding clears it.
- **The add line's "Enter"** was a label that looked like a button: now a real **Add** button (Enter still works); the chips' × are icons.

## 22 Nov · Bug round 1, part 2: adding and acting on lines (reports 21 Nov)
- **+ on the Today card** opens the small **Day sheet** ("Today's log") with the add line at its foot and the cursor in it (`ADD_LINE` highlight, `home/addLine.ts`); the drawer under the card is gone. The sheet shows the last five lines while adding, and a new line flashes once. The Day sheet may grow to 420 px.
- **Lines act in every sheet size:** the small Day sheet uses `JournalRow` (was the plain Row). On hover two labelled buttons, **Done** and **Top 3**, sit before the diamonds (move, cancel, tag, edit).
- **Right-click a line:** Done · Make Top 3 · Move to… · Tag… · Edit · Cancel · Archive, with their keys, above the usual menu. Anything can offer items: `ui/contextItems.ts` (`offerMenu`, read by ContextMenu).
- Words: "Today's log", "Nothing logged yet". Icon added: `archive`.
- Checked: type check, 139 tests, layout check, a click-through (+ → type → Enter → hover → right-click → Make Top 3 → Top 3 full) in light and dark, no page errors.

## 22 Nov · Delete all data (Chiesa: "reset the whole data / delete the whole data")
- Settings → **Start over → Delete all data…** opens a box under the row (it scrolls into view, the cursor goes in the field). Typing **delete** unlocks the red button. Chosen with Chiesa: one safety zip first, and the settings reset too.
- Rust `safety::delete_all_data`: zips the whole journal folder to `before-delete-<date>-<time>.zip` in the backups folder, then removes only `Days`, `Months`, `Journal` and `.dashboard`. If the zip fails, nothing is deleted. Daily pruning and "last backup" now only count dated zips, so the before-delete zip is never pruned and never shown as the daily one. Rust test in safety.rs (a .rar and `.obsidian/` stay).
- Front end: `deleteEverything` in state/safety.svelte.ts clears this PC's settings (keeps `vaultPath` and `deviceName`) and reloads, so the Welcome screen shows.
- The red edge is an accepted exception to "red only means late" (05 §6, X5).
- Checked: type check, 139 tests, `cargo test --lib safety`, `cargo check`, a browser click-through in light and dark (box, typing, delete → Welcome), no page errors. Not checkable here: the real delete on Windows (see the release check).

## 26 Nov · Main monitor and back, then 1.1.1 (Chiesa: "a toggle button to switch between monitors so inputting is more comfortable")
- Rust `placement.rs` owns which monitor the window fills (`fill` replaces `fill_side_monitor`; the monitor watch and scale changes use it). `toggle_monitor`, `monitor_count`; global **Ctrl+Alt+M**; tray ✓ "On the main monitor". Going to the main monitor shows the window and focuses it; it always starts on the side monitor.
- Front end: `state/placement.svelte.ts` (`ui.onMain`, `ui.monitors`, the `placement-changed` event). The strip gets a **Monitor** key after Hide (only with 2+ monitors; "Back" and pressed while on main); the command list gets "Move to the main monitor / Back to the side monitor" (right-click menu, Ctrl+K, Help); Settings → Shortcuts lists the key and says if it's taken. Icon `monitor-arrow-up`. The visual pass finds strip keys by title now and has a `monitor-main` scene.
- No Figma round: one more key in an existing row, same part and pattern as Overlay; checked on screenshots.
- Version 1.1.1 (package.json, tauri.conf.json, Cargo.toml), CHANGELOG dated.
- Checked: type check, 139 tests, cargo check, layout check, the visual pass (home, settings, help, context menu, monitor-main, overlay-hidden). Not checkable here: the real move between monitors (release check 12a).

## 26 Nov · 1.1.2 batch from the first evening of use (12 reports, filling in old days)
- Flicker: the view transition faded the whole screen out and in at offset times; in the transparent overlay window that showed the game through (a grey flash, seen in the 17.37 video). Now the root swaps at once and only the moving frame cross-fades, both images over the same 160 ms with plus-lighter.
- `fadeAway` skips while a full page (`ui.book`) is open. `placement::fill` uses the monitor's work area (above the taskbar).
- Toast Undo: white text on navy in both themes.
- `entry.add`: notes and moods get `@hh.mm` only when written to today's page; `entry.done` stamps only on today. New command `entry.setMark` (task / event / note / mood), offered in the line's right-click menu.
- Right-click menu: Report this… first, then the line's items (with dividers: Done… Edit | Make it… | Cancel, Archive), then the general ones. `offerMenu` takes `'line'` dividers.
- BookHead always shows ‹ › (Today / This month only when away); Day's week row has ‹ › and "Week of 9 Nov".
- Row: text wraps (`--row-lines`, the Today card sets 1); done = sky diamond with a tick + strike-through; `ontag` makes the tag a button (TagPicker).
- OpenLine: one kind key + menu (Tab still cycles), a time picker (hours follow 12/24 h, then :00 :15 :30 :45) and a tag picker (`ui/tagList.ts`); the pickers write "15.00 …" and "#tag" into the line on save. Future offers task, event, note. Popover left-aligns when right-aligning would run off the left edge.
- Hint lines removed from the Today card, the Day page and Month.
- Not done here (need a design round): an Intentions page; the report manager; the Settings look.
- Checked: type check, 139 tests, cargo check, layout check, a click-through of the Book Day page in light and dark (add, tick, kind menu, time and tag pickers, right-click menu, week ‹, Month ‹ ›), the visual pass for the touched scenes. Not checkable here: the flicker fix and the taskbar fit (Windows only).
