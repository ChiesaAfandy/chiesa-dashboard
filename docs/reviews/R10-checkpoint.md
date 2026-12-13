# R10 · Checkpoint review at 1.5.7

_4 Dec 2026, app 1.5.7 (commit dd23773, tags `v1.5.7` and `checkpoint-2026-12-04`). Built from git (69 commits), the CHANGELOG, the build log and the reports, not from memory. **Status: decided 5 Dec** (§6). `07` holds the result._

## 0. In one page
- **Where we are:** the Journal core is feature complete and in daily use. The interaction round is closed: Full · Compact · Hidden, click effects, and toggles. **Every report is closed:** 76 since 19 Nov, none open. The app has gone from 1.1.0 to 1.5.7 in two weeks, and the tests from 139 to 212.
- **What went wrong:** the docs fell 1–2 weeks behind the app. `06` stopped at 21 Nov, and `02` described 1.2.0. `07` turned into a history log, and on 4 Dec it misled a session into offering finished work as "next". Fixed today, with a mechanism so it can't recur quietly (compass §12, `tools/doc-check.cjs`).
- **What's next (my pick):** **Calendar feeds**, the first new module since v1. It meets the original need, one calendar for everything, and it's the first real test of the module contract from outside the Journal. Start with one Google calendar read through its private iCal address: read-only, no sign-in, nothing sent anywhere.

## 1. Built since R9 (29 Nov → 4 Dec)
| Version | What | Why |
|---|---|---|
| 1.2.5–1.2.9 | Month as a record, Future by quarter, Someday, Routines, the pages working together | R9: the method's collections, walked through together |
| 1.3.0 | Close the week | the method's weekly reflection |
| 1.3.1 | Rule R-clear, 32 px targets, the line panel (option D) | R-visible had cluttered the line |
| 1.4.0 | Repeating tasks, the second synergy check, moods on the Month page | duties on a longer rhythm (wages, a service) |
| 1.4.1–1.4.2 | Reports 30 Nov – 1 Dec; one Journal box, How it felt | the same box meant two things |
| 1.5.0–1.5.1 | Full · Compact · Hidden; Compact as a reading room; no hover rows | "fighting the interactions" |
| 1.5.2 | Videos behind keep playing | the overlay counted as a cover |
| 1.5.3–1.5.4 | Click effects; Home cards that answer | presses felt dead |
| 1.5.5–1.5.7 | Quick clicks safe; cards, clock and pill toggle | spam-clicking closed the Focus card |

Also: the version rule (every delivery has its own number), Chiesa's reorganisation of the Journal (done), see-through Compact and Lock in Compact dropped, Finance moved to "later".

## 2. What we learned
1. **Docs drift when updating depends on remembering.** Each delivery updated the CHANGELOG and the build log, which have a fixed habit. The explaining docs (`02`–`05`) only got updated when someone thought of it. Fix: every doc says which version it matches, and a check fails the delivery until all of them do.
2. **A summary is not a source.** After a long chat is compacted, Claude's picture of "what's next" can be days old. Fix: git and the CHANGELOG are the record (compass §1). `07` holds only the present.
3. **Rules beat screens, again.** "The clock toggles" became "what opens something toggles it". Built once, the pill and the cards followed for free (05 §5).
4. **Small numbered deliveries work.** Seven versions on 3 Dec, each tested by Chiesa on Windows. A problem is easy to place ("since 1.5.5").
5. **WebView2 isn't Chromium.** The occlusion bug (1.5.2) only existed on Windows. The browser preview can't prove Windows behaviour, so `08` gained the video, Compact and click-through checks. A full `08` run has never been recorded.
6. **Reports work as the loop.** 76 reports, all closed, most within a day. Keep it as the only intake.

## 3. Debt worth knowing about (05 §6)
- **B1:** raw font sizes and radii in older files, and **B2–B5:** local title tags, close buttons and top bars. These are fixed "when a file is touched anyway". Calendar feeds touches the Calendar's files, so its share gets done then.
- **A4:** "open a day" coded per place. Calendar feeds adds a third place that opens days, so make it one offer first (small, internal).
- **A2/A3:** the Focus engine in the core. Still parked: nothing else needs a timer.
- **Not debt, just unknown:** a full `08` release check at a checkpoint.

## 4. Revised plan
**Now:** nothing open. Use it daily, and report through Ctrl+Alt+/ as before.

**Next, in order (my proposal):**
1. **Calendar feeds (1.6.0):** one read-only Google calendar via its private iCal address.
   - Events appear on the clock ring, in the Calendar (all four pages) and in the pill.
   - They're cached for offline use and refreshed every 15 min.
   - Shown in their own colour and never written into the journal.
   - Before building: Figma for how outside events look next to journal events. The small A4 cleanup goes first.
