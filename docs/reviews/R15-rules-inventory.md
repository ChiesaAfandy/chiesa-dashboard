# R15 · Every rule we have today (16 Dec 2026)

_Matches app 1.14.0 (14 Dec 2026). Before step 3 of "Rewrite the foundation", Chiesa asked for the whole picture: "I myself don't have a clear and firm understanding of how my previous documents have become; it's a lot of things chaotically jumbled into one." This lists every rule in `docs/00`–`08`, `CLAUDE.md`, the skill, the decision log and the tests, as of `main` at c601601 plus R14. It feeds the interview and then the foundation doc._

**How to read it.** One line per rule, then where it's written and what enforces it.
- **Where:** C = compass, 01–08 = the numbered docs, D = the `06` decision log, CL = `CLAUDE.md`, SK = the skill, PR = the pull request template.
- **Enforced by:** a test file, a script, CI, or **eye** (nobody checks it).
- **Marks:**
  - ✓ live and consistent;
  - ↻ written in more than one place (fine today, but it can drift);
  - ⚠ two places disagree;
  - ✗ stale (replaced, but still written as if current);
  - ? lost (in no doc since 4 Dec).

## 1. What the app is for (the product)
| Rule | Where | Enforced | |
|---|---|---|---|
| The lazy-day test: worth opening on a lazy day, or it makes that day easier | 01, C §3 | eye | ↻ |
| Capture first: getting something in takes seconds, from anywhere | 01, C §3 | eye | ↻ |
| Nothing silently disappears: archive, never delete; everything has Undo | 01, C §3, 03 §7, D 16 Nov | `commands.test` (undo) | ↻ |
| The data is yours: plain Markdown that Obsidian opens | 01, C §3, D 16 Nov | `format.test` (round trip) | ↻ |
| Calm by default, fun on purpose: motion answers an action, colour only when something needs you | 01, C §3, 03 §1 | eye | ↻ |
| No punishing streaks | 01, C §3 | eye | ↻ |
| Evening is the ritual, mornings need nothing | 01, C §3 | eye | ↻ |
| Left-heavy: daily things on the left of the right monitor | 01, C §3 | `layout.ts` zones | ↻ |
| Design before building: Figma first, **the app follows Figma and doesn't drift from it** | 01, C §3 | eye | ⚠ with R14: the code is the truth, Figma mirrors it once built |
| Small working steps | 01, C §3 | eye | ↻ |
| Must never become: abandoned after two weeks, Notion, cluttered, never shipped | 01 | eye | ✓ |
| Usage informs, never cuts: every built feature stays | D 16 Dec, C §10.6 | eye | ✓ |

## 2. The journal (the data and its marks)
| Rule | Where | Enforced | |
|---|---|---|---|
| The marks and how each is written in the file (task, done, moved, scheduled, cancelled, event, note, mood, focus, priority) | 01, 04 §5 | `format.test` | ↻ |
| Done stays readable (no strike); only cancelled is struck | 01, 02 §4 | eye | ↻ |
| Moving keeps the original line | 01 | `commands.test` | ✓ |
| One file per day; Month, Week, Future, Someday, Routines, Archive in `Journal/` | 04 §5, C §7 | `format.test` | ↻ |
| Line IDs `^abc123`; unknown lines are never touched | C §7, 04 | `format.test` | ↻ |
| Rituals write nothing until the button | 01 | none (no flow checks it) | ⚠ Close the day's Tomorrow add line writes into tomorrow before the button (`tools/flows/journal.cjs`) |
| Tags are life areas; renaming never rewrites files | 01, 02 §9 | eye | ↻ |
| No Collections inside the Journal (Notes later) | D 29 Nov | eye | ✓ |
| The day turns at 04:00 (the day clock) | 06, 02 | `day-turn.test` | ✓ |
| **The core owns this data; modules are views** (Journal owns `Days/` and `Journal/`) | D 16 Dec vs 04 §3 | `modules.test` (own folder) | ⚠ 04 §3 still says the Journal owns them |

