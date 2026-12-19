# Next chat: the start messages

_Replaced at the end of every chat (compass §1): the brief for the next chat, and a draft for the one after it. Chiesa copies the first block into a new chat in the Claude project. The shape and the reasons behind it are in the "dashboard" skill §5. A brief says what the repo can't: the state since the last commit, what was decided in chat, the traps already found, and what "done" means. It points to sections; it never copies them._

## Next: G9 · The Figma kit
```
G9 · The Figma kit (07's Now, M). The shared parts in Figma, the page plan Chiesa picks (E4: pages repurposed, never deleted), white on sky in Blue Archive style (bold, never small, a thin deep-sky edge), checked for balance with the other screens before any code changes (foundation E3, E4, D4; decision 0019: before G4, whose frame and top bar are kit parts). This chat: an interview with picks, the drawings in Figma, a one-page spec of the picks. No code.

STATE (since the last commit; don't re-check):
- G7 · Dates and logs is 1.19.0 (pull request feature/dates-and-logs). Before anything: is it merged and released, and are 08 67–70 ticked (the Windows gate; 69 only if Chiesa was up between 04:00 and 07:00, 70 is done with Claude through the PC bridge: write D:\Dashboard\Journal\.dashboard\test-until with a time an hour ahead, try one thing in the installed app, read the events file)?
- A report said in chat on 19 Dec: Ctrl+K sometimes does nothing (07's first row in Next, S). It's its own chat; offer it before G9 if Chiesa prefers.
- The repo is public since 18 Dec (free Actions minutes); Chiesa switches it back to private after the minutes reset. Add nothing personal.
- Chiesa asked (18 Dec) for plain words and a picture when a pick is technical.
- At the end of every chat: the usage breakdown (explain-usage) and one line in the version's BUILD-LOG entry, or the pull request body when there's no version (compass §12, skill §5).

READ FIRST (only these, by section): docs/foundation.md E2–E4, D4 and G9's row in Part G; docs/03-design-system.md §11; the hover list's spec (docs/specs/2026-12-17-hover-list.md, its Figma part); Figma "Chiesa Dashboard Design" pages 3, 4, 9 and the hover list's drawing (HL · Hover list).

WHERE IT STARTS (confirm in Figma and the code): the decided screens are on page 3, open questions on page 4 (none), the archive on page 9. The shared parts in code are ui/ (ToolPanel, RitualPanel, ListRow, Tabs, TitleTag, LevelBar, CloseButton, HoverList) and kit/ (Popover, CaptureBox, DateDiamonds); tokens in ui/tokens.css, values in docs/03.

THE WORK: to be settled in the interview (likely: which parts make the kit and in what order; the page plan, repurposing pages; white on sky checked beside Home, a sheet and a full page; then the spec of the picks for G4).

DONE WHEN: Chiesa picks the kit's parts and the page plan in Figma; a spec in docs/specs/ records every pick and the words on screen; 07 and docs/next-chat.md updated (a docs pull request: no version).

KEEP IT SMALL: no code (G4 builds the frame from the kit); at most three options per question, each with a pick; nothing deleted in Figma (E4).

END: the reply gives the next brief from docs/next-chat.md.
```

## After that: Ctrl+K sometimes does nothing (draft; the G9 chat updates it)
```
Ctrl+K sometimes does nothing (07's Next, S; Chiesa's report 19 Dec: "the ctrl + k feels inconsistent", his reading: the press doesn't open or close it). A fix in an existing pattern: patch version.

STATE: G9's spec done (fill in). Open reports: check REPORTS.md.

READ FIRST: docs/foundation.md B6.6 and F (the keyboard); CHANGELOG 1.17.1 (Ctrl+K is a dashboard key, not a global one, Chiesa's pick 18 Dec); src/App.svelte onkeydown; the full page's capture bar (features/book/CaptureBar.svelte).

THE WORK: first say in one line what happened as read and ask when it could mean two things (compass §2.4); then find the cases where the dashboard doesn't get the key (another window has the keyboard, after a restart, typing in a field, a sheet or the full page in front), fix the rule everywhere it applies, a flow for each case.

DONE WHEN: npm run check and npm run flows pass; an 08 item for the Windows-only part.

END: the reply gives the next brief from docs/next-chat.md.
```
