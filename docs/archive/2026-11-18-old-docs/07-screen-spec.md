# Screen Spec + User Flows (v1)
Status: **CONFIRMED** 2026-11-12 (open questions answered) · Source: `04b-journal-system.md`, decisions log, `prototype/prototype-v2.html`.
This is the contract the real app is built from. If something here is wrong, fix it here first, then in code.
> **Update 2026-11-15:** the flow and navigation were redesigned. See `09-flow-and-mechanics.md` (Home widgets → Peek → the Book). Where the two differ, 09 wins; the journal rules, saving, modes and shortcuts here still apply.


---
## 0. Global behavior

**Modes**
- **Standalone:** normal app window on the right monitor, own background (color or my image).
- **Overlay:** transparent, always on top, click-through on empty areas; only windows/widgets are drawn.
- Switch mode from Settings or tray icon. The app remembers the last mode.

**Windows (every container)**
- Drag by header; position remembered per mode.
- `–` minimizes to a one-line summary; `✕` hides; the dock reopens it.
- Opening an already-open window brings it to front (no duplicates).
- Motion: soft pop on open, X draws itself on done. No screen-change transitions. "Reduce motion" setting turns all off.

**Shortcuts**
| Key | Action |
|---|---|
| `Ctrl+.` | Capture (works even when the app is not focused) |
| `Ctrl+K` | Quick jump / search |
| `Esc` | Close the topmost popup / overlay |
| `Enter` | Save the line being typed |
Global hotkey must not clash with Claude (`Ctrl+Alt+Space` is taken). Final keys configurable.

**Theme:** Light / Dark / Auto (light 06:00-18:00). Visual baseline: `visual/my-style.json`.

**Saving:** every change saves immediately. The dock shows "Saved hh:mm". Sync status to the home server shown there too.

**Day boundary:** a "day" ends at **01:00**, not midnight (I often journal after midnight). Configurable.

---
## 1. Screens

Format: **Purpose · Shows · Actions · States**

### 1.1 Home (the lobby)
- **Purpose:** see today at a glance; launch everything else.
- **Shows:** Today card, Daily Log (open or minimized), optional clock widget, dock, capture bar, save status.
- **Actions:** open any collection from the dock; capture; Close day.
- **States:** first launch → welcome note + "write your first line"; normal; Close day button gets a red dot after 21:00 if the day isn't closed.

### 1.2 Today card
- **Purpose:** the two things that matter today: top items and daily routines.
- **Shows:** Top 3 (ranked, done state), routines due today (check), summary line `★ 1/3 · routines 2/4 · next: …`.
- **Actions:** mark a top item done; check a routine; click a top item → opens it in the Daily Log.
- **States:** no top items → "★ a task in the Daily Log, or pick them at Close day"; no routines → "Add some in Routines"; minimized → summary line only.

