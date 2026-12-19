# The Figma file tidied (spec for G9 part 1, no version)

_19 Dec 2026 · M (docs and Figma only, no app change) · done in this chat through the Figma bridge. Figma: "Chiesa Dashboard Design", every page._

## The problem (Chiesa's words)
19 Dec: "the figma look chaotic and jumbled … too bloated … didn't have any proper location". 15.11: "clean up everything. Dont delete anything just send the unused one to archive. But try to repurpose, compact, reorganize and when needed merge things … as long as the design is organized and have a clear flow and clear structure." Also: some of the Archive looked empty, and work was "so far down we cannot scroll anymore".

## Why (research)
- The common page list is Cover · tokens · components · screens by flow or feature · Archive (Design Shack, LogRocket, Figma's "Team, folder, and file organization"). Figma's guide: a cover with the file's name and a short description; sections to group work; split into pages once a page holds hundreds of frames.
- Doctolib: once a feature is built, clean the work file and move iterations to an archive, so the main file stays light.
- Figma's canvas runs from −65,000 to +65,000 on each axis; work moved past that can't be scrolled to (Figma forum). That was the "empty" Archive: its brainstorm section ran down to about +133,000.
- The file is in Drafts, where pages aren't limited (Chiesa, 19 Dec 21.41), so a new module gets a new page. The Figma connector allows 20 calls a month on Starter (Figma's MCP docs), so Claude works through the bridge, with scripts on (`tools/figma-bridge/README.md`).

## The rules
1. **One page per module.** The 8 pages became: 0 · Start here · 1 · Foundations · 2 · Kit · 3 · Home and tools · 4 · Journal · 5 · Calendar · 6 · References · 9 · Archive. A new module gets its own page; pages are never deleted, only renamed.
2. **On a module page:** open questions top left, then built work newest first, left to right, in rows about 16,000 px wide with 400 px between groups. A page header (big title and one line) sits above everything.
3. **Every group is a section named `Status · what · (date)`.** Status words: **Exploring** (being drawn), **Picked** (chosen, not built), **Built** (the app matches it, with the version), **Old** (replaced or not used; on page 9 with the reason). The loose "status · Built" chips are folded into the names and kept on page 9. Page headers and the Archive's block headers are plain text above the groups, not groups, so they carry no status word.
4. **After a decision** the pick stays on its module page; the other options go to page 9 with the reason.
5. **The canvas edge:** everything stays within 60,000 px of the centre. A section taller than that is folded into two columns.
6. **The app is the truth for what's built** (E1): a screen that disagrees with the app is out of date, and a replaced one goes to page 9.
7. **Nothing is deleted** (E4) and nothing was restyled in this tidy-up.

## Words on screen
_Figma only; the app is unchanged._
| Where | Words |
| --- | --- |
| Page names | "0 · Start here", "1 · Foundations", "2 · Kit", "3 · Home and tools", "4 · Journal", "5 · Calendar", "6 · References", "9 · Archive" |
| Page 0 | "Start here · how this file works (19 Dec)": the pages, the four status words, the rules above, "Open right now: Nothing open (19 Dec). Next: the Kit on page 2.", and how to add a design |
| Page 2 | "Exploring · Kit, part 2 · the frame at each level, the top bar, shared parts, a blank module (to build)" (empty) and "Built · Kit seed · Home pieces copied from the code (17 Dec)" |
| Page 9 | "Archived · 16–30 Nov" and "Archived · 14–16 Nov" headers, each with one line saying what's there |

## Where everything went
- **0 · Start here:** the new "Start here" frame and the "Note for Claude" sticky. The 16 Nov "Read me" and the 21 Nov cover → page 9.
- **1 · Foundations:** "Built · Foundations v1 (16 Nov) · the code wins" and the dotted grid motif. The 16 Nov component spec cards and the layout rules (with the old level and close options, built since) → page 9.
- **2 · Kit:** the empty kit section and the hover list's Home pieces (copied from the code, 17 Dec). The November Home widgets and Journal controls → page 9 as "Old parts … before the kit".
- **3 · Home and tools:** Built 1.16.0 hover list; Built 1.5.0 Hide · Quiet · Overlay (both rounds, from the old Decide page); dark mode, R4c+, R4c, R3 Sheet, Dock and menu, Home B, Home, R2 skins and buttons (19–20 Nov); Focus card round 2, Main clock (17 Nov); Picked · Focus module v2 (17 Nov).
- **4 · Journal:** the 28–30 Nov boards, each with its version (1.2.0 Close the day … 1.4.0 repeating tasks); "Picked D · Line panel". The repeating-tasks mock → page 9.
- **5 · Calendar:** the four 9 Dec sections (1.6.1 + 1.7.0, 1.8.0). Calendar v1 and v2 (17 Nov) and the old Flows placeholder → page 9.
- **6 · References:** unchanged.
- **9 · Archive:** two blocks, newest at the top: 16–30 Nov (the first full flow v3, the interaction map, the first Calendar and Focus designs, old covers, the status chips) and 14–16 Nov (first directions, brainstorm ideas folded into two columns, the first design system and parts). Its extent is now x 0–48,740, y −60,000 to +23,321.

## Out of scope
- The kit itself (G9 part 2, its own chat): the frame at each level, the top bar, the parts, white on sky.
- Restyling anything, or splitting the old flow v3 into module pages (it's history; the app wins).

## How it's checked
- A script listed every page's groups after the moves: no two groups overlap on any page, and every page's extent sits inside ±60,000 (the Archive runs from −60,000 to +23,321).
- A picture of a page header (Jost and Nunito render).
- Chiesa looks through the file in Figma.

## Decisions
- 19 Dec 14.52: no Figma Pro and an unreliable bridge; Claude's own design canvas was offered and declined (15.11: "i would still like use figma").
- 19 Dec 15.11: keep Figma, clean it up through the bridge, archive instead of deleting, merge and compact; research good practice and write structure rules (this page, decision 0022).
- 19 Dec 21.41: pages aren't limited in Drafts, so new modules get new pages (a "file per big module" idea was dropped).
- 19 Dec 15.11: plan B (one page per module) on the 8 existing pages, done on Chiesa's "Go"; the bridge restarted with scripts on (20.21).
