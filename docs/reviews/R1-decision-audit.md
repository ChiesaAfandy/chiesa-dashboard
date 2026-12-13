# 09 · Decision audit: every standing decision against the research (20 Nov 2026)

_Each decision Chiesa made since 9 Nov, checked against established research and practice. The verdict says whether to keep it, adjust how it's built, or rethink it, and where in the plan (`00-compass.md` §10) the change lands. New requests are checked against this page as part of the intake steps._

**How to read it:**
- **Keep:** the research supports it.
- **Adjust:** the idea is right; build it differently.
- **Rethink:** the research points another way.

## A · Data and platform
| # | Decision | Verdict | What the research says | Build it better by | When |
|---|---|---|---|---|---|
| A1 | Plain Markdown, one file per day, Obsidian opens it; archive, never delete | **Keep** | Local-first software (Ink & Switch): your data on your device, works offline, outlives the app, you stay in control | Daily zip backups are the safety net until sync arrives. Sync (Syncthing) must keep conflicts visible, never silently pick a side | sync after v1 |
| A2 | Desktop app, always open on the right monitor, overlay over Chill with You | **Keep** | Calm technology: technology should sit at the edge of attention and move to the centre only when needed. Windows' own picture-in-picture mode does the same for always-on-top windows | **Ambient mode** (built 20 Nov): when you use the app behind, everything steps back except the clock and what's next, smaller; resting the mouse on them brings it all back | done |
| A3 | Modules shaped like plugins, talking only through the core | **Keep** | VS Code: declared contributions, the core draws the UI, a stable API, isolation | Per-module manifest and one command list | R5 |
| A4 | Tauri, Svelte, TypeScript | **Keep** | Small, fast, native file access; nothing in the findings argues against it | — | — |

## B · Screen and interaction
| # | Decision | Verdict | What the research says | Build it better by | When |
|---|---|---|---|---|---|
| B1 | Four levels: card, peek, panel, full page | **Rethink → 3** | Nielsen Norman Group: more than 2 disclosure levels usually loses people | Card → sheet (compact or expanded) → page, with **views** inside a level (D1) | R3–R4 |
| B2 | Panels that only close with ✕ or Esc | **Rethink** (Chiesa, 20 Nov) | Material Design: a sheet that covers the content (a "modal" side sheet) closes with a tap outside it; only sheets that sit *beside* the content stay. Ours cover half the screen and can't move | **All sheets are light now** (20 Nov): a blank click closes them, except while you're writing in one, so nothing typed is lost. "Pinned" stays reserved for a future movable sheet | done |
| B3 | Click-outside on peeks only | **Rethink** | The web's Popover standard (light dismiss): one rule for all temporary surfaces | The surface model (R1) | done |
| B4 | Two sides, each with its own sheet; the linked day | **Keep** | "Brushing and linking" is a standard coordinated-views technique: picking in one view shows the same item in the other | The two sides are peers in the surface model, so a press in one keeps the other | done |
| B5 | Diamond-shaped buttons with diamond-only hit areas | **Adjust** | Fitts's law: bigger targets are faster and cause fewer misses. A diamond's hit area is half of its box | Keep the diamond look. Make the diamonds that matter (Home, Focus) bigger, put the label inside the target, and give small ones a round hit area that is larger than the drawing | R2 |
| B6 | The dock at the bottom centre; the clock in the bottom-left corner | **Keep, use more** | Fitts's law: screen edges stop the pointer, so targets along an edge are easier to hit. Context menus beat far-away buttons | The bottom edge belongs to the dock: let its hit area reach the very bottom pixel. Right-click puts actions at the pointer (done) | R3 |
| B7 | Many entry points: Search, Capture, the menu, the right-click menu, shortcuts | **Adjust** | Command-palette practice (VS Code, Superhuman): one list of commands, shown at every entry point with its key | One list, three ways in (D2) | R5 |
| B8 | Hint text on screens | **Rethink** | Nielsen Norman Group: info text shouldn't make up for unclear labels, and most people never read it | No permanent hints; one Help sheet | R6 |
| B9 | Home "like a game lobby" | **Keep, with limits** | Game-hub research: about 6 calls to action at most, 3–5 categories, fixed places, no stacked pop-ups | Decide the budget in Figma (D3) | R3 |