## 3. Modules and the core
| Rule | Where | Enforced | |
|---|---|---|---|
| Modules are built in, shaped like plugins, switched on and off in Settings | D 16 Nov, 04 §3, R14 | `modules.test` (off = not loaded) | ↻ |
| A module imports only `core/`, `ui/`, `kit/` and itself; nothing imports a module but the list | C §7, 05 §7, 04 §3, CL | `modules.test` | ↻ |
| A module reaches only its own folder | 04 §3 | `modules.test` | ✓ (changes with "the core owns the data") |
| Register only through the slots (pages, peeks, card, pill, date items, search, capture routes, rituals, settings…) | 05 §4, 04 §3 | types | ↻ |
| Talk through offers (`ctx.ask`), handle "off" | 05 §4, 04 §3, C §7 | types | ↻ (becomes roles, D 16 Dec) |
| Change data only through commands (logged, Undo) | 05 §4, 04 §6, C §7 | `commands.test` | ↻ |
| Change the screen only through verbs; `ctx.view` read-only | 05 §4, C §7, CL | types | ↻ |
| One way to open a day (`ctx.openDay`), Journal then Calendar | 05 §4 | `open-day.test` | ⚠ names modules; D 16 Dec: roles |
| Core = frames, verbs, files, settings, tags, Search, Capture, reminders, log, Undo, layout, clock, dock | 05 §4, C §7 | eye | ⚠ D 16 Dec moves the data into the core and the Focus engine out |
| A module = everything you use, including its engine | 05 §4 | eye | ⚠ superseded for data (D 16 Dec); true for engines |
| Modules fill roles, not names; the contract has a version | D 16 Dec | none yet | ✓ new |
| The Focus engine lives in the core (known exception A2/A3) | 05 §6, 04 §3 | — | ✗ to be detached (R14 §4) |
| A new module: the checklist (Figma, file format + round trip, slots, layout, looks, checks, can be switched off) | 05 §8 | eye | ✓ (rewritten in the foundation) |
| A module may draw its own panel (`frame: 'own'`) | 05 §8 | — | ✗ superseded (D 16 Dec: the core draws every frame) |

## 4. Levels, surfaces and views
| Rule | Where | Enforced | |
|---|---|---|---|
| Four levels: card → small sheet → expanded sheet → full page | C §5, 02 §2, 03 §6, D 16 Dec | eye | ↻ (C §5 says "three levels") |
| Levels by purpose, behaving as zoom; the same pages in the same order | D 16 Dec, 05 §2 | none yet | ✓ new |
| A level never invents pages the others lack | C §5 | eye | ✓ |
| One way each: card or Open › to the sheet, Expand, Full page › | C §5, 03 §8 | `design.test` (words) | ↻ |
| Where each level goes and how big (zones, 330 peek, ≤ 840 × 772 panel, centre 688) | 05 §2, 03 §5 | `audit:layout` | ↻ |
| Four surface kinds (light, pinned, modal, page) and how each closes | C §4, 02 §3, D 19 Nov | `surfaces.test` | ↻ |
| A light surface never closes while you write in it | C §4 | `surfaces.test` | ✓ |
| Each side holds one sheet; the two sides are peers | 05 §3, C §4 | `surfaces.test` | ↻ |
| The Esc order (Welcome → add line → ritual → tool → last side → other side → full page → menu) | 05 §3, 02 §3 | eye (`surfaces.test` checks only "Esc shows on the top side") | ↻ |
| The stacking order | 05 §3 | eye | ✓ |
| What opens something toggles it (rituals and Open › excepted) | C §4, 05 §5, D 3 Dec | `card-toggle.test` | ↻ |
| Full · Compact · Hidden; nothing fades; no hover-only rows | C §4, 02, D 2 Dec | `view.test` | ↻ |
| Two clicks behind → Compact for a few seconds; a closing click never counts | C §4, 02 | `view.test` | ↻ |
| Every expanded sheet's top bar: level control left, Close right | 05 §2, 03 §6 | eye | ⚠ 10 kinds of head today (R13) |
| The core draws every frame | 05 §0.1, D 16 Dec | none yet | ⚠ only the Journal uses it (R13 G3) |
| Tools: one level, centre, light; Settings a left panel | 05 §2, 04 §3, D 16 Dec | `surfaces.test` | ⚠ D 16 Dec moves Settings to the centre |