2. **Notes:** a notes list and a plain editor in `Notes/`, linked to days with `[[date]]`, found by Search. This is where Someday's "collections" were meant to go (R9 §3).
3. **Collection:** what you watch, read and play, as one list with status chips.
4. **AI companion:** "what's on today?", "add this to tomorrow" through the command list, every action undoable. Depends on the local AI setup.
5. **Look:** your own wallpaper.
- **Waiting on a decision of yours:** Phone capture (needs sync; parked 30 Nov), Finance (later, three owners, sample data only).

**Each step:** discussion, then Figma, then build, then a minor version, the doc check, and Chiesa's Windows test. A checkpoint (tags, a snapshot, a review like this one) before each new module.

## 5. Questions for Chiesa (each with my pick)
1. **The order in §4:** keep it, or move something up? *My pick: keep it, Calendar feeds first.*
2. **Which calendar comes in first, and how?** *My pick: your main Google calendar through its private iCal address* (Google Calendar → Settings → your calendar → "Secret address in iCal format"). Read-only, no sign-in, works offline from a cache. Sign-in (OAuth) only if you later want to write events or have several accounts.
3. **R9's leftovers, keep or drop?** (a) a proper set of signs, (b) linking a task to a month target, (c) reminder times on the Calendar. *My pick: drop (b) and (c), since nobody has missed them in use. Keep (a) only if your reorganisation didn't already settle the signs.*
4. **A full Windows release check (`08`) at this checkpoint?** *My pick: yes, once, about 10 minutes. Then at every checkpoint.*

## 6. Decided (Chiesa, 5 Dec)
- **The order:** kept (Calendar feeds first, then Notes, Collection, AI companion, Look; Finance and phone capture wait).
- **Which calendar and how:** replanned when Calendar feeds starts.
- **R9's leftovers:** the bigger set of signs, not now; linking a task to a month target, dropped; reminder times on the Calendar, decided inside the Calendar feeds module.
- **The full Windows release check:** later, when Chiesa wants it (daily use covers most of it).
- **Also decided:** streamline the way of working first (scripts, flow checks in the repo, a skill); work sizes S / M / L; one chat per batch or feature, each ending by updating `07`.

## 7. Streamlining research (5 Dec) and what was taken
| Finding | Taken as |
|---|---|
| Written guidance is followed almost always; what must always happen belongs in a check or script (Claude Code best practices) | `deliver`, `land`, `seed`, `doc-check`, `npm run flows` refuse when something's wrong (D4) |
| Keep what loads every session short; procedures in skills that load when needed (best practices, cost guide, context engineering) | compass = rules only; the "dashboard" skill = procedures (D3) |
| Give Claude a pass/fail check and ask for evidence | 70 click-through checks in the repo; delivery prints the result lines |
| Fresh chats are cheap; long or resumed ones re-send everything, and the cache expires after about an hour | one chat per item, ending by updating `07` |
| Multi-session harness: a feature list with a status per item, a progress log, a start-up script, one feature per session, a quick test before new work (Anthropic) | `07` as the list; `BUILD-LOG` as the log; `seed` as the start-up; the session routine in the skill |
| Decision records: short, never edited, superseded (Nygard / Fowler) | the decision log in `06` (D2) |
| Now / Next / Later (Bastow) | the statuses in `07` (D1) |
| Four kinds of docs, kept apart (Diátaxis) | reference `02`–`05`, rules in the compass, how-to in the skill, explanation in `01` and the reviews |
| Spec first for bigger work, then build in a fresh session and review against it | M and L start with a spec (D5); a fresh reviewer at checkpoints (D6) |

Open items from this review: moved to `07` on 5 Dec.

**Sources:** [Best practices for Claude Code](https://code.claude.com/docs/en/best-practices.md) · [Manage costs (Claude Code)](https://code.claude.com/docs/en/costs) · [Maximizing your Claude Code sessions](https://claude.com/blog/maximizing-the-value-of-your-claude-code-sessions) · [The new rules of context engineering](https://claude.com/blog/the-new-rules-of-context-engineering-for-claude-5-generation-models) · [Effective harnesses for long-running agents](https://anthropic.com/engineering/effective-harnesses-for-long-running-agents) · [Agent Skills](https://www.anthropic.com/engineering/equipping-agents-for-the-real-world-with-agent-skills) · [Architecture Decision Record](https://www.martinfowler.com/bliki/ArchitectureDecisionRecord.html) · [Now-Next-Later roadmap](https://www.prodpad.com/glossary/now-next-later-roadmap/) · [Diátaxis](https://www.diataxis.fr/start-here/)