## C · The journal and its rituals
| # | Decision | Verdict | What the research says | Build it better by | When |
|---|---|---|---|---|---|
| C1 | Evening "Close the day" as the main ritual (done → mood → open items → tomorrow's Top 3) | **Keep** | Masicampo & Baumeister (2011): making a concrete plan for unfinished goals stops them nagging you, the Zeigarnik effect. "Shutdown rituals" are built on this | Add a **quick close** for lazy days: one tap, "nothing to add", tomorrow's Top 3 carried over. The full close stays as is | journal pass after R4 |
| C2 | Top 3 a day | **Keep** | Small daily priority lists (the Ivy Lee method, "most important tasks") are a widely used practice | — | — |
| C3 | No punishing streaks; quiet days; Welcome back | **Keep** | Habit research: tracking helps, but streaks create dependency and the "what the hell" drop after a break; "never miss twice" is the gentler rule | Routines show "back on track" after one miss, never a broken counter | as is |
| C4 | Capture from anywhere (Ctrl+Alt+.) | **Keep** | Getting-things-done practice: capture must be faster than forgetting | **Type to capture:** on Home with nothing focused, just start typing and Capture opens with your text (zero clicks) | R5 |
| C5 | Little reminders roll in every 10 minutes (drink water…) | **Adjust** | Interruption research (Czerwinski, Microsoft Research): interruptions hurt most in the middle of a task, especially early in it; they cost least at natural breaks | Show them at **natural breaks** only: Focus breaks, right after you finish or close something, after idle time. Never while Focus runs. Fewer by default | **done 20 Nov (R1.2)** |
| C6 | The pill: "what's next" | **Keep** | Calm technology: show the one thing that matters at the edge of attention | It's the one thing that stays in ambient mode (done) | done |
| C7 | No XP or game layer in v1 | **Keep** | Rewards from outside fade; design the game layer from real use | Parked | later |

## D · How we work
| # | Decision | Verdict | Research / reason | Better by | When |
|---|---|---|---|---|---|
| D1 | Figma first, then build | **Keep** | Design before building avoids rework | Every design round ends with a pick, and the build matches it | always |
| D2 | Requests built screen by screen | **Rethink** | Root cause of the drift (`reviews/R0-review-after-first-use.md`) | The intake steps in `00-compass.md` §1, including checking this page | done |
| D3 | Feedback through Report (Ctrl+Alt+/) and batches | **Keep** | Friction logs from real use beat guesses | Triage file per batch; tick reports when fixed | as is |
| D4 | No pushing from Claude's side | **Fact** | The session blocks pushes to `main` | Claude commits on the PC; Chiesa runs `git push` | always |

## E · Mechanics (the small rules of how things behave), checked 20 Nov
| # | Mechanic today | Verdict | Why (research / principle) | Correction | When |
|---|---|---|---|---|---|
| E1 | Five ways to move between levels: click the card, "Peek ›", the title tag (opens the panel), "Open panel ›", the level control ◆◇◇ and "Full page ›" | **Rethink** | "One way to do each thing" (`05` §0). Several controls that do nearly the same thing make people hesitate (choice overload; game hubs keep one action per thing) | With 3 levels: **click the card** opens its sheet; **one "expand" control** grows it; **"Full page ›"** goes to the page. The title tag stops being a second button | R3–R4 |
| E2 | Close the day turns **red** ("late") after 01:00, and the Home diamond turns red | **Keep** (Chiesa, 20 Nov) | Calm doesn't mean silent: colour is for when something needs you (principle 5). A missed thing you can still do right away is exactly that | Rule for red everywhere: **only for something missed that you can act on now, with one click to do it, and it clears the moment you act.** Never for decoration or for things you can't fix now | — |
| E3 | A task moved 3 times turns **red** ("moved 3×") | **Adjust** | In the bullet journal, migration is a question ("is this still worth doing?"), not a failure | At the 3rd move, ask once: keep · Someday · drop. No red | journal pass after R4 |
| E4 | Search: Enter with no results quietly saves the text to Someday | **Rethink** | A hidden side effect: the same key does something different depending on state (a "mode error", NN/g). Nothing should be saved without you seeing a button | An explicit "Keep as idea in Someday" row you choose; Enter alone does nothing | **done 20 Nov (R1.2)** |
| E5 | Undo only from the toast, for 10 seconds | **Adjust** | Undo is better than confirmation dialogs (NN/g), but 10 s is short when you're busy | Keep the toast, and add **Ctrl+Z** for the last 20 changes from anywhere on the dashboard | **done 20 Nov (R1.2)** |
| E6 | Opening the Focus card or a peek moves other cards (the column "gives way", the cards step aside) | **Adjust** | Persistent things stay in fixed places (game hubs). Moving layout makes you search again (layout shift) | Sheets float over cards instead of pushing them; the Focus card gets its own fixed spot in the Home design | R3 (Figma) |
| E7 | Little reminders take over the pill every 10 min, and once every 30 min over everything | **Adjust** | Same as C5: the pill is the ambient "what's next", so it should stay that; interruptions cost least at breaks | Reminders only at natural breaks, and never over ranks ≤ 35 (events and Close the day) | **done 20 Nov (R1.2)** |
| E8 | Peeks reopen on the page you saw last | **Keep** | Recognition over recall; the tab is visible, so it doesn't surprise | — | — |
| E9 | Grow and shrink between levels (the morph) | **Keep** | Motion that answers an action shows where things went; off with Reduce motion | — | — |
| E10 | The Esc key shows on the one Close button Esc will press | **Keep** | It shows the shortcut where it works (like the command palette) | — | — |
| E11 | A journal day runs 04:00 → 04:00; Close from 21:00 | **Keep** | It matches a night-owl day; nothing argues against it | — | — |
| E12 | Day words and dates in a line ("fri", "21 nov") send it there, with a chip showing where before Enter | **Keep** | The result is visible before you commit; × keeps the words as text | — | — |
| E13 | Top 3 holds 3; a 4th offers to replace one | **Keep** | A hard limit is the point of a priority list | — | — |
| E14 | Pill ranks are numbers written inside each module | **Adjust** | One place decides priority (`05` A5) | One rank table in the core | **done 20 Nov (R1.2)** |

## Better than the original vision (proposals, each placed in the plan)
1. **Ambient mode instead of hiding:** done 20 Nov.
2. **Sheets close on a blank click,** protected while you're writing: done 20 Nov.
3. **Type to capture** on Home (C4): R5.
4. **Quick close** for lazy evenings (C1): the journal pass after R4.
5. **Reminders at natural breaks** (C5): done 20 Nov.
6. **Bigger, honest targets** for diamonds, and the dock to the screen edge (B5, B6): R2–R3.
7. **One command list** feeding right-click, Ctrl+K and ? (B7): R5.
8. **Ctrl+Z from anywhere** (E5), **one way to change level** (E1): R2–R5.

## Sources
- Ink & Switch, [Local-first software](https://inkandswitch.com/local-first/)
- Amber Case, [Principles of calm technology](https://www.caseorganic.com/post/principles-of-calm-technology)
- Microsoft, [CompactOverlay (picture-in-picture)](https://learn.microsoft.com/en-us/archive/blogs/universal-windows-app-model/compactoverlay-mode-aka-picture-in-picture); [Xbox Game Bar click-through](https://learn.microsoft.com/en-us/gaming/game-bar/guide/click-through)
- Material Design, [Side sheets](https://m2.material.io/components/sheets-side)
- Open UI, [Popover API (light dismiss)](https://open-ui.org/components/popup.research.explainer)
- Nielsen Norman Group, [Progressive disclosure](https://www.nngroup.com/articles/progressive-disclosure/); [Fitts's law](https://nngroup.com/articles/fitts-law); [Info tips](https://www.nngroup.com/articles/info-tips-bad/)
- Game Wisdom, [Cognitive load in live-service hubs](https://game-wisdom.com/general/cognitive-load-live-service-hubs-actually-keeps-players-playing)
- Superhuman, [Command palette](https://blog.superhuman.com/how-to-build-a-remarkable-command-palette/)
- Czerwinski, Cutrell, Horvitz, [Instant messaging and interruption](https://www.microsoft.com/en-us/research/wp-content/uploads/2016/02/Interact2001Messaging.pdf)
- Ness Labs, [Habit trackers](https://nesslabs.com/habit-trackers); on the Zeigarnik effect and planning (Masicampo & Baumeister): [Todoist, shutdown ritual](https://next.todoist.com/inspiration/end-work-day)