## 5. Home: zones, clock, pill, dock, menu, commands
| Rule | Where | Enforced | |
|---|---|---|---|
| Zones (left column, right column, centre, clock corner, dock) and their numbers | 05 §1, 03 §5, C §6 | `layout.ts`, `audit:layout` | ↻ |
| The clock corner and the dock hold only their own things | C §6, 05 §1 | `audit:layout` | ↻ |
| Cards: in their side's column (Settings → Home layout picks the side), in module order | 05 §2, §4 | eye | ✓ side already in Settings; D 16 Dec adds order and hiding |
| The clock: click opens the Calendar's Month; during Focus it toggles the Focus card | 02 §1 | flows | ✓ (by role later) |
| The pill: one rank table (10 · 20 · 25 · 30 · 35 · 80 · 90 · 99), opens one place | 05 §5, 02 §7 | `ranks.test` | ↻ |
| Reminders only at natural breaks | 02 §7, R1.2 | eye (`NextChip.svelte`; `ranks.test` covers only "never over events or Close the day") | ✓ |
| One command list, three doors (right-click, Ctrl+K, Help); keys never clash | C §5, 04 §2 | `command-list.test` | ↻ |
| Global keys (Ctrl+Alt+. Capture, / Report, H Hide, M monitor, C Compact) | C §5, 02 §11 | `command-list.test` | ↻ |
| Settings holds only settings; Help has the instructions | D R6, C §6 | `design.test` | ✓ |
| ? Home stays calm: one main card, about six things to click, always-there things in fixed places | lost 4 Dec | eye | ? |

## 6. The look
| Rule | Where | Enforced | |
|---|---|---|---|
| Tokens only, no raw colours | C §6, 03 §2, §7, CL | `design.test` | ↻ |
| Each colour has one job (sky day/actions, purple rituals, red late or destructive only, gold special) | 03 §1 | eye | ✓ |
| Contrast 4.5:1; white on sky allowed; quiet text still 4.5:1 | C §6, 03 §2, D 9 Dec | axe (by hand) | ↻ |
| ? Large text may use 3:1 | lost 4 Dec | — | ? |
| **Smallest text: 12 px** | C §6, 03 §3 (`.label-s`), CL, 04 §9, 05 §7 | `design.test` (12) | ⚠ D 9 Dec and `visual --audit` E say 13; ~187 uses of 11–12 px today |
| Type by job: read 16 · scan 14 · label 13 | 03 §3, D 9 Dec | eye | ✓ (Calendar only so far) |
| ? Type sizes only from the scale | lost 4 Dec | — | ? (~433 raw px sizes in `font:` shorthands, 05 §6 B1) |
| Targets 32 px; controls 32 (big 40); rows 40; icons 12 · 16 · 20; a 4/8 grid | C §6, 03 §4, D 30 Nov | `design.test` (Journal only) | ↻ |
| Phosphor icons only; never text characters as icons | C §6, 03 §9 | `design.test` | ↻ (the "why" lost 4 Dec) |
| R-clear: icon alone only when it can't be misread, otherwise icon + word | C §6, 03 §9, D 30 Nov | eye | ↻ |
| The Tooltip part names icon-only controls (name + key) | C §6, 03 §7 | eye | ↻ |
| ? No browser tooltips on controls | lost 4 Dec | — | ? (the Tooltip part adopts every `title`, so it holds in practice) |
| Motion: press 80/160 ms, scale 0.97; hover changes colour and shadow, never position; 150–250 ms; Reduce motion turns it off | C §6, 03 §4, 05 §5 | eye | ↻ |
| Words: one name per action; Open › · Expand · Full page › · ‹ Smaller · Close | C §6, 03 §8 | `design.test` | ↻ |
| No instruction text on screens; an empty state says what's there | C §6, C §9, CL, D R6 | `design.test` | ⚠ 03 §7 says "a dashed card with one instruction", and a comment in `design.test` allows "an empty state saying what to do first" |
| Words on screen are approved in the spec, before the build | D 10 Dec, SK | eye | ✓ |
| The diamond is the mark; pills and chips are the only round shapes | 03 §1 | eye | ✓ |
| Skins: shared layout, parts, words, behaviour, motion timing; a skin sets accent + motif (+ hero) | 03 §12, C §5 | eye | ✓ (= R14 "uniform means works the same") |
| **Focus's material** | 03 §1 "paper card, sky timer"; §7 "violet"; §12's table "night glass" but its 20 Nov decision "A · Light touch: full materials (paper, board, night glass) are not used for now" | eye | ⚠ the app: paper with a violet accent |
| Outside calendars: outlined, never filled | 03 §7, D 9 Dec | eye | ↻ |
| A control pressed again and again never moves; every dropdown is the app's own | 03 §7, D 9 Dec | eye | ↻ |
| Shared parts only; anything clickable is one of them and looks clickable | C §6, 05 §8 | `design.test` (tabs, title tag) | ↻ |
| ? Style never beats readability | lost 4 Dec | — | ? |

