# Next chat: the start messages

_Replaced at the end of every chat (compass §1): the brief for the next chat, and a draft for the one after it. Chiesa copies the first block into a new chat in the Claude project. The shape and the reasons behind it are in the "dashboard" skill §5. A brief says what the repo can't: the state since the last commit, what was decided in chat, the traps already found, and what "done" means. It points to sections; it never copies them._

## Next: G3 · Actions, the build
```
G3 · Actions: the build (07's Now, M). This chat builds the spec specs/2026-12-18-actions.md as one pull request and one minor version (1.17.0). The interview is closed: build what the spec says, and don't reopen its picks.

STATE (since the last commit; don't re-check):
- PR #34 (the spec, decision 0020) is merged. The Windows gate is clear: 1.16.0's 08 items 54–56 were ticked by Chiesa on 18 Dec.
- Open reports: 0.

READ FIRST (only these, by section; the skill, CLAUDE.md, the compass and 07 load as usual):
- docs/specs/2026-12-18-actions.md, all of it. It's the definition of done, and its "Decisions" lists the 9 review findings already fixed on the page.
- docs/foundation.md: B3.4, B4 (B4.1–B4.6), C4.1, C6.1.
- docs/decisions/0014-right-click-item-actions.md and 0020-modules-bring-their-actions.md.

WHERE IT STARTS (confirm in the code; if the code and the spec disagree, the code is what's true today, so stop and tell Chiesa in one line before changing a behaviour the spec didn't plan):
- core/commandList.ts (the shape, REFERENCE_KEYS, clashes); features/shell/commands.svelte.ts (the one list, with the five module actions in four groups written by the core); ui/contextItems.ts (offerMenu/takeMenu); features/shell/ContextMenu.svelte; features/tools/ShortcutsPanel.svelte (Help) and SearchPanel.svelte (Ctrl+K; the hard-coded first rows); modules/journal/parts/JournalRow.svelte (a line's items and keys) and selected.svelte.ts; modules/calendar/outside/write.ts; core/roles.ts (outside-calendars, temporary, CONTRACT); features/tools/settingsJump.svelte.ts.
- Before changing anything: snapshot today's right-click list for a line in each state (open task, done, moved, Someday, in Top 3), so the new list can be checked against it (the spec's "How it's checked").

THE WORK (one commit each, in this order, with the app working after each):
1. The shape (ActionDef, ITEM_KINDS, label, group), the actions slot, pointAt/selectItem, ctx.openSettings; the core's own actions through the slot. Nothing moves yet.
2. Focus, the Calendar's three, Close the day move into their modules. The outside-calendars role and the temporary flag go, and CONTRACT becomes 2.
3. A line's items and an outside event's item move into the list (the one move action, the row store). offerMenu goes.
4. Ctrl+K: "The selected line" (a copy taken on open, Home only) and Search's first rows from `first`.
5. Help: the module groups, "On a line", "On an outside event", "Between lines".
6. Tests and guards (the key rules with their two exceptions, built from every module set up), then the docs the spec lists.

DONE WHEN (show each as evidence: the command and its result lines, the screenshots):
- npm run check and npm run flows pass, including the new flows the spec lists and the runs with the Calendar off and Focus off.
- npm run visual -- --only home,help,search,palette,context-menu --audit (scenes are one comma-separated value; the spec's "home help search" was a slip): the right-click menu identical; Help and Ctrl+K changed only as the spec's "Words on screen" says; no new A–E findings. Before and after screenshots go in the pull request.
- guards.test: commands.svelte.ts and SearchPanel.svelte leave MODULE_NAMES_TODAY; no offerMenu left.
- Every row of the spec's "How it's checked" is met or answered in the pull request.

KEEP IT SMALL: no new action, key or word beyond the spec. Keys stay wired where they are. G3 doesn't add the action log (G7). Don't tidy code the spec doesn't touch.

WRITE-UP AND SHIP: CHANGELOG, BUILD-LOG, npm run version -- minor, the spec's docs list, a new 08 section (as the spec says), 07 (G3 leaves Now for 06; next is the module state reset, an S), docs/next-chat.md replaced. Branch feature/actions, pull request, CI green, an independent reviewer checks the diff against the spec ("gaps that affect correctness, skip style"), every finding fixed or answered. Chiesa merges.

END: the reply gives the next brief from docs/next-chat.md.
```

## After that: module state reset (draft; the G3 chat updates it)
```
Module state reset (07's first row in Next once G3 is merged, S). This chat makes switching a module off and on start it clean (foundation C1.4), as one pull request and one patch version.

STATE: G3 · Actions merged as 1.17.0 (fill in from 06); its 08 section ticked? (the Windows gate, compass §10.6: if not, stop before any code and ask Chiesa to tick it; this fix doesn't hurt data or block use, so it can't go first). Open reports: check REPORTS.md.

READ FIRST: docs/foundation.md C1.1, C1.4, C5 step 6; docs/reviews/R13-modularity-map.md, the G7 row; 07's row.

WHERE IT STARTS (confirm in the code; G3 may have moved some of it):
- State kept in file-level variables that a module's setup doesn't reset: calendar/files.ts (files), calendar/next.svelte.ts (found, asked), calendar/outside/feeds.svelte.ts (outside, loading, dayStart), calendar/outside/native.ts (browserList), calendar/outside/write.ts (ctx; G3 may have removed it), focus/state.svelte.ts (focusUi), journal/closeSide, monthSide, weekSide (summary) and evening.svelte.ts (found).
- First, confirm what "off and on" means today: Settings → Modules asks for "Restart now", so in the installed app a restart already clears this. Say in one line who the reset protects (the test harness's repeated setups, and the coming Focus swap in the Focus rebuild) before writing code.

THE WORK: each module's setup resets its own file-level state, in one place per module (a reset function the setup calls first). Nothing in the core names a module. Nothing looks different.

DONE WHEN: modules.test sets each module up twice (off, then on) and shows its state starts clean the second time; npm run check and npm run flows pass; no screen changes, so no screenshots.

KEEP IT SMALL: no new slot or role. Module-level stores that are the module's live data (outside.feeds read from disk) are reloaded, not dropped.

WRITE-UP AND SHIP: CHANGELOG, BUILD-LOG, npm run version -- patch, 07, docs/next-chat.md replaced; branch fix/module-reset; pull request, CI, independent review; Chiesa merges.

END: the reply gives the next brief from docs/next-chat.md.
```
