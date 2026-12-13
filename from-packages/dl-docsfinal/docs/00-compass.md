# 00 · Compass: read this before adding or changing anything

_The fixed rules of the project, as of 19 Nov 2026. Every request, feature, design or fix is checked against this page first. When a rule here changes, change it here, add one line to `06-history.md`, and tell Chiesa. Other docs explain; this one decides. Background and research: `reviews/R0-review-after-first-use.md`._

## 1. How every request is handled (the intake steps)
1. **Restate it as a rule,** not as a change to one screen. "Close the peek on a click outside" becomes "light surfaces close on a press outside".
2. **Map it to this page:** which surface kinds (§3), levels (§4), entry points (§5), components (§6) and modules (§7) does it touch? List every screen it affects.
3. **Check the product principles (§2), the limits (§9) and the decision audit (`reviews/R1-decision-audit.md`).** If it breaks one, or the research points another way, say so and suggest the better version.
   - **Think like a tired human with little time:** fewer clicks, targets near the pointer or on a screen edge, nothing to remember, and calm until something needs you.
   - **Research first** when the request touches how people behave. Don't just build what sounds nice.
   - **A past decision (Chiesa's or ours) may be changed when research shows a better way** (Chiesa, 20 Nov). Say so plainly: what was decided, what the research says, the better version.
4. **Ask before building** when the list of affected screens is surprising, when the request contradicts a rule here, or when there are two reasonable readings. Give options with a clear pick, as always.
5. **Design changes go to Figma first** (real screens, options, a pick). Simple behaviour changes don't need a drawing.
6. **Build it for every place the rule applies,** add or extend a test, and run all the checks (§8).
   - **Look at it before delivering (Chiesa, 20 Nov):** screenshot every screen the change touches (Home, sheets, panels, full pages, overlay over a game, the evening, Windows scaling) and check each one by eye for overlaps, cut-off text, wrapping and clutter. Automated checks miss these. `npm run visual` takes them all.
7. **Update the docs:** this page if a rule changed, `02` for behaviour, `06` for history. Then tell Chiesa **where we are in the plan (§10).**

## 2. Product principles (from `01-product.md`; they win over everything below)
1. **The lazy-day test:** it must make the app worth opening on a lazy day, or make that day easier.
2. **Capture first:** getting something in takes seconds, from anywhere.
3. **Nothing silently disappears:** archive, never delete; everything has Undo.
4. **The data is yours:** plain Markdown that Obsidian opens.
5. **Calm by default, fun on purpose:** motion answers an action; colour only when something needs you.
6. **No punishing streaks.**
7. **Evening is the ritual.**
8. **Left-heavy:** daily things sit on the left of the right monitor.
9. **Design before building.**
10. **Small working steps.**

## 3. Surfaces: what can be open, and how it closes
Every thing that opens on screen is one of four kinds. **The kind alone decides how it behaves**; no screen has its own closing rules. Code: `src/core/rules/surfaces.ts` (tested in `tests/surfaces.test.ts`); state: `src/state/ui.svelte.ts` (`closeSurface`, `dismissPress`, `back`).

| Kind | Today | Closes on | Never closes on |
|---|---|---|---|
| **Light** | peeks and panels (compact and expanded sheets, Settings too), centre tools (Search, Capture, Shortcuts), the add line, the menu and shelf, the right-click menu | a press outside it (the press still does its job), Esc when it's on top, ✕, a click through to the app behind (overlay) | a press inside it, or on the card that opened it; **while you're writing in it** (a text field with text, or `data-draft`; Search and filters are `data-throwaway`) |
| **Pinned** | none today; reserved for a movable sheet you keep open while working (a later Figma decision) | ✕, or Esc when it's on top | a press outside |
| **Modal** | rituals, Welcome | finishing, Cancel, Esc | anything else; nothing else closes while one is open |
| **Page** | the full page | Esc or ‹, which brings back what was open before | — |

**The two sides are peers:**
- A press in one side's sheet keeps the other side open, so the linked day keeps working.
- A press on a card closes the light things on that card's side only.
- A press on empty space or on the app behind closes every light thing.

**Ambient mode** (overlay only, `state/fade.svelte.ts`):
- A click on the app behind closes the light surfaces, and the dashboard steps back. Cards and sheets fade out; the clock and the pill stay, smaller, in their corner (`data-ambient`), and are the only things you can click.
- It comes back when you rest the mouse on the clock or the pill for about a third of a second, click them (that first click only brings it back), or after the time set in Settings (default 30 s, or "until I come back").

**Marking the DOM:**
- A surface's root has `data-surface="<id>"`.
- A Home card has `data-module`, and a Home column has `data-side`.
- Things that handle their own clicks (the toast, the reminder card, the right-click menu) have `data-neutral`.

**Esc** always closes the top surface, in the order `openSurfaces` gives.

**A new surface:** pick its kind, add it to `openSurfaces` and `closeSurface`, mark its root, and add a test. Nothing else.

## 4. Levels, views and module style (decision D1, 19 Nov)
**Three levels for every module:**
| Level | What | Kind |
|---|---|---|
| **Card** | a glance on Home | — |
| **Sheet** | the module's pages beside its card: **compact** (today's peek) or **expanded** (today's panel); one surface with two heights | compact = light, expanded = pinned |
| **Page** | the full screen | page |

- **Sheets float (R4b):** a small sheet drops from its own card and floats over what is below it, as tall as its page or the room there is; no card moves or steps aside. The Focus card has its fixed spot by the clock and its sheet rises from it; a left sheet stops above that spot. The expanded sheet covers its column from the top.
- **One way each (E1):** the card (or its Open ›) opens the sheet, Expand ⤢ grows it, Full page › goes to the page. A title tag is a label (`ui/TitleTag.svelte`), never a button. Tabs are always `ui/Tabs.svelte`.
- **Same page at every level, different ways of showing it:**
  - A page may offer **views** (for example the Calendar's Month as a grid or as a list), switched in place.
  - A level never invents pages that the others don't have.
  - New information goes into a view, not a new level.
- **Module skins (how modules look different but feel like one app).** This is the three-layer token idea from themeable design systems (Brad Frost): a shared core, and themes that change only the visual layer. Persona 3 Reload and Persona 5 are the game version: the same studio grammar, a different world each, and Reload's menu "is" its world (water, bubbles).
  - **Shared by every module, never changed by a skin:** layout and positions, component shapes and states, sizes, type scale, spacing, words, behaviour, motion *timing*.
  - **A skin sets only five things:**
    1. accent colour;
    2. material (paper, glass, board…);
    3. one motif (a small repeated ornament);
    4. one hero element (the thing only this module has);
    5. a motion *character* (the feel of its easing, never the timing).
  - **Decided 20 Nov: A · Light touch.** A skin uses **accent colour and one motif** (plus the hero element the module already has). Every module keeps the shared white/cream card material, so Home and every level stay calm. Full materials (paper, board, night glass) are not used for now. The table below lists accents and motifs; the material column is for a later revisit only.

    | Module | Material | Accent | Motif | Hero element | Motion character |
    |---|---|---|---|---|---|
    | Journal | warm paper, dotted grid | ink navy and sky | ribbon bookmark, handwriting | the open book | page-turn: a soft slide with a slight settle |
    | Calendar | crisp white check-in board | sky and day colours | date diamonds, a stamp or check | the month board | snap: quick, lands exactly |
    | Focus | night glass | violet | the ring, a breathing pulse | the timer ring | breathe: slow in and out while running, instant on press |
    | Core and tools | neutral glass | sky | — | the clock | neutral |
  - **Rule of thumb:** someone glancing at a screen should know *which module* from the material and accent alone, and *how to use it* from the shared parts alone.
- **Shared behaviour, own style:**
  - Every module uses the same surfaces, components and words.
  - Each module may have its own **skin**: material, accent colour, ornaments and a hero element (the Journal as a book; the Calendar with check-in flair).
  - A skin changes how things look, never how they behave or where they sit.

## 5. Commands and the ways in (decision D2, 19 Nov)
- **One list of commands (built in R5, 21 Nov).** Every action someone might want (Capture, Search, Focus, Overlay, Settings, Report, Hide, Undo, Help, Close the day, every module page) is registered once in `features/shell/commands.svelte.ts` (type: `core/commandList.ts`), with its name, icon, key, menu place and search words. The quick menu, the palette and the Help sheet are generated from it (what VS Code does); `tests/command-list.test.ts` checks clashes and that no door has a hand-written list.
- **Three doors to the same list, each kept for its strength:**
  - **Right-click (the quick menu):** short and about what's under the mouse. "Report this…" first, then the common commands, each with its key.
  - **Ctrl+K (the palette):** commands and pages first, then lines, then the typed text (log it or keep it). Enter runs or opens the small sheet; Shift+Enter the full page.
  - **? (Help):** the keys, generated from the same list so they can't go out of date, plus how lines work, reports and the version.
- **Global keys** (Ctrl+Alt+. Capture, Ctrl+Alt+/ Report) work from any app.
- A new command appears in all three doors automatically. A new key must not clash with an existing one; the list is the place to check.

## 6. Design system
- **Tokens only:** colours, fonts, sizes, radii and spacing come from `ui/tokens.css`. No raw hex or px values in modules or features (a check is coming in R2).
- **Button style, decided 20 Nov: C · Keycap.** A 3 px "key" edge under buttons, pressed = the key goes down (edge disappears), quiet buttons on a soft accent fill (no more plain-text links), press 80 ms / release 160 ms, no bounce. Title tags keep the navy tag with the offset shadow (from B).
- **Components with states (from R2):** Button (primary, secondary, quiet), IconButton, Link, Toggle, Select, Tag, list row, and the Surface frame. Each has normal, hover, pressed, focus, disabled and (where relevant) selected states, drawn in Figma and built once in `ui/`. **Anything clickable is one of these and looks clickable.**
- **Words (`03` §8):**
  - Labels say what a thing is; buttons say what they do; the same action keeps the same name everywhere.
  - **No permanent instruction text.** Help lives in the Shortcuts/Help sheet.
  - Allowed: an empty state saying what to do first, and an error saying what happened and how to fix it.
- **Home:**
  - Clock corner and dock are for their own things only.
  - Zones and sizes come from `core/rules/layout.ts`.
  - Persistent things stay in fixed places with consistent icons.
  - How much Home shows is decided in Figma (D3); the guide from research is one primary card and about six things to click at once.
- **Motion and responsiveness** (from the Persona research and response-time research):
  - **Every press answers on the next frame** (the pressed state), well under 0.1 s, the limit for feeling instant.
  - **Transitions are 150–250 ms,** easing out (fast start, soft landing).
  - **Input never waits for an animation:** you can click or type the next thing while something is still moving; animations can be interrupted and reversed.
  - **Style never beats readability:** Persona 5's menus were "impossible to read at first" until they were tuned.
  - **Motion only answers an action** (calm at rest), and everything turns off with Reduce motion.

## 6b. Figma rules (how designs are organised and shown to Chiesa)
_From Chiesa's own requests (real screens, concrete examples, a clear pick, never a rearranged version that leaves you guessing what changed, keep the file organised) and from established practice (file structure, recommendation-first presentation, at most three options)._

**File structure**
- **Pages in a fixed, numbered order:**
  - **Cover:** what's decided and what's open, with links.
  - **Foundations:** tokens and module skins.
  - **Components:** every part, with all its states.
  - **Screens · decided:** by module, then by flow.
  - **Decide:** open decision boards.
  - **Flows.**
  - **Archive:** rejected work, kept with the date and the reason.
  - The existing pages 0–9 map onto this; nothing is deleted when they're reorganised.
- **Names:** `R2 · Buttons · B Soft pill`. Screens keep their running numbers (135, 136…).
- **Status:** every frame gets a status chip: Exploring · Picked · Built · Rejected. "Built" means the app matches it.
- **After a decision:** the winner is copied to "Screens · decided"; the other options move to the Archive with the reason. Never deleted.

**A decision board** (one per question, read left to right):
1. **The question and what matters:** one line of question, and 2–4 things the answer is judged on (for example "readable at a glance · feels clickable · calm at rest").
2. **Today:** the current screen, labelled "Today", always first. You compare against what you know.
3. **Options A, B, C, at most three:**
   - Each is a real screen at the same size, with the same day's data at the same moment, so the only difference is the idea.
   - Each has a short name for its direction ("Strip", "Compact", "Quick start").
   - Each change from Today is marked with a numbered callout, so you never have to spot the difference yourself.
4. **My pick:** which one, why (against the criteria), and what you give up by picking it.
5. **Your decision:** an empty box, filled with the answer and the date.

**Flows and states**
- **A flow** is frames left to right, with arrows labelled by what you do ("click the card", "Esc", "click outside"), starting from the frame before the action.
- **A component** shows its states in one row, in the same order every time: normal · hover · pressed · focus · disabled · selected.

**Before showing anything:**
- check it against this compass (behaviour, words, limits);
- look at a screenshot of the board as a whole;
- in the chat, say where it is (page and board name) and what to decide.

## 7. Architecture
- **The core owns frames, surfaces, verbs, files, settings storage, the command list, layout and the clock and dock.** Modules fill them.
- **Modules:**
  - **What they can do:**
    - register only through the slots in `05` §4;
    - talk to other modules only through offers (`ctx.ask`), handling "off";
    - change data only through commands (logged, with Undo).
  - **Changing the screen:** **only the verbs** (`peek`, `open`, `openFull`, `ritual`, `close`, `addLine`, `alert`, `level.go`, `linked.pick`). `ctx.view` is read-only, and the compiler enforces it.
  - **Imports:** only `core/`, `ui/`, `kit/` and their own folder (`tests/modules.test.ts`).
- **Data:**
  - One Markdown file per day; Month, Future, Someday, Routines and Archive in `Journal/`.
  - Line IDs (`^abc123`); unknown lines are never touched; round-trip tests.
  - Per-PC choices go in device prefs, never in the journal folder.

## 8. Checks (all green before anything is delivered)
| Check | How |
|---|---|
| **Types,** including that modules don't write the view | `npx svelte-check --tsconfig ./tsconfig.app.json --threshold warning` |
| **Unit tests** (file format, commands, surfaces, modules) | `npx vitest run` |
| **Home layout:** ~50 combinations, no overlaps | `npm run audit:layout` (dev server on :5199) |
| **Rust** | `cargo check` in `src-tauri` |
| **Visual pass** (every change): screenshots of every touched screen, looked at one by one | `npm run visual` (`tools/visual-pass.cjs`): 24 screens plus a contact sheet in `app/visual-pass/index.html`; `--only a,b` for some, `--theme dark` for the dark look |
| **Delivery:** checksum of `src` and `tests` matches on the PC | — |
| **Coming in R2:** style check (no raw values) and words check | — |

## 9. Limits (never, unless Chiesa changes this page)
- **No new level, side or surface kind.** Use a view, a sheet page or an existing kind.
- **No permanent hint or tip text** on screens.
- **No module writing screen state, files outside its folder, or another module's code.**
- **No feature built for one screen** when the rule it implies covers others (§1).
- **Nothing visual built** without a Figma decision, except small behaviour fixes.
- **No delete of user data;** archive with Undo.
- **No git push from Claude's side** (blocked); Chiesa pushes.

## 10. Where we are: the restructure plan
| Step | What | Status |
|---|---|---|
| R0 | Decisions D1 (levels and views), D2 (one command list, three doors), D3 (Home in Figma), D4 (R1 first) | **done 19 Nov** |
| R1 | Surface model: four kinds, light dismiss everywhere, Esc from one order, verbs only (A1), tests | **done 19 Nov** |
| R1.1 | Research audit of every decision (`reviews/R1-decision-audit.md`); all sheets light with protection while writing; ambient mode instead of hiding | **done 20 Nov** (try it on Windows) |
| R1.2 | Behaviour corrections from the audit: Ctrl+Z named undo (E5), Search saves only what you pick (E4), reminders at natural breaks (E7), one pill rank table (E14) | **done 20 Nov** (try it on Windows) |
| R2 | Role tokens; Keycap controls (`ui/controls.css`); Focus skin; new words (Open › · Expand ⤢ · Full page › · ‹ Smaller); every Close, level control, Open › and Settings control on Keycap; words and colour checks | **done 20 Nov** (try it on Windows). Tabs, rows and title tags move in R4 |
| R3 | Home, dock, menu and sheet redesign in Figma | **decided 20 Nov** (Figma page 4): Home **B** (no date card; the Today head shows the date style **4 · Big and clean** and the intention as its first line) + the **system strip** (Hide · Overlay · Settings, bottom-right); dock **B** (your staggered design + Keycap, bolder icons, modules only, the Home ring at rest that pulls in on open); sheets **A** (float over their column, nothing moves) |
| R4a | Home, dock, system strip: Today card carries the date and greeting (big thin number), intention in handwriting; staggered Keycap dock with line and Home ring; strip Hide · Overlay · Settings bottom-right; Search on the dock, Settings in the strip | **done 20 Nov** (try it on Windows) |
| R4b | Sheets float over their column; one way to change level (E1); the Focus card's fixed spot (E6); tabs and title tags onto shared parts | **done 20 Nov** (try it on Windows). List rows: to the review below |
| R4c | Before dark mode: Figma tidied, review (`reviews/R4c-review.md`), full app audit (`reviews/R4c-app-audit.md`, rules §11), built in one swoop | **done 20 Nov** (try it on Windows). Left for later: the shared Row part and Top 3 by keyboard (next), one capture input (R5), hint lines (R6) |
| R4d | The shared list row (`ui/ListRow`), Top 3 by keyboard; the interaction-flow review (`reviews/R4d-flow-review.md`) | **done 20 Nov** (try it on Windows). S1 and S2 built |
| R4e | Before dark mode: checkpoint `checkpoint-2026-11-20` (+ snapshot v3), `npm run visual` (screenshot pass in the repo), docs 02 and 03 brought up to R4, the Windows release check (`08-release-check.md`) | **done 20 Nov**; Chiesa runs the release check |
| DM | Dark mode: 1 · raw colours onto role tokens (baseline to zero) · 2 · Figma dark board, pick · 3 · dark theme + "Evening" auto | **done 20 Nov**: Chiesa picked **C** (navy glass, warm paper; A was the runner-up) and **Day and night** as the default (light 06.00, dark 18.00). Try it on Windows |
| R5 | One command list (`core/commandList.ts`, `features/shell/commands.svelte.ts`); the quick menu, Ctrl+K (palette: commands and pages, then lines, then typed text) and Help read it; one capture input (the add line's marks and time chip); type to capture on Home | **done 21 Nov** (try it on Windows) |
| R6 | Words pass: every instruction line removed (a test keeps them out); the **?** sheet is **Help** (keys from the list, how lines work, reports, version); Settings holds only settings | **done 21 Nov** (try it on Windows) |
| **1.1.0** | Release: version 1.1.0, `app/CHANGELOG.md`, tags `v1.1.0` and `checkpoint-2026-11-21`, snapshot `tools/snapshots/2026-11-21-release-1.1.0.tgz` | **tagged 21 Nov**; Chiesa builds the installer on Windows and runs `08-release-check.md` |
| — | Parked: Focus engine into its module (A2/A3), one "open a day" offer (A4), new slate, moving the data folder | later |

## 11. Professional app rules (from the app audit, `reviews/R4c-app-audit.md`, 20 Nov)
_The dashboard is a Windows app, not a web page. These hold for every window and every change._

**The shell**
1. **Permissions:** every window function the UI calls is granted in that window's capability, and only what it needs. `tests/capabilities.test.ts` fails when a call has no permission.
2. **No browser behaviour in the installed app:** no reload, print, find bar, zoom, browser menu or autofill (`tauri-plugin-prevent-default`; DevTools only in debug).
3. **Security on:** a strict CSP (self only; fonts are bundled), `freezePrototype`, no remote scripts.
4. **Closing never loses the app:** ✕ or Alt+F4 hides it (window mode: minimise); Quit is only in the tray and Settings.
5. **The tray follows Windows:**
   - a left click toggles Hidden;
   - the menu is **Show dashboard** (bold) · ✓ Overlay mode · ✓ Hidden · Capture · Settings… · Quit;
   - check marks show state.
6. **It fits any monitor:** the 1920 × 1080 stage is scaled to the monitor (scaling and resolution), and it re-fits when monitors or scaling change.
7. **Errors:**
   - plain words: what happened and what to do;
   - technical details folded away;
   - a log file in the installed app.

**Visibility**
8. **Three states:**
   - **Shown.**
   - **Stepped back:** after a click on the app behind; dimmed and a little smaller; back after a few seconds or when you rest on the clock.
   - **Hidden:** a toggle on the Hide key, the tray and Ctrl+Alt+H; only a small Show key stays.
   - Nothing else hides the dashboard.

**Look and words**
9. **Icons:**
   - one family, Phosphor: Regular in content, Bold on keys, Fill for selected;
   - no text characters as icons (the › ‹ in words are text);
   - a test checks it.
10. **Readable:**
    - text contrast at least 4.5:1 (3:1 for large or bold text) on light surfaces;
    - **exception, decided by Chiesa 20 Nov:** white text on the bright sky stays (the Blue Archive look), even though it is below 4.5:1;
    - nothing smaller than 12 px; sizes only from the type ramp.
11. **One word, one action:** Hide is only the visibility toggle. A word that names an action names the same action everywhere.
12. **Tooltips** are the shared Tooltip part: the name plus the key, on hover and on keyboard focus. No browser `title` tooltips on controls.

**Keyboard**
13. **Every action can be reached with the keyboard:**
    - a dialog takes focus;
    - a group (a week, a tab row, a toolbar) is one Tab stop with arrow keys inside.
