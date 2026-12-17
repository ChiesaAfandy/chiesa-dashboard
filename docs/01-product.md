# 01 · Product: why, what, and the principles

_The why and the principles are from 18 Nov and haven't changed. Sources: Reset Canvas, One Real Day, Journal System, Master Plan (all in the archive), and the decisions since._

## Why it exists
- **The bullet journal works, but the book got opened less and less.** The device is always open, so the journal moves there.
- **Life was scattered across apps** that things went into and never came out of. One central place instead.
- **Productivity-system paralysis:** wanting the perfect system instead of acting. Building this one, properly, ends the search.
- **The real enemy is abandonment, not missing features.** Success = still opening it every day three months from now, days logged (even after gaps), and trusting it with the data.
- The deeper reason for journaling: record the days, plan the future, be proud of it, reflect and learn. Organizing is fun, but it must not feel like a chore.

## What it is
- **A dashboard on the right monitor** (1920 × 1080, the screen next to the main 2K monitor), always open. Standalone window, or an **overlay** that floats over Chill with You or anything else (see-through, clicks pass through empty space, never steals the keyboard).
- **The journal is the heart:** Today (Top 3 + log), Timeline, Day, Month, Future, Someday, Routines, and the rituals Close the day, Close the week, Start the month and Quiet days.
- **Around it, modules:**
  - **Calendar:** the reference point (R11, 9 Dec): the date spine made visible, outside calendars (Outlook, Google, holidays) read-only beside it and never mixed into the journal, and the Activity log of everything done in the app.
  - **Focus:** Pomodoro, timer, stopwatch.
  - **Tools:** Capture from anywhere, Search, Settings.
  - **Later:** Collection, Notes, Finance, phone capture, an AI companion.
- **Plain files:** every line is Markdown in a folder Obsidian opens. If the app dies, the journal doesn't.
- **A calm, game-like home:** Blue Archive, Stella Sora, Voez and Chill with You are the visual references. Clean scene, detail behind a tap.

## What it must never become
- Another tool that's exciting for two weeks and then abandoned.
- Notion: a walled garden, or a system that takes more upkeep than living.
- Cluttered: widgets everywhere (the problem with the earlier "Alpha" prototype and the ChatGPT mockups).
- A project that never ships because it's always being redesigned.

## Principles (every decision is checked against these)
1. **The lazy-day test:** a feature must make you open the app on a lazy day, or make it easier when tired. Otherwise it waits in the parking lot.
2. **Capture first:** getting something in takes seconds, from anywhere (Ctrl+Alt+.).
3. **Nothing silently disappears:** tasks are crossed out, not deleted; moving keeps the original; there is no delete, only archive (with Undo); a missed day resets nothing.
4. **The data is yours:** Markdown files, readable in Obsidian (sync with the home server is parked; the Pocket Journal covers the phone).
5. **Calm by default, fun on purpose:** motion only answers an action; colour only when something needs you.
6. **No punishing streaks:** coming back after a gap is easy and guilt-free (Quiet days, Welcome back).
7. **Evening is the ritual, mornings need nothing.** Close the day reviews today and sets up tomorrow.
8. **Left-heavy:** daily things sit on the left of the right monitor, nearest the main monitor (looking further right strains the neck).
9. **Design before building:** Figma decides what's new; once it's built, the code is the truth and Figma mirrors it (17 Dec; foundation E1–E2).
10. **Small working steps:** each step works on its own before the next one.

## The journal system (the rules of the journal)
| Mark | Means | In the file |
|---|---|---|
| ◇ task | to do | `- [ ] text` |
| ◆ done | done (ticked mark, words stay readable, no strike) | `- [x] text @16.10` |
| › moved | migrated to another day; the original stays | `- [>] text → [[2026-11-18]]` |
| ‹ scheduled | sent to Month / Future / Someday | `- [<] text → [[2026-12]]` |
| ✕ ~~cancelled~~ | no longer relevant, stays visible (the only struck line) | `- [-] text` |
| ○ event | has a time | `- (o) 19.00 text` |
| – note | a thought | `- text` |
| = mood | how a moment feels (own addition) | `- = text` |
| ◷ focus | a Focus session, written by the app under its task | `  - ◷ 25 min focus 18.20–18.45` |
| ① ② ③ | priority rank, any number, marked in place (own version of BuJo's `*`) | `- [ ] *2 text` |

**Collections:** Daily log (with priorities in place and a Journal box) · Timeline (the day in time order) · Month (the month as a record, Focus and Targets, the month's tasks) · Week reviews · Future (by quarter; targets and lines per month) · Someday (ideas by tag: Plan it, Let go) · Routines (daily reminders, habits, repeating tasks) · Intentions (a list in Settings; one shows on Home each day, one is the month's Focus).

**Rituals** (book spreads, nothing written until the button): Close the day (evening: today → Journal → how it felt → still open → tomorrow) · Close the week (Sunday evening: the week, toward / away, left open, targets, missed habits, the week ahead) · Start the month (last month, still open, the Future log, repeating tasks, focus, targets, habits, "still wanted?") · Quiet days / Welcome back (after blank days: one optional line per day, or skip). Details: 02 §5.

## Tags: life areas
FX = FXMedia · Wo = wedding organizer · Tm = Tomodachi · Fnb = food business · Me = personal (the default). Tags are managed in Settings; renaming never rewrites files.

## Out of v1 on purpose (see the parking lot in 07)
Game layer (XP, levels, rewards), the gacha dailies tracker (no longer playing gacha games), email-calendar feeds, phone app, finance, notes library / PARA, wallpaper, sync with the home server. (Dark mode was built on 20 Nov.)