## 7. A professional desktop app
| Rule | Where | Enforced | |
|---|---|---|---|
| Each window granted only its own commands; Rust owns where files go | C §11.1, 04 §8, D 13 Dec | `capabilities.test` | ↻ |
| No browser behaviour; a strict CSP | C §11.2, 04 §8 | eye | ↻ |
| Closing never quits: ✕ hides; Quit in the tray and Settings | C §11.3, 04 §8 | `08` | ↻ (04 §8: as a window it minimises, the lost "✕ minimises in window mode") |
| The tray's menu | C §11.4, 04 §8, 02 §10 | `08` | ↻ |
| Fits any monitor and scaling, above the taskbar | C §11.5, 04 §8 | `08` | ↻ |
| Errors in plain words, details folded away, a log file | C §11.6, 02 §10 | eye | ↻ |
| Every action reachable by keyboard; a group is one Tab stop | C §11.7 | eye | ✓ |
| ? A dialog takes focus when it opens | lost 4 Dec | — | ? |
| Safe saves, backups 7 · 4 · 12, restore, auto-update asks first with a backup | 04 §5, §8, D 13 Dec, 02 §10 | `safe-saves.test`, `restore.test`, `08` | ↻ |
| Delete all data zips first | C §9, 02 §10 | `08` | ↻ |

