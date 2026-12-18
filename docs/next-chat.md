# Next chat: the start messages

_Replaced at the end of every chat (compass §1): the brief for the next chat, and a draft for the one after it. Chiesa copies the first block into a new chat in the Claude project. The shape and the reasons behind it are in the "dashboard" skill §5. A brief says what the repo can't: the state since the last commit, what was decided in chat, the traps already found, and what "done" means. It points to sections; it never copies them._

## Next: G6 · boot split
```
G6 · boot split (07's Now, M). This chat settles how boot.svelte.ts splits into a small start-up file and separate services (foundation B1.3; the 13 Dec audit's M3): an interview with picks and a one-page spec first (compass §2, M), then the build in a fresh chat, one minor version (1.18.0).

STATE (since the last commit; don't re-check):
- The module state reset is 1.17.3 (pull request fix/module-reset). Before anything: is it merged and released? It adds nothing to 08 (the installed app already restarts after Settings → Modules), so the Windows gate is 08 57–62, all ✓ 18 Dec.
- The repo is public since 18 Dec (free Actions minutes); Chiesa switches it back to private after the minutes reset. Add nothing personal.
- Open reports: check REPORTS.md.
- An M changes no habits, so no research (compass §2.3). Nothing should look different, so no Figma; the spec is mostly the list of services and the order of the commits. If Chiesa says the split is plain enough to build from the foundation's rule, the spec can be short and the build can follow in this chat.

READ FIRST (only these, by section): docs/foundation.md B1.3, B2 (the services list), G6's row in Part G; docs/04-architecture.md §2 and §4; guards.test's "B1.3 · modules enter the core only by its front doors" and B1.2's list (boot's module names).

WHERE IT STARTS (confirm in the code): boot.svelte.ts (~730 lines: the page context, the role board, loading modules, the clock, the vault, rituals' timing, backups, updates, Tauri listeners); G3 added ctx.openSettings there and coreTools(pageCtx). 1.17.3 put each module's reset inside the module (modules/<id>/reset.ts), so the split moves no module state.

THE WORK: to be settled in the interview: which services leave boot (each with its file in core/ or state/), in what order, one commit each with the app working.

DONE WHEN: the spec is approved (or Chiesa waives it), then npm run check and npm run flows pass after every commit; guards.test's lists only shrink; nothing looks different (npm run visual on home and settings, pixel compare against main).

KEEP IT SMALL: no behaviour change; no new role or slot. Traps from G3: a $state store written from many rows' $effects reads stale inside one flush; a deep $state wraps objects in proxies so identity checks fail.

WRITE-UP AND SHIP: the spec in docs/specs/; then CHANGELOG, BUILD-LOG, 04 §2 and §4, npm run version -- minor, 07 (G6 leaves Now for 06; next is G7 · Dates and logs, an M), docs/next-chat.md replaced; pull request, CI, independent review; Chiesa merges only after Claude says it's ready.

END: the reply gives the next brief from docs/next-chat.md.
```

## After that: G7 · Dates and logs (draft; the G6 chat updates it)
```
G7 · Dates and logs (07's first row in Next once G6 is merged, M). One dates service and one event log in one shape that logs every action (never what was written), names a sheet's tab and the Focus card, and marks test and Claude sessions apart from Chiesa's own use (foundation B2.7, B2.9, B4.6; decision 0019: before G4 and the Focus rebuild, so the second usage report counts per page and only his use).

STATE: G6 merged as 1.18.0 (fill in from 06); its 08 section ticked? (the Windows gate). Open reports: check REPORTS.md. An M: an interview with picks and a spec first.

READ FIRST: docs/foundation.md B2.7, B2.9, B4.6, G7's row in Part G; tools/pc/usage-report.cjs (what it reads); 04's view-log section.

WHERE IT STARTS (confirm in the code): the view log (1.12.0) and the action log; core/rules/time.ts and the date helpers spread over modules.

THE WORK: to be settled in the interview.

DONE WHEN: npm run check and npm run flows pass; the usage report reads the new log; nothing looks different.

KEEP IT SMALL: the log never stores journal text; no new role.

END: the reply gives the next brief from docs/next-chat.md.
```
