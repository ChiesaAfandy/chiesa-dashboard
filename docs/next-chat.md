# Next chat: the start messages

_Replaced at the end of every chat (compass §1): the brief for the next chat, and a draft for the one after it. Chiesa copies the first block into a new chat in the Claude project. The shape and the reasons behind it are in the "dashboard" skill §5. A brief says what the repo can't: the state since the last commit, what was decided in chat, the traps already found, and what "done" means. It points to sections; it never copies them._

## Next: G9 part 2 · The Figma kit
```
G9 part 2 · The Figma kit (07's Now, M). On page "2 · Kit" of "Chiesa Dashboard Design": the frame at each of the four levels (card, small sheet, half page, full page), the top bar, the shared parts and a blank module template, copied from the code, so G4 (one frame) can be designed from real parts. White on sky in Blue Archive style (bold, never small, a thin deep-sky edge), checked beside Home, a sheet and a full page for balance (foundation E3, D4; decision 0019). This chat: an interview with picks (which parts, in what order), the kit drawn in Figma, a one-page spec. No code.

STATE (since the last commit; don't re-check):
- G9 part 1 is done (19 Dec, docs pull request docs/figma-tidy, decision 0022): the file is one page per module, groups named "Status · what · (date)", old work on page 9; the rules are on page 0 · Start here and in docs/specs/2026-12-19-figma-tidy.md.
- Work through the Figma bridge with scripts on (foundation E7). If run_script says it's off, an older bridge holds Figma: Chiesa quits Claude fully (or restarts the PC) and reruns the plugin. The Figma connector allows 20 calls a month on the free plan: don't spend it. get_node on a whole page is too big (20 MB); read with a short run_script that returns names, ids and bounds.
- The file is in Drafts: pages aren't limited, but the kit lives on page 2. Keep everything within 60,000 px of the centre.
- Fonts in the file: Jost (headings) and Nunito (text) load in scripts.
- Ctrl+K sometimes does nothing: 07's first row in Next (S), its own chat.
- The repo is public since 18 Dec: add nothing personal.
- Plain words and a picture for every pick (Chiesa 18 Dec); at the end, the usage line in the pull request body.

READ FIRST (only these, by section): docs/foundation.md E1–E7 and D4; docs/03-design-system.md §2–§7 (the values) and §11; the hover list's spec (docs/specs/2026-12-17-hover-list.md, its Figma part); src/ui/tokens.css; the part list in src/ui/ and src/kit/.

WHERE IT STARTS (confirm in Figma): page 2 · Kit holds an empty section "Exploring · Kit, part 2 …" and "Built · Kit seed · Home pieces copied from the code (17 Dec)". The shared parts in code are ui/ (ToolPanel, RitualPanel, ListRow, Tabs, TitleTag, LevelBar, CloseButton, HoverList) and kit/ (Popover, CaptureBox, DateDiamonds).

THE WORK: settled in the interview (likely: Figma variables from tokens.css, the frame at each level, the top bar, the parts in their states in one row each, a blank module template, then white on sky beside Home, a sheet and a full page).

DONE WHEN: Chiesa picks the kit's parts and sees them on page 2; a spec in docs/specs/ records the picks and the words; 07 (G9 done, G4 is Now) and docs/next-chat.md updated in a docs pull request (no version).

KEEP IT SMALL: no code (G4 builds the frame from the kit); at most three options per question, each with a pick; nothing deleted in Figma (E4).

END: the reply gives the next brief from docs/next-chat.md.
```

## After that: Ctrl+K sometimes does nothing (draft; the G9 part 2 chat updates it)
```
Ctrl+K sometimes does nothing (07's Next, S; Chiesa's report 19 Dec: "the ctrl + k feels inconsistent", his reading: the press doesn't open or close it). A fix in an existing pattern: patch version.

STATE: G9 done (fill in). Open reports: check REPORTS.md.

READ FIRST: docs/foundation.md B6.6 and F (the keyboard); CHANGELOG 1.17.1 (Ctrl+K is a dashboard key, not a global one, Chiesa's pick 18 Dec); src/App.svelte onkeydown; the full page's capture bar (features/book/CaptureBar.svelte).

THE WORK: first say in one line what happened as read and ask when it could mean two things (compass §2.4); then find the cases where the dashboard doesn't get the key (another window has the keyboard, after a restart, typing in a field, a sheet or the full page in front), fix the rule everywhere it applies, a flow for each case.

DONE WHEN: npm run check and npm run flows pass; an 08 item for the Windows-only part.

END: the reply gives the next brief from docs/next-chat.md.
```
