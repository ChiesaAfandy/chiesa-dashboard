# Decisions Log
Newest at the bottom. Format: date, decision, reason. Mark (tentative) if not final.

- **2026-11-09:** Restart from the Reset Canvas. Alpha and the ChatGPT plan are references only.
  *Reason:* scope became bloated and cluttered.
- **2026-11-09:** Desktop-first, landscape, on my main PC. Home server for storage/sync/backup.
- **2026-11-09:** Not Notion. *Reason:* walled garden, I want control of my data.
- **2026-11-09 (tentative):** Notes and logs stored as plain Markdown files that Obsidian can open.
  *Reason:* fail-safe; if the app fails, everything is still readable in a proper app.
  How the app relates to Obsidian (plugin vs separate app on the same files) is decided in Step 7.
- **2026-11-09:** Game home screens (Blue Archive, Stella Sora, Nikke, Chill with You) are the visual
  reference, not the ChatGPT mockups. *Reason:* games keep the scene clean and put detail behind a tap;
  the mockups crowd the art with cards.
- **2026-11-09 (tentative):** The calendar/date is the spine of the system. Every item (daily page, missions,
  events, notes) is attached to a date; extra tools are modules that plug into dates.
  *Reason:* systems need date and time; keeps modules independent; matches Obsidian daily notes.
- **2026-11-09 (tentative):** Core loop = BuJo daily ritual as a gacha daily: login → 3 missions →
  capture → end-of-day review/claim → migrate unfinished. *Reason:* the ritual already worked for me;
  the game loop gives it a trigger and a reward.
- **2026-11-09 (tentative):** No punishing streaks; returning after a gap must be easy and guilt-free.
  *Reason:* my real pattern is falling off for a week; the app must survive that.
- **2026-11-09:** Daily loop in `02-one-real-day.md` confirmed as roughly correct.
- **2026-11-09:** v1 has its own built-in calendar/date system; no Google/email calendar sync yet.
  External calendars become a module later. *Reason:* not sure yet which accounts; don't block on it.
- **2026-11-09 (tentative):** Phone access is wanted later. v1 is PC-first, but tech choices must not
  rule out a phone version (mornings start on the phone). Decide how in Step 7.
- **2026-11-09 (tentative):** No gamification *system* in v1 (no RPG, no collecting). v1 only makes the
  loop feel satisfying (checking off missions, end-of-day claim). Real "gameplay" is designed after the
  loop has stuck for a few weeks. *Reason:* RPG/collection feels bloated; it's a want, not a need yet.
- **2026-11-09:** The app is a daily journal *and* a task tracker. Notes `-` and feelings `=` are first-class,
  with an always-available brain-dump capture. *Reason:* I need a place to throw what's on my mind.
- **2026-11-09:** Use my own BuJo signifiers in the app (`•` task, `X` done, `>` migrated, `o` event, `-` note, `=` feeling).
- **2026-11-09:** Tags: FX (FXMedia), Wo (wedding organizer), Tm (Tomodachi), Fnb (food business), plus Personal.
- **2026-11-09:** Evening is the main ritual: a small optional close that reviews today and sets tomorrow's top items.
  Morning needs no action. *Reason:* I check things more at night; mornings start on the phone with scrolling.
- **2026-11-09:** v1 scope LOCKED (`03-smallest-version.md`). All extra ideas live in `parking-lot.md`.
- **2026-11-10:** Today/Month open as panels over the scene; Home shows top items only (the 1-3 ranked last night);
  evening close has both a manual button and an automatic red dot after a set time.
- **2026-11-10 (tentative):** v1 runs as a transparent, always-on-top overlay on my right monitor. The scene is
  whatever is underneath (Chill with You with UI hidden, or wallpaper). The app has no scene art of its own in v1.
  *Reason:* right monitor is unused; Chill with You already provides a beautiful scene; less to build.
  *Implication:* must be a desktop app (not a browser tab). Needs a small feasibility test first.
- **2026-11-10:** Keep Chill with You's pomodoro timer (it drives their game progress); my app uses my own tools for
  everything else. Layout must leave their timer area (top right) visible.
- **2026-11-10:** Right monitor = 1920x1080 (design target). Main monitor = 2K. Click-through on empty areas: wanted.
- **2026-11-10:** Overlay concept PROVEN (experiment 01 passed): on top of fullscreen Chill with You, click-through,
  typing, 60 FPS, blur all work. The app will be a transparent overlay desktop app on the right monitor.
- **2026-11-10:** Global hotkey must not be Ctrl+Alt+Space (taken by Claude app). Choose later.
- **2026-11-10:** For now, avoid overlapping Chill with You's UI (hide-UI also hides their pomodoro). Later: maybe replace their UI entirely or make my UI movable.
- **2026-11-11:** The app is a **standalone always-open app on my second monitor**; overlay on top of other apps
  (Chill with You, browser) is an extra mode. Phone quick capture later. Pieces should be movable/customizable.
- **2026-11-11:** All my BuJo collections are core, not extras (Intention, Index, Key, Future, Someday, Routines,
  Monthly, Daily). v1 scope from `03-smallest-version.md` will be revised accordingly (pending confirmation).