### 1.3 Daily Log (any date)
- **Purpose:** the journal page: tasks, events, notes, moods for one day.
- **Shows:** date header, Top 3 section, Log section, add row (type chips `• o - =`, tag picker), entry metadata (`moved N×`, `edited hh:mm`).
- **Actions per entry:** done (click bullet) · ★ top 3 (max 3) · › tomorrow · ‹ schedule (date or Future Log) · ✎ edit (double-click too) · — cross out / restore · 🗑 delete (2 clicks). `moved N×` → nudge (make #1 / pick a date / Someday / drop). `edited` → edit history.
- **Navigation:** ‹ › previous/next day, ● today, ? key (legend), read/edit toggle.
- **States:** today empty → "A fresh page…"; future day → "Nothing planned yet…"; past day → opens in **read mode** (no action buttons), "Edit this day" to change it; past day empty → "Nothing was logged this day".

### 1.4 Capture
- **Purpose:** get anything out of my head in seconds, from anywhere.
- **Shows:** one input + live hint of where it will land (`→ o event on Sat 14 Nov · Personal`).
- **Grammar:** prefix `t`/`•` task, `o` event, `-` note, `=` mood (none = note) · date at the end: `today`, `tomorrow`/`besok`, `14 nov` · tag at the end: `#FX`.
- **New tags:** typing an unknown tag (`#Japan`) shows "Create tag Japan?" in the hint; Enter creates it and saves the entry.
- **Actions:** Enter saves to that date's log; Esc closes. Toast "Captured to …".
- **States:** empty → placeholder with grammar hint.

### 1.5 Quick jump (Ctrl+K)
- **Purpose:** the Index: reach anything in 1-2 actions; search my history.
- **Shows:** with no text: collections. With text: matching dates (`12 oct`, `yesterday`), months (`oct`), collections, entries (newest first, with date + tag), Someday items.
- **Actions:** ↑↓ select, Enter open, Esc close.
- **States:** no match → "Try a date like '12 oct' or a word from your journal".

### 1.6 Month
- **Purpose:** the month at a glance + things for this month without a date.
- **Shows:** left: one line per day (first event or top item, `=` if a mood exists, ✓ done/total), week separators, today highlighted. Right: this month's tasks (Personal / Professional), Future Log items for this month.
- **Actions:** click a day → opens it in the Daily Log; add a month task (group chip); done / cross out / "› put on today"; ‹ › months.
- **States:** empty month → days list still shown, tasks "Nothing yet".

### 1.7 Future Log
- **Purpose:** bigger goals and events for coming months, no exact date yet.
- **Shows:** **one quarter at a time** (3 months, e.g. Oct-Dec), items per month; ‹ › to move between quarters. Opens on the current quarter.
- **Actions:** add to a month; cross out. At month start, that month's items are offered (1.13).

### 1.8 Someday
- **Purpose:** whims, wishes, ideas to remember until it's their time.
- **Actions:** add; "plan it" → moves to today as a task (or pick a date); remove (undo-able).

### 1.9 Routines (daily reminders + habits)
- **Purpose:** small recurring things that level up my days.
- **Shows:** each routine: name, rhythm, last 14 days grid.
- **Rhythms:** every day · N× a week · once a week · set weekdays · whenever.
- **Rules:** "due today" = every day; set weekdays matching today; N× a week until N reached this week (Mon-Sun); "whenever" only shows if done today. Missing a day never resets anything.
- **Actions:** add, rename, change rhythm, remove (undo-able). Checking happens on the Today card.

### 1.10 Intention
- **Purpose:** my main quest, shown at the right moments, not a page to visit.
- **Shows up:** last step of Close day, end of Month start, Settings (edit).
- **Data:** my 8 intention lines; one is shown at a time, **rotating daily**. rotation

### 1.11 Key (legend)
- `?` in the Daily Log: `•` task · `X` done · `>` migrated · `<` scheduled · strike = crossed out (stays) · `o` event · `-` note · `=` mood · `★` top 3.

### 1.12 Close day (evening ritual) — overlay, 4 steps
1. **Done today:** finished tasks + counts of events / notes / moods. Empty → "Showing up counts."
2. **On your mind:** optional mood line → saved as `=` on today.
3. **Open tasks:** each → Tomorrow (default) / Future Log / Someday / Drop.
4. **Tomorrow's top 3:** pick up to 3 in order from carried + already-planned tasks, or type a new one. Intention shown.
- **Not now** leaves without changes. Finishing marks the day closed (red dot gone).

### 1.13 Month start (monthly migration) — overlay, 3 steps (auto on the first open of a new month)
1. **Last month:** each open month task → Carry over (default) / Someday / Drop.
2. **Future Log:** this month's items → This month's tasks (default) / Keep in Future Log.
3. **Welcome to <month>:** Intention shown. "Later" postpones to the next app open.

### 1.14 Welcome back — overlay (auto when away ≥ 3 days)
- One optional line per missed day. "Skip all" / "Done catching up". No streaks, no guilt.
- If both Month start and Welcome back are due: Welcome back first, then Month start.

### 1.15 Settings
- Mode (standalone / overlay), monitor, theme, background, clock widget, reduce motion, day boundary, hotkeys, intention, data folder + sync status, export.
- **Tags:** add, rename, recolor, archive. Renaming updates every entry. Archived tags stay on old entries but leave the pickers.

---
## 2. User flows

**F1 · Capture from anywhere**
Press Ctrl+. (any app) → capture bar appears focused → type `t pay rent tomorrow #Personal` → hint shows destination → Enter → toast → bar hides (overlay) or stays (standalone).

**F2 · A normal day**
Sit at PC → Home already shows tomorrow's-plan-made-last-night as today's Top 3 → work → click bullets as things get done → capture thoughts/moods during the day → check routines.

**F3 · Evening close**
After 21:00 the Close day dot appears → click → 4 steps (1.12) → Close the day → Home shows tomorrow's Top 3 when the date rolls over (01:00).

**F4 · Month start**
First open in a new month → Month start (1.13) → done → Month window shows the new month's tasks.

**F5 · Back after a gap**
Open after ≥3 days → Welcome back (1.14) → optional lines → normal Home.

**F6 · Fix a mistake**
Typo → double-click → edit → Enter (history kept). Wrong entry → — cross out (stays visible). Truly wrong → 🗑, confirm "Delete forever" (undo for 5 s).

**F7 · Look back**
Ctrl+K → "12 oct" or "reimbursement" → opens that day in read mode → ‹ › to browse.

**F8 · A task that keeps moving**
Task shows `moved 3×` → click → Make it #1 today / Pick a date / Someday / Drop.

---
## 3. Rules and edge cases
1. **Migration keeps history:** moving a task leaves the original on its day marked `>` (or `<` if scheduled to a date / Future Log) and creates a copy on the new day. `moved` counts on the copy.
2. **Top 3:** max 3 per day; only open tasks; crossing out or migrating a top item frees its slot; ranks renumber 1-3.
3. **Crossed out** entries stay visible and searchable, never count as done or open.
4. **Edits** keep every previous version with its time. Viewing history never changes the entry.
5. **Delete** is the only destructive action: two clicks + 5 s undo. Gone from files after that.
6. **Past days** open read-only by default; editing them is allowed.
7. **Dates in capture** that are already past this year roll to next year (`14 jan` in November → next January).
8. **Day boundary** 01:00: an entry captured at 00:40 belongs to the previous day; at 01:10 it belongs to the new day.
9. **Routine checks** belong to the day they're checked (respecting the day boundary). Unchecking removes the mark.
10. **Month tasks** don't appear in the Daily Log unless "put on today" is used.
11. **Overlay** never steals focus from the game unless I click the app or press a hotkey.
12. **Everything is plain text on disk** (data model in Step 7), readable in Obsidian.

---
## 4. Answers (2026-11-12)
1. Day boundary: **01:00**.
2. Intention: **one line, rotating daily**.
3. Close day dot: **21:00**.
4. Welcome back: **3+ days away**.
5. Future Log: **per quarter (3 months)**, navigable.
6. Tags: start with Personal, FX, Wo, Tm, Fnb; **I can add my own** (Settings, or `#NewTag` while capturing).
