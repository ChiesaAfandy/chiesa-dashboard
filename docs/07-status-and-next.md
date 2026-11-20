# 07 · Status and next steps (18 Nov 2026)

## Where it stands
**Latest checkpoint, 19 Nov 2026:** `tools/snapshots/2026-11-19-checkpoint-v2.tgz` (everything except build folders, `references/` and `experiments/`), plus git commit `331fd69` tagged `checkpoint-2026-11-19`. The 18 Nov one (`…-checkpoint-v1.tgz`) is still there. To go back: unpack it over the project folder, or `git checkout checkpoint-2026-11-19`.

| Area | State |
|---|---|
| v1 (Phases 0–5) | built 16–17 Nov |
| Revisions (modules, Calendar v2, Focus v2, clock, two sides, layout rules) | built 17 Nov |
| Hand tests on Windows | Phases 0–2 passed; **Phase 3b, the Full page, Phases 4, 5a and 5b, and the revisions are still waiting** for a real-use check |
| Installer / v1.0 | built into the code, **not yet made and installed** (steps below) |
| Sync with the home server | postponed until after v1 (the daily backup zip is the only safety net until then) |
| Dark mode, wallpaper | after v1 |
| Figma | decided screens 001–134 on page 1; Focus card round 2 on page 4 (option A built) |

## Next, in order
**19 Nov: superseded by the restructure plan in `08-review.md` §5 (R0–R6), after Chiesa's decisions D1–D4.** The list below is kept for reference.

1. **Small guards (about half a day, optional but recommended):**
   - **Checks:** add the three checks (style, view-write, words) with today's cases listed as known.
   - **Verbs:** modules use the verbs instead of writing `ctx.view` (05 §6 A1).
   - **Ranks:** one pill rank table in the core (A5).
2. **Make v1.0 (15 minutes):**
   1. Stop `npm run tauri dev`.
   2. Run `npm run tauri build`.
   3. Run `src-tauri\target\release\bundle\nsis\Chiesa Dashboard_1.0.0_x64-setup.exe` and pick `D:\Dashboard data` when asked.
   4. Turn on Settings → This PC → Start with Windows.
   5. From now on use the installed app; keep `tauri dev` for trying changes.
   6. `git tag v1.0`.
3. **Before relying on it:**
   - Settings → Daily backup shows today's date.
   - Settings → Modules: the modules you want are on.
4. **Phase 6: live with it (2–3 weeks):**
   - Press **Ctrl+Alt+/** for every annoyance, bug or idea: it saves a line + screenshot to `feedback/REPORTS.md`. (A phone note for things away from the PC.)
   - Fix bugs only. No new features, no redesigns.
   - Batch feedback into one session instead of many small ones.
5. **Review session:** say "go through the reports": Claude reads `feedback/REPORTS.md` and the shots, fixes, and ticks each `- [ ]`; decide what to cut, what to polish, and which module comes next.

## Open items (known, not urgent)
- **Design:** unify the Journal panel's top bar with Calendar/Focus (level control left, Close right). Draw it in Figma first.
- **Words:** "Open full page ›" in the Journal panel head should become "Full page ›".
- **Focus:** the engine still lives in the core (05 §6 A2). It works; move it when another module needs a timer.
- **Calendar:** peeks are 500 tall (they shrink to fit); "open a day" goes through the Journal directly (A4).
- **Tokens:** raw values in the code; clean up per module at its next redesign (B1).
- **Code comments that point to old file names:** `tokens.css` says its source is `10-design-system.md` (now `docs/03-design-system.md`); `FocusCard.svelte` says the strip sits "under the Today card" (it now docks above the clock).
- **`app/docs/HOME-LAYOUT.md` and `app/docs/RULEBOOK.md`** now just point to `docs/05-rules.md`.
- **Cleanup:** `_to_delete/` holds old code files from the module restructure; safe to delete by hand.
- **Open questions from the start** that are still open: the "gameplay" of a productivity app (after real use); which email calendars to unify (the Calendar module, later); whether Chill with You's hide-UI also hides its pomodoro.

## Parking lot (after v1 and Phase 6)
**Modules, roughly in order:**
| # | Module | First small version |
|---|---|---|
| 1 | Calendar feeds (email accounts) | one read-only feed on the clock ring and in the Calendar |
| 2 | Notes | a notes list and a plain editor in `Notes/`, linked to days with `[[date]]`, found by Search |
| 3 | Phone capture (Android) | capture only, writing to today's file (needs sync first) |
| 4 | Collection | what you watch, read and play: one list with status chips |
| 5 | Finance | spending, installments, debts; due dates on the calendar |
| 6 | AI companion | "what's on today?" / "add this to tomorrow" through commands, every action undoable; local model (see the local-AI plans) |
| 7 | Look and play | dark mode, wallpaper, your own visual pass, distinct dock icons |

**Ideas kept:**
- **Game layer** (XP, levels, rewards, a scene that reacts to the day), designed from real use.
- **Gacha dailies tracker** (only if you play again).
- **Ambience / music player.**
- **PARA** as a section inside the menu.
- **Intention page** (all 8 intentions).
- **A Focus session lighting up its task** in the Journal (needs them on different sides).
- **Year review ritual.**
- **Inspiration / explore signifiers** (! / 👁).
- **Sync:** Syncthing over Tailscale to the home server, versioning on, conflict files parked in `.dashboard/conflicts/`, a sync status chip.

**Design archive:** Figma "9 · Archive" holds each explored idea with why it was set aside and when to revisit it.
