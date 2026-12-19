# 00 · Compass: read this before adding or changing anything

_How we work: how a request is handled, the checks, shipping, versions, the gates and keeping the docs right. **How the app is built and behaves is in `foundation.md`** (since 17 Dec: one home for those rules); why it exists is in `01`. When a rule here changes, change it here, add a decision (§12), and tell Chiesa._

## 1. Where the truth is
- **What's built:** git (`git log` in `app/`) and `app/CHANGELOG.md`. When a memory, a summary or an old chat disagrees, git wins.
- **What's planned, open, parked or dropped:** only the list in `07`. **Decisions:** one file each in `docs/decisions/` (from 17 Dec), indexed in the decision log in `06`. **How the app is built and behaves:** `foundation.md`.
- **The docs:** the repo, `app/docs/` (13 Dec: docs, tools and the skill went into git with the code; the project folder keeps only big or private things outside git). The Claude project holds a copy of only `00-compass.md` and `07` (5 Dec); every other doc is read from the PC, by section.
- **One chat per item** (a report batch, a fix, a feature step); each chat ends by updating `07` and `docs/next-chat.md` (the next chat's brief, 18 Dec). **A merged pull request ends the chat** (10 Dec, as "a landed delivery" until 13 Dec): the next version, even a small follow-up, starts a new chat.

## 2. How every request is handled
**Size it first** (it decides which steps apply; when unsure, ask):
| Size | What | Needs | Version |
|---|---|---|---|
| **S** | a fix or polish in an existing pattern | the rule behind it, a test, check + flows, screenshots of touched screens | patch |
| **M** | a new behaviour or feature | all of S, plus: restate as a rule and list every screen it touches; a short spec from an interview (options with picks); Figma first if anything new is visible; build in a fresh chat from the spec | minor |
| **L** | a new module or a rethink | all of M, plus: research, a review in `docs/reviews/`, a checkpoint first, a fresh reviewer against the spec at the end; the new-module recipe (foundation C5) | minor or major |

**Always:**
1. **A rule, not a screen:** restate it as a rule ("light surfaces close on a press outside") and build it everywhere it applies.
2. **Check it against** the foundation (`foundation.md`), the principles (§3), the limits (§9) and the decision log (`06`). Think like a tired human with little time: fewer clicks, nothing to remember, calm until something needs you. A past decision may change when research shows a better way: say what was decided, what the research says, the better version.
3. **Research first** for M and L items that change habits, rituals or how something is used (decided 17 Dec, R15 §10); not for S fixes.
4. **Ask first** when the affected screens are surprising, the request contradicts a rule, or there are two readings. Options always come with a clear pick. **A report:** before any code, say in one line what happened as you read it ("you logged a class that had already finished, and…") and ask if it could mean two things (5 Dec: a misread report cost a whole fix).
5. **Figma first** for anything new to look at (foundation E2); small visual fixes in an existing pattern are built straight away and shown as screenshots.
6. **Done means checked:** `npm run check` and `npm run flows` pass, every touched screen looked at, the result shown as evidence (the command and its result lines, the screenshot).
7. **Few, big steps:** every step re-reads the whole chat, so the count of steps is the cost. One PC call for several PC things, one shell call for several checks, screenshots only of touched screens.

## 3. Product principles
In `01-product.md` (they win): the lazy-day test, capture first, nothing silently disappears, the data is yours, calm by default, no punishing streaks, evening is the ritual, left-heavy, design before building (Figma decides what's new, the code is the truth once built), small working steps.

## 4. Surfaces → foundation B6
The four kinds (light, pinned, modal, page), closing, Esc, stacking, the two sides, toggles and where focus goes: `foundation.md` B6. How it's coded (DOM marks, adding a surface): `04` §7.

## 5. Levels and ways in → foundation C2, B4
The four levels by purpose, one way between them, skins: `foundation.md` C2–C3. The one action list, its three doors and the global keys: B4.

## 6. Look and words → foundation D
The rules (tokens only, the type scale, 13 px, contrast and the white-on-sky exception, targets, icons and R-clear, the tooltip, motion, words, no instruction text): `foundation.md` Part D. The values: `03`.

## 7. Architecture → foundation B, C
Layers, services, roles, the module contract and the new-module recipe: `foundation.md` Parts B and C. What the code is today: `04`.

## 8. Checks
| When | Run (in `app/`) | Time |
|---|---|---|
| **Every change** | `npm run check` (types and every unit test, no warnings) | ~1–2 min |
| **Every pull request** (CI runs it too) | `npm run flows` (the click-through checks in the browser preview: the everyday loop first, then cards, clock, pill, Compact, the journal pages, Close the day, the Calendar and outside calendars, the actions (right-click, Ctrl+K on a selected line, Help); `-- <word>` runs one file) | ~3 min |
| Layout or Rust changed | `npm run check:all` (adds `audit:layout`, ~50 Home combinations, and `cargo check`) | ~6 min |
| Anything visible | `npm run visual -- --only <scenes> [--theme dark] [--audit] [--size 1536x864]`, then look at each picture; `--audit` lists text cut off, things sticking out of their box, things on top of each other and text under 13 px anywhere (E) | ~1 min |
| Windows-only things (tray, overlay, keys, scaling) | Chiesa, `08-release-check.md` | 10 min |

`flows`, `visual` and `audit:layout` start the dev server on port 5199 themselves when none is running (10 Dec); `npm run dev:bg` leaves one running.

## 9. Limits (never, unless Chiesa changes this page)
- No feature built for one screen when its rule covers others (foundation B1.0, C2).
- Nothing new to look at without a Figma pick (§2.5, foundation E2).
- No new version past an unticked `08` section, and no L item without a usage report (§10.6).
- No push to `main` and no merge from Claude's side (13 Dec): Claude pushes branches and opens pull requests; Chiesa merges. Never share Chiesa's email with outside services.
- The app's own limits (no fifth surface kind, level or side; no instruction text; modules only through slots, roles, commands and verbs; no deleting user data without a safety copy and Undo) are rules in the foundation: B6.2, D12, C1.2–C1.3, F8.

## 10. Shipping and versions (13 Dec: replaces deliver, land, seed and `Push and build.cmd`; the steps are in `CLAUDE.md`)
1. **Every change is a branch and a pull request** on GitHub. Nothing reaches `main` any other way: the pre-push hook (`tools/hooks/pre-push`, set up by `npm install`) refuses pushes to `main`, because GitHub Free can't protect a private branch.
2. **CI decides "it works", and a separate reviewer reads every change** (13 Dec, audit L3): before asking for the merge, a fresh subagent that never saw the work reviews the diff against `CLAUDE.md` (and the spec); its findings fill the pull request's "Independent review" section, each fixed or answered. An automatic GitHub reviewer (Claude Code's GitHub Action) was weighed and skipped for now: a one-person app where Chiesa reads every pull request. On every pull request CI runs check + flows on Linux and check, cargo test, clippy (any warning fails, since 1.11.0) and the installer build on Windows. Both green before Chiesa merges; the Windows job's installer can be tried before merging. Claude never merges.
3. **Releases come from GitHub:** after the merge Chiesa runs Actions → Release → Run workflow. It refuses mismatched version files or a version already released, builds and signs the installer and publishes it with the CHANGELOG notes, and the update files to the public `chiesa-dashboard-updates` repo; since 1.14.0 the app finds it within 6 hours (or Settings → Check now) and installs it when he presses Restart. Every release is its own tag `v<version>`.
4. **Version numbers** (Chiesa 3 Dec): every release that changes the built app gets its own number, and a released number is closed. Fix or polish: patch. A new feature or a change in how something works: minor. A big rethink or a change in how the data is stored: major. `npm run version -- <kind>` changes all five version files together and refuses until the CHANGELOG and BUILD-LOG name the new number. **No number** for changes that don't change the built app: docs, dev scripts, flow checks.
5. **Checkpoints** before a big change or a new module: the release tag is the checkpoint (git keeps everything, so no snapshot files), plus a review in `docs/reviews/`.
6. **Two gates (Chiesa 13 Dec, instead of the audit's two-week feature freeze, H4):** work keeps its pace, but nothing runs ahead of its checks.
   - **The Windows gate:** a new version isn't started until Chiesa has ticked the previous version's section of `08` on Windows (✗ items become the next fix). When Claude asks for the ticks, it writes each item out in the reply with the file's link and place, never only the numbers (19 Dec, the skill §5). A fix for something that hurts his data or blocks use may go first, and is checked with the version it fixes.
   - **The evidence gate (every L item, a new module or not):** before an L item starts, Claude runs `tools/pc/usage-report.cjs` over the view log and the action log (1.12.0) and reads it with Chiesa. It shapes the work (what's used most gets the most consistent rules and the quickest way in) and **never hides or removes a built feature** (Chiesa 16 Dec: "the whole reason it exists is to help, not to be cut"). S and M work isn't gated by it.

## 11. Professional app rules → foundation F
Permissions per window, no browser behaviour, closing never quits (both window modes), the tray, fitting any monitor, errors in plain words, the keyboard: `foundation.md` Part F.

## 12. Keeping the docs right
**The repo is the truth** (`app/docs/`, with history). The Claude project (`personal-dashboard/`) keeps a current copy of only the compass and `07`, refreshed when they change (5 Dec: copying all ten docs each time cost a tenth of a chat); the older copies of the other docs were deleted on 17 Dec. Read every other doc from the repo.

**No "Matches app" lines** (dropped 17 Dec): git shows when a doc last changed; a release updates only the docs its change touches (the table below).

**Which doc each kind of change touches:**
| The change | Update |
|---|---|
| Any new version | `app/CHANGELOG.md` (what you'd notice) · `app/docs/BUILD-LOG.md` (how, checked how, what to test) · `07` (the version, what's next) |
| Something you'd see or do differently | `02` (that screen's section; keys in §11) |
| A colour, size, motion or part | `03` |
| Folders, files, the data format, commands, the window | `04` (data format change = major version) |
| How the app is built or behaves (levels, surfaces, modules, roles, actions, the look's rules, Figma) | `foundation.md` (the rule, its number, why, its check; the index) |
| A way of working | this page |
| The why, the journal's marks or rituals | `01` |
| Something only Windows can check | `08` |
| A decision | a file in `docs/decisions/` (the question, the options, the pick, why) and a line in `06`'s decision log that links it; a changed decision gets a new file that supersedes the old, never an edit |
| A release, something tried and reverted | one line in `06` |
| An idea, a plan, a leftover, something parked or dropped | a row in `07`'s list, with its status |
| The end of every chat | `docs/next-chat.md`: the next chat's brief and a draft of the one after (its shape: the skill §5); the usage line (`Usage: <steps> steps; top costs: …`, from the explain-usage breakdown) in that version's `BUILD-LOG` entry, or the pull request body when there's no version (19 Dec) |
| A report fixed | tick it with its version, move it to `D:\Dashboard\Reports\done\<month>.md` |
| A review or a big discussion | a file in `docs/reviews/`, linked from `06` |

**`07` holds only the present:** the state and the one list. History and decisions go to `06`, never to `07` (it misled a chat on 4 Dec).

**One list (5 Dec):** everything "later", "parked", "not now" or "to decide" lives only in `07`'s list. A review or a discussion doesn't keep its own leftover list: when it ends, its open items move to `07` and the review says "open items moved to `07` on <date>". (R9's leftovers sat in the review after the work they depended on was built, and came back on 5 Dec as a question about something mostly done.)

**Check before asking (5 Dec):** before an item goes into a question, a plan or a "next" list, check it against `app/CHANGELOG.md` and the code (grep). If part of it is built, say what's built first, then exactly what's left.

**The doc check** (`node tools/pc/doc-check.cjs` in the repo, in every pull request): lists a CHANGELOG or BUILD-LOG without the version, finished reports still in `REPORTS.md`, links to files that don't exist (including `docs/decisions/` and `06`'s decision log; paths in the project folder outside git are checked only where that folder exists, on the PC; `06`'s day-by-day history isn't checked, since it names files removed on purpose), a `07` list that isn't in shape (its five sections, one item in Now), a decision file missing from the index line of `06`'s decision log or superseded by one that doesn't exist, and leftover "later" lines in reviews. It must say "All docs match" before a pull request is ready to merge.