- **2026-11-11:** History principle: cross out instead of delete, edits keep a trail, archive; permanent delete is deliberate.
- **2026-11-11 (tentative):** Daily Reminders + Habit Log merged into one concept: **Routines** with a rhythm.
- **2026-11-11:** v1 RE-SCOPED = the full notebook, built in 5 slices: (1) Daily Log + evening close + history,
  (2) Monthly Log + monthly migration, (3) Routines, (4) Future/Someday/Intention/Index/Key, (5) movable pieces,
  overlay mode, quick-capture hotkey. Phone, calendar sync, finance, deep game system stay in parking lot.
  Replaces the earlier "Daily Log only" v1.
- **2026-11-11:** Visual direction comes before the screen spec: 3 styles of the same Today screen (A Game HUD,
  B Tactile notebook, C Adventurer's journal hybrid).
- **2026-11-11:** Visual: combine A's softness + B's paper interaction inside windows + Stella Sora/Chill with You patterns = direction D. Light and dark themes, switchable or automatic by time.
- **2026-11-11:** No screen-change flash/swipe transitions.
- **2026-11-11:** No scoring system in v1 (XP, levels, rewards, claim, milestone gifts). v1 = my journal flow only.
  Game layer goes to parking lot until the flow is right.
- **2026-11-11:** Every container can be minimized to a small summary or hidden.
- **2026-11-11:** Visual baseline for prototyping = `visual/my-style.json`. Final visual design is mine to do later;
  don't polish visuals now. Calm motion: X draw + soft pop only (no stamps, no sparkles).
- **2026-11-12:** Accepted Claude's recommendations (to try in prototype v2):
  SUBTRACT: merge Top 3 + Routines into one Today card; no Index button in dock (dock = index, plus quick jump);
  no Intention button (shown at evening close / month start); clock is an optional widget; edit history only on click.
  ADD: Ctrl+K quick jump + search; capture with date words (today/tomorrow/14 nov); month start (migration) screen;
  welcome back screen; empty states; read mode for past days; routines setup (rhythm); visible save/backup status.
- **2026-11-12:** Not using the design canvas for now; continue with the HTML prototype.
- **2026-11-12:** Plan: build slice 1 and use it for a week before slices 2-5. Decide the Markdown data format early (Step 7).
- **2026-11-12:** Screen spec confirmed. Day boundary 01:00 · Intention rotates daily · Close day dot 21:00 ·
  Welcome back after 3+ days · Future Log shown per quarter · user-managed tags (Settings + #NewTag in capture).
- **2026-11-12:** Framework = **Tauri** (pending experiment 02 overlay test on my PC). Data = **option C** (Markdown truth + markers + side history).
  Phone later = Android. Before building: a preparation step to inventory tools, server, skills, workflow (`08-preparation.md`).

## 2026-11-14 · Design phase D1 (Figma)
- Main design file: Figma "Chiesa Dashboard Design". The FigJam moodboard has been migrated into it.
- Starter plan allows 3 pages: **Main Project** (final screens) · **References** (moodboard, everything we discussed) · **Design System** (foundations + components together).
- References page sections: 0 Read me · 1 Game refs · 2 Voez (slots waiting for your screenshots) · 3 Sketches + wireframe (rebuilt as editable layers) · 4 Journal · 5 Setup · 6 What we explored (with verdicts) · 7 ChatGPT mockups (what not to repeat).
- Images can't be uploaded automatically (the network blocks Figma's upload server). Workflow instead: drag all of prep/figma-import/*.jpg into the "Drop all 67 images here" box, then Claude sorts them into their slots by file name.
- Working rhythm: 1 h/day. Stack: Svelte + TypeScript. Design first (D1–D5), then M0.
- **2026-11-14:** All 67 reference images are placed in Figma. Videos analysed → `references/games/ANALYSIS-voez-stella.md`.
  Direction for D2: **Voez = skeleton** (white canvas, thin line-zones, diamond buttons, one accent, calm fades).
  **Stella = behaviour** (location-pill header, paper-card popups that settle in, row pattern, list cascade). No full-screen wipes.
- **2026-11-14:** Figma official connector hit the free-plan limit (20 calls/month). Switched to **Figma MCP Bridge** (gethopp, MIT, local plugin + `npx @gethopp/figma-mcp-bridge` in Claude desktop config, run_script on). Plugin files: `tools/figma-mcp-bridge/`. Figma desktop must have the plugin open while we work.
- **2026-11-14:** D2 built on the "Design System" page:
  - Variables: `Color · Light` / `Color · Dark` (25 tokens each; the free plan allows 1 mode per collection) and `Size`.
  - Text styles: Jost for the UI, Kalam for the journal. M PLUS Rounded is not installed in Figma.
  - Components: Diamond button (S/M/L × Idle/Hover/Active/Accent), Button, Tag, Panel header, Journal row (9 signifiers), Routine row, Clock diamond, Paper card (+ settle-in motion notes).
  - Open: pick the accent, **coral or teal**.
- **2026-11-14:** Direction v2 after review:
  - **Accent:** sky blue (Blue Archive-like, `accent/sky`). Red becomes `signal/red`, used only for attention (moved, close-day). Gold = special moments.
  - **Idea under test:** tint by moment, like Voez difficulty (day = sky, evening close = red, month start = gold).
  - **Fonts:** Jost only for display and numbers; **Nunito** for reading text. Journal trial without handwriting (`Journal Sans`).
  - **Liked:** routine row + clock diamond (clean, "Apple-like"); the flat paper card.
  - **Wants flair:** Voez animated shapes, Stella off-grid positioning, Persona hand-made theming.
  - **Built:** a flair kit (slanted tag, ghost numeral, diamond cluster, cut-corner panel, sparkles, diagonal band). Rule: max 2 flair moves per panel.
- **2026-11-14:** D3 started on the Main Project page. Home at 1920×1080 in three frames: Standalone Day, Standalone Evening (red tint), Overlay on Chill with You. Accent set to a lighter cyan (#33B9EE).
  - Finding: in overlay, our panels collide with CwY's own UI (clock top-left, level/loop top-right, tool column right, music bar bottom).
  - Needs: movable/snap panels, or a CwY-aware layout preset.
- **2026-11-14:** Feedback:
  - Lighter cyan approved; evening tint looks cool; flair approved; overlay layout left as is for now.
  - Icons: **Phosphor Light** (MIT), imported as 21 components (Design System → "I · Icons") and used in the Home nav. No Figma plugin needed.
  - **Proposal B** (Claude's layout) added under the Home frames for comparison:
    - Today two-page spread as the hero; capture bar top-centre.
    - Voez 4-way hub around the clock (Month/Future/Index/Someday); quiet dock for rare actions.
    - One main action at a time; collections open as paper cards.
- **2026-11-14:** Chiesa likes Proposal B but wants everything minimisable (taskbar-like; click reveals). Added:
  - **B · Minimized (resting):** capture bar, Today strip with top 3 only, small clock (hub hidden until hover), PARA dock.
  - **B · Projects opened:** a PARA diamond opens a paper-card flyout.
  - **PARA mapping:** Projects = active projects · Areas = tags (Personal/FX/Wo/Tm/Fnb) · Resources = notes & references · Archive = past days/months.
- **2026-11-14:** **Playground** section on Main Project (y=3000):
  - Mix A / Mix B blank canvases, plus a Parts bin of 21 parts (v1, B, B-min, flair).
  - Feedback goes on yellow "Note for Claude" stickies (component). The bridge can't read Figma comments; the official connector can, but it's out of calls this month.
- **2026-11-14:** PARA parked (see parking-lot.md). Navigation = **one main button** bottom-centre (like Windows Start / Home; Space to open, Esc to close) that raises a paper menu: search, Voez staggered diamonds (Today, Month, Future, Someday, Routines, Index, Mood, Settings), recent pages, quick actions. Frames: "Home · B · Minimized (resting)" and "Home · B · Menu opened".
- **2026-11-14:** Navigation revised:
  - **Home diamond** (bottom-centre) toggles a **ring of destination diamonds** around it (no container); Home becomes "Close".
  - **Search bar** sits next to Home (Windows Start + Search). Clicking it / Ctrl+K opens the paper panel with results.
  - The search bar is also the capture bar (Enter = capture into today); the separate top capture bar was removed (to confirm).
  - Frames: "Home · B · Minimized (resting)", "Home · B · Ring open", "Home · B · Search open".
- **2026-11-15:** Navigation & clock revised (row "Home · C" on Main Project, x=8400+):
  - **Search** = small diamond next to Home. It opens the liked paper container: search/capture field, destination diamonds, Recent, Quick.
  - **Home** opens a menu around itself, without a container. Ring replaced by two options:
    - **A · Diamond bloom:** a lattice forming one big diamond, with Home as its bottom tip.
    - **B · V wings:** two arms on Voez's 45° lines; journal places left, tools right.
  - **Clock** moves bottom-left (closer to the main monitor) with 2 mechanisms:
    - click → paper calendar (month + day agenda)
    - "Focus" satellite → pomodoro / timer / stopwatch; the countdown shows in the diamond and the outline fills.
- **2026-11-15:** Home menu option C added: **horizontal sides** ("Home · C · Home sides", x=21000).
  - Diamonds slide out left (journal places) and right (tools) in a slightly staggered row; Search moves to the end.
  - Focus mode is a plain timer for now; task-linking kept as an idea for later.
- **2026-11-15:** **Side menu chosen** for Home.
  - Main Project page reorganised: "Current direction · Home (side menu, clock left)" section at the top, holding C Resting, C Home sides, C Search menu, C Clock calendar, C Clock focus, plus Proposal B spread (= Today expanded).
  - Unused versions moved to the "Archive · explored ideas" section with why/revisit tags (also listed in parking-lot.md).
- **2026-11-15:** Dock has **2 persistent modes** instead of an open/close menu.
  - **Collapsed:** Home + Search only.
  - **Expanded:** places left of Home, Search right next to Home, tools after it. Always visible, no dimming, Home always means Home.
  - A small ‹ › handle at the left end switches modes; the choice is remembered.
  - Frames: "Home · C · Dock collapsed" / "Home · C · Dock expanded".
- **2026-11-15:** Design polish pass (frames "Home · C2 · Polished · collapsed/expanded" in Current direction):
  - Centre hero = art slot + intention line.
  - Greeting folded above Today; glass "Next up" card top-right.
  - Cyan only for now/active/main; decoration neutral (new `deco/line`). Tinted canvas (new `bg/canvas`).
  - Warm paper = my writing, cool glass = controls.
  - Today strip loses its notch; ribbon = signature.
  - Titles heavier (Title/L Jost Regular, Title/M Jost Medium); labels min 12px (global text styles).
  - Dock hierarchy: Home 128 / Search 80 / 6 icon-only 72px destinations with hover labels; Index & Mood move into the Search menu.

## 2026-11-15 · Polish pass feedback
- Background = the user's own wallpaper, full-bleed. No art slot in the center; the center stays open. Default when no wallpaper: soft cyan wash.
- Layout rule: left-heavy on purpose. The left side of the second monitor is nearest the main monitor; looking further right strains the neck. Important or frequent items go left (Today, Next up, clock).
- Colors: grey/lavender canvas rejected as bleak. Keep the brighter cyan look (cyan wash, cyan accents, sky-soft top-3 rows). Avoid bland colors in general.
- Notched Today strip kept (without it the strip looks boring).
- Icon-only dock kept. Later: redesign icons to be more distinguishable from each other.

## 2026-11-15 · Checkpoint saved
- Figma version history: "Checkpoint · Home polished + wallpaper (2026-11-15)". Restore from File → Show version history if the next steps go wrong.
- State at checkpoint: Home 01 (collapsed) / 02 (expanded, CwY daytime wallpaper), flow 01→06 arranged, notes fixed. 03–05 still in pre-polish style. Next: organize layout/flow, restyle 03–05, generate remaining screens.

## 2026-11-15 · Flows organized, remaining screens drafted
- Figma version: "Flows organized + 23 screens drafted (2026-11-15)".
- Main Project section renamed "Current direction · Dashboard flows" with rows A Home, B Collections, C Capture & rituals, D States (map in design-summary.md).
- Active dock destination = dark (ink) diamond; Today keeps its sky fill.
- Drafts only; waiting for comments before polishing.
- 2026-11-15: Board re-laid out as a flowchart (trunk + labelled branches) instead of rows; easier to see what leads where.
- 2026-11-15: Shared parts are now components (section "Components · shared parts", left of the flowchart): Dock · expanded, Dock · collapsed, Clock, Focus satellite, Today strip, Next up, Greeting, Quiet corner. Edit the main once → all screens update. Not linked on purpose: 05's focus clock, 21's empty Today strip.
- 2026-11-15: Clickable prototype wired. Flows: "Dashboard · start at Home", "Evening · Close the day", "App start · Welcome back". Esc = back, K = Search, . = Capture on Home.
- Figma file lives in Drafts (key w2fxBVxdNSQOf6PDcoeq6Y). Figma's cloud MCP is capped on the Starter plan, so work goes through the desktop bridge; comments are read via screen.

## 2026-11-15 · Home (01) notes answered
- "Note for Claude" cards now grow with the text (fixed width, height hugs).
- Clock: "click → calendar" removed. New day ring: 06.00→24.00 around the diamond, gold dot = now, ink mark = 21.00 close the day. Clock is now a variant set (one per time used in the screens).
- Settings/minimize corner removed from all screens (Settings stays in the dock).
- Next up fixed: 19.00 class at 18.45 = "in 15 min".
- Open: pick a Home direction in Figma section "Ideas · Home 01": A Day line (Home button = Today + progress), B Journal page (capture on Home, button = Write), C Evening & dailies (button changes with time of day). Intention moves to the header in all three.

## 2026-11-15 · Home layout chosen (your arrangement of idea B)
- Layout: journal header (date + handwritten intention), Today card, clock bottom-left, class chip under the clock.
- Class chip opens a quick panel; ‹ › flips Rest of today / On your mind / Dailies (component "Dashboard / Quick panel").
- Dock: Home stays Home (opens the menu). The arrow handle is replaced by a reminder diamond: "Today · 3 left" by day, "Close the day" (gold) after 21.00.
- Clock: ring is now a true 24 h day (top 00, right 06, bottom 12, left 18); date shown as numbers (17 / 11).
- Dailies: user no longer plays gacha games; keep the card for later, to be reworked.
- Open: clock option 0/1/2/3 (board "Clock · pick one").
- Working rule: suggestions come as labelled options with one clear difference each, plus a recommendation.
- 2026-11-15 · Layout: pic 3 kept (clock bottom-left, Focus top-right of it, class chip under-right; quick panel opens in the left column under Today). Dock: reminder diamond 72 px, mirrored distance with Search. Trying clock 1+2 (events on the ring + dusk sky) in "Home · your layout".
- Bridge note: an export that times out jams the plugin's export queue; fix = re-run the plugin. Claude now exports small pieces with a time limit.
- Bridge export cause (found 15 Nov): Figma stops rendering when its window is covered or in the background, so exports wait until it is visible again. Fix: bring Figma to the front (Claude does this before checking visuals). Restarting the plugin is not needed.

## 2026-11-15 · Home locked in
- Real screens 01–05, 11, 13–21 now use the new Home: shared "Header · journal page" (glass backing so it reads on the wallpaper), Today card under it, clock bottom-left, "Next up · chip" under the clock.
- New screen 01b: quick panel open (click the class chip; click again or Esc to close).
- "Dock · collapsed" is now a variant set: Reminder=Today (day) / Reminder=Close day (after 21.00). Home opens the menu (02).
- Page screens (06–10, 12, 22) keep their small greeting; only the clock and Focus moved.
- Clock: 1+2 (sky fill) rejected. New options with the same mood but a white clock: A coloured ring (Claude's pick), B warm glow, C little horizon. Waiting for the pick; real screens still use the plain clock.
- 2026-11-15 · Clock: A + C chosen to try, now in the real clock on every screen: ring coloured by time of day (navy night → pink dawn → bright day → orange dusk), a small horizon in the bottom corner with the sun rising/setting and a crescent moon at night, events as ink blocks on the ring.
- 2026-11-15 · Menu problems found: two menus doing one job (expanded dock + Search panel), icon-only zig-zag dock with look-alike icons, dock runs into the class chip and covers Chill with You's bottom controls, Index/Mood only in one menu. Options drawn in section "Menu · pick one": A bloom around Home, B labelled dock row, C one menu panel (Claude's pick).

## 2026-11-15 · Layout rule (applies to every screen, 1920×1080)
- 8 px grid. Margins: 72 left/right, 24 top/bottom. Gap between stacked items: 24.
- Left column (x 72, 520 wide): header y 24 → Today y 220 → quick panel / Close-day button y 480.
- Time corner: clock on the left + bottom margins (x 72, bottom point at 1056). Focus sits on the clock's upper-right edge; class chip on the bottom line, 16 px right of the clock edge.
- Dock: centred on x 960; Home centre at y 956. Hint text 8 px under the dock, centred.
- Panels open next to what opened them: from the clock → left margin, 16 above the clock; from the dock/Ctrl+K → centred, 16 above the dock; full rituals (close day, month start, welcome back) → centred, top 120.
- Pages (Month, Future, Someday, Routines, Settings, Today spread): small greeting at top margin, content 24 below.
- Right half is kept free (room for Chill with You).
- Wallpaper hidden on all screens for now (layers kept, switch back on later).
- Archived 15 Nov: Home idea boards + clock trials, answered notes on 01, unused "Quiet corner" part.

## 2026-11-15 · Flow direction: three depths + the Book
- Widgets on Home (glance) · Peek panels (overlay/half screen, Esc closes) · the Book (full screen for reading/writing in detail).
- Book navigation = compass + zoom: up/down around the clock = zoom out/in through Day ↔ Month ↔ Future (also scroll / Ctrl −/+); left = Someday, right = Routines. Page tag at the top of the page shows where you are. Ribbon tabs rejected.
- Index merges into search (one search + capture bar). Mood folds into the log (= mark) and the Day page mood row. Settings · Ctrl+K · Hide in the Book footer. Home / Esc goes back to Home.
- 2026-11-15 · Book navigation (final, user's mapping): compass ↑ Someday (whims/wishlist), ↓ Routines, ← → the other two time pages (Day: ← Month → Future; Month: ← Day → Future; Future: ← Day → Month). Ribbon tabs on the book top edge mark the current page (Day · Month · Future · Someday · Routines), click to jump. Zoom scale removed (ribbons show location); scroll / Ctrl −/+ may still step through time.
- 2026-11-15 · Figma bridge patched (tools/figma-bridge): screenshots return real images, 45 s stall limit with a clear "bring Figma to the front" message, files read/saved in the project folder (FIGMA_BRIDGE_WORKSPACE). Plugin unchanged. Undo = back to npx @gethopp/figma-mcp-bridge.
- 2026-11-15 · The Book pages built (section "Book · pages"): Day, Month, Future, Someday, Routines. Active ribbon tab = current page; tabs right-aligned to each page's top edge. Compass on list pages: Someday/Routines pages use ← Day → Month (current slot greyed). Colour-ring clock in the compass. Prototype: tabs, compass slots, Home·Esc back to Home all clickable; "open Today" links now go to Book · Day. Routines card hidden on the Routines page.
- 2026-11-15 · Compass on list pages (user): Someday page → ← Day ↑ Month → Future ↓ Routines; Routines page → ← Day ↑ Someday → Future ↓ Month.
- 2026-11-15 · Month, Future, Someday, Routines rebuilt in the Day page's design language: same open-book spread (fold, dotted paper, bookmark), tag = page name, Jost heading, small section labels, Day's rows (highlighted top rows, journal lines with signifiers, tag chips in their tag colours). All pages same width; tabs in the same place. Month uses date diamonds for its calendar; Routines uses small diamonds for the last 14 days.
- 2026-11-15 · Book widgets (shared part "Book widget", 5 variants in the Routines-card style). Loop: Routines > Day > Month > Future > Someday > (Routines). Bottom-right of each page shows the previous one: Routines page → Someday widget, Day → Routines, Month → Day (Today), Future → Month (November), Someday → Future (Coming months). Clicking a widget opens its page. Next: Peek versions.
- 2026-11-15 · Saved the whole flow + mechanics in `09-flow-and-mechanics.md` (wins over 07 where they differ). README, design-summary and 07 point to it.
- 2026-11-15 · Peek versions drawn: Calendar, Focus, Quick panel, Search, Search results, Capture (overlays) and Settings (half screen), all in the Book-widget card style, Esc → Home, "open in the Book" where it applies.
- 2026-11-15 · New flowchart "Dashboard flow v2 · Home → Peek → Book" (columns Home · Peek · Book · Rituals, wired prototype). Wide dock retired everywhere (collapsed dock; evening screens use the gold Close-day reminder). Home button → Book · Day (set by Claude, to confirm). Flow v1 and option boards moved to Archive.
- 2026-11-15 · Home button opens the Menu: 4 modules (Journal · Collection · Calendar · Tools), each with a sub-menu. Journal = Day/Month/Future/Someday/Routines; Collection = media tracker (later); Calendar = the app's brain (later; opens the mini calendar for now); Tools = Capture, Focus, Notes (later), Search, Settings.
- 2026-11-15 · Clock keeps the mini calendar Peek (user likes it). Class chip opens the timeline; ‹ › now flips through the Journal widgets (On your mind + Dailies removed from the quick panel).
- 2026-11-15 · Added "Interaction map · read me first" (right of flow v2): one row per interaction, screens repeated, arrows labelled with the click/key. Flow v2 stays the clickable prototype.
- 2026-11-15 · Flow v2 rearranged into four bands, top to bottom = deeper: 1 Home (01, 20 evening, 21 empty, 23 overlay) · 2 Peek (from the dock: Menu Journal/Tools, Search, Results, Settings; from widgets/keys: Calendar, Focus, Quick panel, Capture) · 3 The Book (5 pages) · 4 Rituals (close the day 14→17; opens by itself 19, 18). Each screen has an "opened by" label; arrows only for sequences.
- 2026-11-15 · Home menu = option C "staggered dock + inline shelf": Home unfolds the dock into a zigzag of diamonds (reminder · Journal · Collection · Close · Calendar · Tools · Search); a module opens its pages on a glass shelf above it in one straight line. Calendar opens its Peek directly (no shelf). Replaces the menu panel in flow v2 (Menu Journal / Menu Tools screens, prototype rewired). Options A (inline) and B (all staggered) + the old panel archived.
- 2026-11-15 · Rituals completed: all rituals gold (red only for warnings), done = filled diamond. Month start steps 2 (Future Log) and 3 (Welcome: routines + intention) drawn (18b, 18c). New end state 24 · Day closed (toast + dock variant Reminder = Day closed). Ritual prototype wired end to end; stale links to archived screens fixed.
- 2026-11-15 · Late rules: a day not closed by 01.00 is late; 1 blank day is enough to flag it; anything late is red, including its container; while something is late the Home button turns red too (A2). Welcome back (3+ days away) stays calm. Ritual colour moves from gold to purple (blue = day → purple = rituals → red = late); exact purple and the ritual container (Book spread vs left-column Peek) still to pick.
- 2026-11-15 · Rituals final: two containers. Quick = glass Peek in the left column (opens under Today); full = the Book's Day page in evening mode (Day tab turns purple, no extra tab), reached via "Open the full page". Purple #8A7BEF. Entry = Today drawer (no floating button). Late screens 26–30 added and wired; old popup cards and both try-out boards archived.
- 2026-11-15 · Flow v2 tidied: Rituals band = Close the day row (14→17→24), Full page row (25), Late row (26→27→28, 29→30), Opens-by-itself row (19; 18→18b→18c). Prototype start points cleaned to 7. Interaction map rows 12–18 rebuilt from the live screens. Link check: no dead ends, no links to archived screens.
- 2026-11-15 · Journal controls: open line at the end of the Log with 4 mark diamonds + Tab/#/Enter (1 A+B); click mark = done, hover = move/cancel/tag/edit (2C); event time as a blue chip in front of the text (3 A+B); mood = 5 words with face icons, red→purple→blue (4A+); tags by # or tag spot (5C), Tm = green. Done = filled + muted (no strike), cancelled = strike. Shared parts built; Day page, full page 25/28 and Close-day step 2 updated.
- 2026-11-15 · Tags: Me is the default tag for every new task/event/note unless another tag is typed (mood lines untagged). Hovering a tag shows its full name in a small tooltip.
- 2026-11-15 · Tag hover changed: no tooltip; the chip expands in place (same style) to "FX · FXMedia" etc.
- 2026-11-16 · Journal controls finished: E1 edit in place with Delete + Undo toast; E2 tag from the row; E3 C type the day or calendar diamond. Adding from Home = + diamond on the Today card's folded corner → Today drawer (State=Add) with the open line (same design as the Close-the-day drawer); new screen 01c. Quick panel Today page now shows the rest of the log (G2).
- 2026-11-16 · Journal pages get a Peek (P1, trying it out): one paper page over the left column with ribbon tabs, ‹ › page arrows, bookmark, tilted back sheet, spine shadow; Esc → Home; "Full spread ›" → Book. Menu → Journal and the quick-panel widgets now open the Peek. Five Peek screens in flow band 2 (new row).
- 2026-11-16 · Timeline added as the first Peek page (today's log on a time line); Peek tabs = Timeline · Day · Month · Future · Someday · Routines. Quick-panel pages open their Peek (Rest of today → Timeline). Clicking the Today card opens the quick panel on its Day page (new screen 01d). Widgets clarified: used in Book pages (widget loop) and as quick-panel pages.
- 2026-11-16 · Layout rules set (spacing, radius, type, container table). Controls: L1 level diamonds + labelled grow button, X2 "× Close Esc" pill on every container. Applied: quick panel (now 520×308), all journal Peek pages, Calendar/Focus/Search/Results/Capture/Settings, all ritual Peeks (now 320 high, glass radius 16). Header card 586→520.
- 2026-11-16 · Layout rules decided (spacing scale, radius 6/8/14/16/18, type scale, size/position/padding per container). Header of every container: level dots + labelled grow button (L1) and a "× Close Esc" pill (X2); back link when opened from another container; Esc goes one level down. Quick panel got a 40 px header strip (520 × 332); Book pages show ●●● next to Home · Esc.

- 2026-11-16: Naming: Quick view > Panel > Full page (replaces quick panel / Peek / full spread). Journal panels rebuilt as flat 680x770 containers (tabs + Close in one header row, no ribbon). Toast Undo is a button; clock sun/horizon kept inside the ring.

- 2026-11-16: Feature-complete journal pass (band 5, screens 31-55). Add lines on every page (page line + global bar; Month date diamond; Future month chip; Someday single mark; Routines rhythm chips). Hover actions on rows (Top 3, edit, delete+Undo, routine pause/archive). Past-day Day panel with prev/next. Empty states, search no-result and highlight, focus running/finished, month-start prompt + Later reminder, ritual times 21:00 and 01:00, event reminders (15 min default), states board. Scrolling system is next, after the user confirms feature complete.
- 2026-11-16: Wired band 5 (38 new links, 824 total, all resolve). Event-driven screens 50, 52, 55 stay unlinked on purpose.
- 2026-11-16: Full page (Book) versions of add lines, row actions and empty states added (screens 56-67) and wired. 1005 links, all resolve.
- 2026-11-16: Figma sections re-stacked (no overlaps), unused items moved to 'Archive · superseded or unused'. Full page input-system options drawn, waiting for the user's picks.
- 2026-11-16: Row hover = 15 Nov diamonds (+ ① Top 3 on Day, delete inside edit). Add line = end of list, pins when full. Full page capture bar goes to the open page (/t /f /s /r to override). Flow v3 arranged by journal page (Panel over Full page, same state same column).
- 2026-11-16: Focus decided 1A 2A 3A 4A: timer in the clock ring, panel opens ready with Top 3, purple done card that writes to today's log, Pomodoro + Timer + Stopwatch. Built and wired in the Tools band.
- 2026-11-16: Completed the missing list with Claude's picks (Focus extras, empty-state lines, edit in place per page, Full page gaps, capture panel = Today, first launch, offline/sync failed, tag manager, snooze, consistency pass, archived old map).
- 2026-11-16: Scrolling decided (Claude's pick): container fixed, list scrolls, line pinned, fade + hover scrollbar, widgets never scroll (+N more). Last analysis noted: grey contrast, componentize new parts.
- 2026-11-16: Add line shown on every Month/Future/Someday/Routines screen (end of list, pins when full). Removed floating Close-the-day diamond from Day Full page (spec already said: drawer + reminder only).
- 2026-11-16: Closing pass done; design system v1 + build handoff written. Open before coding: delete on disk, file layout, sync method, reminders when closed.
- 2026-11-16: Archive instead of delete; one file per day; Syncthing over Tailscale; reminders only while running.
- 2026-11-16: Architecture proposal written (12-architecture.md). Waiting on 9 decisions (day clock, logic language, line IDs, dated plans, line format, edit trail, overlay test, UI setup, backups). Note: experiment 02 (Tauri overlay) was never run; it is now tasks 2-3 of slice 1.
- 2026-11-16: Architecture decided (all 9 = A). Modules added: every Home menu item is a module (pages, commands, date source, search source), switchable in Settings, connected only through the date spine; vault = D:\Dashboard with one folder per module. Tech stack confirmed (Tauri 2, Svelte 5, TS, Vite, Vitest, npm, plain CSS). Roadmap written: 13-roadmap.md (Phase 0 prepare + overlay test ... Phase 5 = v1, Phase 6 live with it, then modules).
- 2026-11-16: Modules = option B (built in, shaped like plugins: setup(api), files limited to own folder, lint rule against cross-module imports). Review fixes applied to the architecture (duplicate IDs, move-back, per-device history, after-midnight sort, persisted file scope, ignore list). Seven review questions open (see chat).
- 2026-11-16: Review answers: day files are core (Days/ at vault root); Full page stays in v1 as last phase; blank days purple not red; capture key Ctrl+Alt+.; journal in Obsidian from now; early usable point; Claude builds everything; Calendar module (Month, Week, Agenda) is part of v1. Phase 0 code delivered to app/ (overlay test). Waiting for the overlay test on Windows.
- 2026-11-16: Experiment 02 PASSED on Chiesa's PC: Tauri overlay (transparent, always on top, click-through with the mouse loop) works over Chill with You. Tauri confirmed. Fix: diamond-shaped hit areas (only the diamond counts, not its box). Phase 0 done; Phase 1 next.
- 2026-11-16: Phase 1 delivered to app/ (file format, day clock, commands+undo+history, Home with real Top 3 and add line, module menu/shelf/panel shell, tray, single instance). 26 tests pass; Rust side not compiled in the build environment. Waiting for Chiesa's hand test (app/docs/BUILD-LOG.md).
- 16 Nov 2026 · Phase 2 build: undo is a file snapshot and refuses if the file changed since; moving a task back reopens the › original (no third copy); a ◷ focus line stays on the day it happened; "next week" = the Monday after; Future items carry no from: link; Close the day writes nothing until its last button (one Undo); quiet-day check stops at the last used day (none for a new vault); the Full page button stays greyed until Phase 5.
- 16 Nov 2026 · Phase 3 kick-off: Chiesa skips the "use it a week" pause to reach v1 sooner; routines count a rolling 7-day week; Phase 3 ships in two drops (3a journal pages, 3b spine views + Calendar); Calendar Week/Agenda designed while building, judged in the app. Journal files live inside Journal/ (Months/, Future.md, Someday.md, Routines.md, Archive/); 12-architecture §3.3 corrected.
- 16 Nov 2026 · Phase 3a build: every page is a "place" so all line commands work everywhere; moving inside one file only changes section; planning for the current month goes to the Month page, later months to Future; Coming up = events from today + open tasks from tomorrow; "every day" routines stay on track after one miss, "whenever" isn't counted; Month start shows by day only, when last month had a plan or Future holds items; archived Future lines keep their month (from:[[Future#2026-12]]).
- 16 Nov 2026 · Figma organised into pages (0 Read me · 1 Screens · v1 flow · 2 Design System + Layout rules · 3 Components · 4 Work in progress · 5 References · 9 Archive). Local snapshot in design/ (112 screens + system sheets + INDEX.md with measured specs and the app-vs-Figma drift list). Calendar module now designed in Figma first (page 4: Month A, Week A columns, Agenda A, Week B hours) before building 3b. The app will be brought back in line with Figma (panel header, rows, rituals, Month/Future/Someday/Routines panels).
- 17 Nov 2026 · Calendar module decided in Figma: Month A, Week = list columns by default with "Show hours" opening the hours grid (B), Agenda A. Journal Month panel = Figma calendar + Coming up, with the month's Top 3 / Also this month below. Journal Future panel = Figma's quarter. Frames moved to Figma page 1, section "Calendar module · v1"; PNGs 113–116 in design/screens.
- 17 Nov 2026 · Phase 3b: app realigned to Figma (panel ribbon/level/tabs with Timeline, 19 px rows, tinted tags, open line with tag chip + calendar diamond, Month/Future/Someday/Routines layouts, rituals as glass panel under Today, slim drawer, moon dock reminder). Quick view now opens on click (Today card → Day, class chip → Timeline), as in Figma. Calendar module built (Month, Week list + Show hours, Agenda); it shows events, tasks planned for later days and today's ritual; today's open tasks stay on the Day page. Timeline gets "Lights out" from settings clock.lightsOut (default 23:30).
- 17 Nov 2026 · Full page (the Book) moved forward from Phase 5 so it can be corrected early. Built from Figma: spread with ribbon tabs, capture bar (writes to the open page, /t /f /s /r), compass with arrow keys (← Day · → Future · ↑ Someday · ↓ Routines, Month takes the current page's slot), one widget per page, Close the day as a spread (draft carries over from the panel). Esc / "Home · Esc" goes to Home. "## On my mind" in the day file is free text written from the Day spread.

- 2026-11-17 · No two files may differ only by letter case (Windows treats them as one): closeDay.svelte.ts → closeDayDraft.svelte.ts.

- 2026-11-17 · Paper journal style (trial): no times in the journal, events can be ticked as attended "(x)", notes/feelings under a line, Month page = one line per date + routine columns. Revert: tools/snapshots/2026-11-17-before-paper-journal.tgz.
- 2026-11-17 · Paper journal style reverted (use the current journal thoroughly first). Kept in tools/paper-journal.tgz.
- 2026-11-17 · Phase 4 built: Capture (Ctrl+Alt+. small box on the monitor in use), Search (all journal pages, archive optional), Focus (25/5, 15 after 4; chime + card). Tools module in the menu.
- 2026-11-17 · Phase 5a built: Settings + tag manager, reminders (Windows notification + card, 15 min default, snooze 5), overlay never takes the keyboard, daily backup zip to D:\Dashboard backups (14 kept), Not saved chip + retry, error log. Sync postponed until after v1.
- 2026-11-17 · Phase 5b built: Start with Windows, first launch welcome, Welcome back title, accessibility pass (12 px text, 28 px targets, names, focus rings), app icon, NSIS installer v1.0.0. Sync + dark mode after v1. Next: revisions, then Phase 6.
