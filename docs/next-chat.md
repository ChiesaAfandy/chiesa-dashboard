# Next chat: the start messages

_Replaced at the end of every chat (compass §1): the brief for the next chat, and a draft for the one after it. Chiesa copies the first block into a new chat in the Claude project. The shape and the reasons behind it are in the "dashboard" skill §5. A brief says what the repo can't: the state since the last commit, what was decided in chat, the traps already found, and what "done" means. It points to sections; it never copies them._

## Next: module state reset
```
Module state reset (07's Now, S). This chat makes switching a module off and on start it clean (foundation C1.4), as one pull request and one patch version (1.17.3).

STATE (since the last commit; don't re-check):
- G3 · Actions is 1.17.0, the Ctrl+K fix 1.17.1 (both released 18 Dec), and the Ctrl+Alt+. fix 1.17.2 (pull request fix/capture-key-closes). Before any code: is 1.17.2 merged and released, and are 08 61–62 ticked (57–60 ✓ 18 Dec)? The Windows gate (compass §10.6): if not, stop and ask Chiesa to tick it; this fix doesn't hurt data or block use, so it can't go first.
- Open reports: check REPORTS.md. The repo went public on 18 Dec (free Actions minutes; Chiesa may switch it back to private after the minutes reset).

READ FIRST (only these, by section): docs/foundation.md C1.1, C1.4, C5 step 6; docs/reviews/R13-modularity-map.md, the G7 row; 07's Now row.

WHERE IT STARTS (confirm in the code):
- State kept in file-level variables that a module's setup doesn't reset: calendar/files.ts (files), calendar/next.svelte.ts (found, asked), calendar/outside/feeds.svelte.ts (outside, loading, dayStart), calendar/outside/native.ts (browserList), focus/state.svelte.ts (focusUi), journal/closeSide, monthSide, weekSide (summary) and evening.svelte.ts (found). G3 already removed the Calendar's stored page context (outside/write.ts).
- G3 added module-local stores that clear themselves: journal/parts/rows.ts (a row puts its facts in and takes them out as it mounts and unmounts) and parts/rowAsk.svelte.ts (cleared when the row takes it). Leave them; say so in the pull request.
- First, confirm what "off and on" means today: Settings → Modules asks for "Restart now", so in the installed app a restart already clears this. Say in one line who the reset protects (the test harness's repeated setups, as tests/actions-setup.ts sets every module up several times in one run, and the coming Focus swap in the Focus rebuild) before writing code.

THE WORK: each module's setup resets its own file-level state, in one place per module (a reset function the setup calls first). Nothing in the core names a module. Nothing looks different.

DONE WHEN: modules.test sets each module up twice (off, then on) and shows its state starts clean the second time; npm run check and npm run flows pass; no screen changes, so no screenshots.

KEEP IT SMALL: no new slot or role. Module-level stores that are the module's live data (outside.feeds read from disk) are reloaded, not dropped. A trap from G3: a $state store written from many rows' $effects reads stale inside one flush; a plain variable is fine where nothing draws it.

WRITE-UP AND SHIP: CHANGELOG, BUILD-LOG, npm run version -- patch, 07 (the reset leaves Now for 06; next is G6 · boot split, an M), docs/next-chat.md replaced; branch fix/module-reset; pull request, CI, independent review; Chiesa merges.

END: the reply gives the next brief from docs/next-chat.md.
```

## After that: G6 · boot split (draft; the reset chat updates it)
```
G6 · boot split (07's first row in Next once the reset is merged, M). This chat splits boot.svelte.ts into a small start-up file and separate services (foundation B1.3; the 13 Dec audit's M3), as one pull request and one minor version.

STATE: the module state reset merged as 1.17.1 (fill in from 06); its 08 section ticked? (the Windows gate). Open reports: check REPORTS.md. An M changes no habits, so no research (compass §2.3); it needs a short spec from an interview first (compass §2, M), unless Chiesa says the split is plain enough to build from the foundation's rule.

READ FIRST: docs/foundation.md B1.3, B2 (the services list), G6's row in Part G; docs/04-architecture.md §2 and §4; guards.test's "B1.3 · modules enter the core only by its front doors".

WHERE IT STARTS (confirm in the code): boot.svelte.ts (~730 lines: the page context, the role board, loading modules, the clock, the vault, rituals' timing, backups, updates, Tauri listeners); G3 added ctx.openSettings there and coreTools(pageCtx).

THE WORK: to be settled in the interview (which services, in what order, one commit each with the app working).

DONE WHEN: npm run check and npm run flows pass; guards.test's lists only shrink (boot's module names among them); nothing looks different.

KEEP IT SMALL: no behaviour change; no new role or slot.

END: the reply gives the next brief from docs/next-chat.md.
```