## 8. How we work
| Rule | Where | Enforced | |
|---|---|---|---|
| Git is the truth; the repo holds the docs | C §1, CL, D 13 Dec | — | ↻ |
| One list in `07`; history and decisions in `06` | C §1, §12, D 5 Dec | `doc-check` | ↻ |
| One chat per item; a merged pull request ends the chat | C §1, SK §5, D 5 and 10 Dec | eye | ↻ (Chiesa's exception, 16 Dec) |
| Size S / M / L and what each needs | C §2, SK §2, CL | eye | ↻ (3 places) |
| A rule, not a screen; ask first when unsure; restate a report in one line | C §2, SK §1 | eye | ↻ |
| ? Research first when a request touches how people behave | lost 4 Dec | — | ? |
| Specs from an interview for M and L, words approved | SK §2, D 5 and 10 Dec | eye | ↻ |
| Figma rules: file structure, decision boards (Today first, ≤ 3 options, numbered changes, a pick), status chips, never delete | 03 §11 | eye | ✓ (R14 adds the kit and four sections) |
| The Figma bridge's file key changes each session | 03 §10 | — | ✗ the Figma connector now uses the file's fixed key |
| Checks: `check` every change, `flows` every pull request, `check:all` for layout or Rust, `visual` for anything visible | C §8, CL, SK §2, 04 §9 | CI | ↻ (counts differ: 282 / 212 tests) |
| A branch and a pull request for every change; never push to `main` | C §10.1, CL, SK §4, D 13 Dec | pre-push hook | ↻ |
| CI green on Linux and Windows; an independent review on every pull request | C §10.2, CL, SK §4, PR, D 13 Dec | CI; the template | ↻ (4 places) |
| Releases from GitHub; Chiesa merges | C §10.3, CL, SK §4 | Release workflow | ↻ |
| Version numbers: patch / minor / major; none for docs | C §10.4, CL, D 3 and 5 Dec | `npm run version` | ↻ |
| Checkpoints = the release tag + a review | C §10.5, SK §6 | eye | ↻ |
| Two gates: the Windows gate; the usage report before an L item | C §10.6, SK §1, D 13 and 16 Dec | eye | ↻ |
| No push to `main`, no merge from Claude; never share Chiesa's email | C §9 | hook | ✓ |
| Which doc each change touches; "Matches" lines; the doc check must say "All docs match" | C §12, SK §3, D 4 Dec | `doc-check` | ⚠ it always lists 22 items outside git, so nobody can follow it |
| Steps live in the skill; the compass holds rules | D 5 Dec | eye | ⚠ the steps are in C §2, §10, §12, CL, SK and PR |
| A fresh reviewer only at checkpoints and for L work | D 5 Dec | — | ✗ replaced 13 Dec (every pull request), not marked |
| "Must always" steps are scripts that refuse (`deliver`, `land`); no hooks | D 5 Dec | — | ✗ replaced 13 Dec (the "Ship through pull requests" row supersedes it) |
| `Push and build.cmd` lands deliveries; a landed delivery ends the chat | D 10 Dec | — | ✗ replaced 13 Dec (superseded in that row) |
| A new module waits for a keep/hide call | D 13 Dec | — | ✗ superseded by the 16 Dec "Usage informs" row |
| Every doc says which version it matches; the PC folder is the truth | D 4 Dec | `doc-check` | ✗ half replaced 13 Dec; "Matches" lines go (D 16 Dec) |
| Fixed numbers (285 tests, 116 flows) | C §8, 04 §1, §9 | — | ⚠ they disagree and go stale |

## 9. What this adds up to
- **About 130 rules.** Most are fine: about 45 are tested, and the rest are checked by eye.
- **About 50 are written in two to five places.** That's the main source of drift. The foundation gives each rule one home.
- **About 12 disagree between places,** and about 6 are stale (most are superseded properly in the log; the 5 Dec "fresh reviewer only for L work" row isn't). The interview settles the disagreements; the cleanup marks the stale ones.
- **8 were lost on 4 Dec.** The interview decides whether each comes back.
- **The rules come in four layers that got mixed together:**
  1. what the app is for (01);
  2. how it's built and behaves (the foundation);
  3. how it looks (`03`);
  4. how we work (the compass, `CLAUDE.md`, the skill).

  Each layer gets one home.

## 10. The 8 lost rules, checked (17 Dec)
Chiesa: "check again and consider the choice with deep research and professional software engineering best practice." Each was checked in the code and against the standard it comes from. **All 8 come back, 4 of them reworded.**
| Rule | In the code today | The standard | Decision |
|---|---|---|---|
| A dialog takes focus when it opens | Welcome already follows the full pattern (`role="dialog"`, focus on its first button, Tab kept inside, "audit I5"); Search, Settings and Capture put focus in their field; the rituals (`RitualPanel`), `ToolPanel` and the sheets don't | WAI-ARIA dialog pattern: focus moves in on open, Tab stays inside a modal, Esc closes, focus returns to what opened it | **Back, widened:** modal surfaces (rituals, Welcome) follow the full pattern; light surfaces put focus in their first field and give it back on close. A gap row in step 4 |
| Only the app's own tooltip | holds: `ui/Tooltips` adopts every `title`, shows on keyboard focus, hides on any key | browser `title` tooltips need a mouse (no keyboard, no touch); WCAG 1.4.13 asks hover content to be dismissable, hoverable and persistent | **Back as written**, with a test that no raw `title` reaches the screen |
| Large text may use 3:1 | white on sky is allowed by an exception (20 Nov) | WCAG 1.4.3: 4.5:1, or 3:1 for large text (18 pt ≈ 24 px, or 14 pt bold ≈ 18.5 px) | **Back.** Correction (review, 17 Dec): white on sky #33B9EE is 2.25:1, so it fails 3:1 too; the exception can't become this rule. What to do with white on sky is Chiesa's call (§11) |
| Type sizes only from the scale | ~433 raw px sizes in `font:` shorthands and 32 in `font-size:`, against ~73 token uses (05 §6 B1 counted ~318) | design systems allow only scale tokens, never arbitrary sizes | **Back:** one scale (merge the classes with read 16 · scan 14 · label 13), a test that only shrinks the raw list (like the module-names guard) |
| Home stays calm: one main card, ~6 things to click | Home already has the Today card, This week, the clock, the pill, the dock and the system strip (well over six) | Hick's law: each added choice slows the decision; keep the first view simple, the rest one step away | **Back, reworded for Home in Settings:** one primary card leads (Today), the others are quieter; a default budget per column; a new module's card starts off Home until added in Settings; the always-there things keep fixed places. No fixed click count |
| Style never beats readability | holds in practice (quiet text 4.5:1, type by job) | the principle behind WCAG contrast and size rules | **Back** as the tie-breaker for the look |
| Research first when a request touches how people behave | practised (R5, R12, R13–R15) | — | **Back,** scoped: M and L items that change habits, rituals or how something is used; not S fixes. Goes to "how we work" |
| In window mode, ✕ minimises (also written in `02` §10 and `04` §8) | holds: `visibility.rs` minimises in window mode; overlay mode hides; Quit only in the tray and Settings | for apps that live in the tray, ✕ sending the window away (not quitting) is the common pattern | **Back, merged** with "closing never quits" into one rule that names both modes (compass §11.3 says only "hides") |

## 11. The contradictions, settled (Chiesa 17 Dec, 09.18: "oke" to all four picks)
- **Smallest text: 13 px everywhere** (the 9 Dec Calendar research: 12 px is too small from where he sits); the test moves from 12 to 13. Correction (review): ~187 uses of 11–12 px today, so this is a build step that changes many screens; its scope is confirmed with Chiesa.
- **Empty states say what's there** ("Nothing logged yet"), never an instruction; `03` §7 and the comment in `design.test` are corrected.
- **Focus:** the pick said "violet night glass", but that misread `03` §12. The 20 Nov decision is "light touch: accent and motif, no full materials", and the app's Focus is paper with a violet accent. So Focus stays **paper with a violet accent**; `03` §12's table (night glass) and §1 are brought in line with it.
- **Figma decides what's new; once built, the code is the truth and Figma mirrors it** (01 principle 9 rewritten).
- **White on sky (Chiesa 17 Dec, 10.18: "the way Blue Archive uses it, it looks okay"):** white words on bright sky stay, as a **named exception** to the contrast rule, done the way Blue Archive does it: words bold, never small, and given a thin deep-sky edge or shadow so they hold up on the bright fill. It stays below the 3:1 standard (2.25:1), on purpose; the kit in Figma shows it before the code changes, and Chiesa checks there whether it balances with the rest of the screens (17 Dec, 10.36: "it might not look balanced with all of the other UI").
- **13 px (Chiesa: "let's use the new smallest"):** nothing new under 13 px from now on; today's 11–12 px (~187) move to 13 as each screen's frame is unified in step 4, with a test whose list can only shrink.

The inventory is complete; step 3a (the foundation doc) builds on it.
