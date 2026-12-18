# Next chat: the start messages

_Replaced at the end of every chat (compass §1): the brief for the next chat, and a draft for the one after it. Chiesa copies the first block into a new chat in the Claude project. The shape and the reasons behind it are in the "dashboard" skill §5. A brief says what the repo can't: the state since the last commit, what was decided in chat, the traps already found, and what "done" means. It points to sections; it never copies them._

## Next: G7 · Dates and logs
```
G7 · Dates and logs (07's Now, M). One dates service, and one event log in one shape that logs every action (never what was written), names a sheet's tab and the Focus card, and marks test and Claude sessions apart from Chiesa's own use (foundation B2.7, B2.9, B4.6; decision 0019: before G4 and the Focus rebuild, so the second usage report counts per page and only his use). An interview with picks and a one-page spec first (compass §2, M), then the build.

STATE (since the last commit; don't re-check):
- G6 · boot split is 1.18.0 (pull request feature/boot-split). Before anything: is it merged and released, and are 08 63–66 ticked (the Windows gate)?
- The repo is public since 18 Dec (free Actions minutes); Chiesa switches it back to private after the minutes reset. Add nothing personal.
- Open reports: check REPORTS.md.
- Chiesa asked (18 Dec) for plain words and a picture when a pick is technical: say what it means for him first, draw it, and take the technical calls yourself, writing them down in the spec.

READ FIRST (only these, by section): docs/foundation.md B2.7, B2.9, B4.6 and G7's row in Part G; docs/04-architecture.md §2, §6 and the view-log part; tools/pc/usage-report.cjs (what it reads).

WHERE IT STARTS (confirm in the code): since G6 the action log is state/commands.svelte.ts (startCommands, logAction, readLog, appendHistory) and the view log state/usage.svelte.ts; "today" is core/rules/time.ts (journalDate, addDays), which modules reach through the core/rules front door (78 imports), and core/dates.ts is the date spine.

THE WORK: to be settled in the interview (likely: a dates front door that is the one place for today/week start/formats; one event shape for both logs; a session mark for test and Claude runs; the usage report reading the new shape).

DONE WHEN: the spec is approved (or Chiesa waives it); npm run check and npm run flows pass after every commit; the usage report reads the new log; nothing looks different (npm run visual on main and the branch in the same folder, pixel compare: a second git worktree serves fonts differently, found in G6).

KEEP IT SMALL: the log never stores journal text; no new role or slot; guards.test's lists only shrink (code that moves carries its look-alike counts, G6).

WRITE-UP AND SHIP: the spec in docs/specs/; CHANGELOG, BUILD-LOG, 04, foundation B2.7/B2.9 "Checked by", npm run version -- minor, 07 (G7 leaves Now for 06; next is G9 · The Figma kit), docs/next-chat.md replaced; pull request, CI, independent review; Chiesa merges only after Claude says it's ready.

END: the reply gives the next brief from docs/next-chat.md.
```

## After that: G9 · The Figma kit (draft; the G7 chat updates it)
```
G9 · The Figma kit (07's first row in Next once G7 is merged, M). The shared parts in Figma, the page plan Chiesa picks (E4: pages repurposed, never deleted), white on sky in Blue Archive style checked for balance before the code changes (foundation E3, E4, D4; decision 0019: before G4, whose frame and top bar are kit parts).

STATE: G7 merged as 1.19.0 (fill in from 06); its 08 section ticked? Open reports: check REPORTS.md. An M with nothing built in code: Figma first, a spec of the picks.

READ FIRST: docs/foundation.md E2–E4, D4, G9's row; docs/03-design-system.md §11; Figma "Chiesa Dashboard Design" pages 3, 4, 9; the hover list's drawing (HL · Hover list).

THE WORK: to be settled in the interview.

DONE WHEN: Chiesa picks the kit and the page plan in Figma; the spec records them.

KEEP IT SMALL: no code; at most three options per question, each with a pick.

END: the reply gives the next brief from docs/next-chat.md.
```
