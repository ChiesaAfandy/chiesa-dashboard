# Personal Dashboard: Master Plan
Version **0.1 (DRAFT for discussion)** · 2026-11-12
This is the ONE document that says what we're building, how, in what order, and when it's done.
Other files are details or history. If they disagree with this file, this file wins (and gets updated).

---
## 1. Vision (why this exists)
My bullet journal, moved to the screen I always have open, so logging my life is easy instead of a chore.
A calm, game-like home on my second monitor where I capture anything in seconds, plan tomorrow at night,
and can look back at my days with pride.

**Success in 3 months:** I still open it every day, my days are logged (even after gaps), and I trust it with my data.

## 2. Principles (every decision is checked against these)
1. **Lazy-day test:** a feature must make me open it on a lazy day, or make it easier when I'm tired. Otherwise it waits.
2. **Capture first:** getting something in takes seconds, from anywhere.
3. **Nothing silently disappears:** cross out, edit history, archive. Delete is deliberate.
4. **My data is mine:** plain Markdown files, readable in Obsidian, synced to my own server.
5. **Calm by default, fun on purpose:** motion only answers my actions.
6. **I own the look:** the visual design is mine to make; the code must make restyling easy.
7. **Small working steps:** every slice works and gets used before the next one starts.

## 3. Scope
### v1 = the full notebook (built in slices)
| Collection / ritual | One-line purpose |
|---|---|
| Daily Log | Tasks, events, notes, moods for a day; Top 3; my signifiers |
| Capture (Ctrl+.) | Anything, from anywhere, with date words and #tags |
| Close day | Review → mood → open tasks → tomorrow's Top 3 + Intention |
| Month | Calendar lines + this month's Personal / Professional tasks |
| Month start | Monthly migration (carry / Someday / drop) + Future Log items |
| Routines | Daily reminders + habits with a rhythm; grid fills itself |
| Future Log | Per quarter, things without exact dates |
| Someday | Whims, wishes, ideas |
| Intention | One line, rotating daily, at Close day + Month start |
| Quick jump (Ctrl+K) | The Index: go to any date/collection, search history |
| Welcome back | After 3+ days away, optional one line per day |
| Modes | Standalone window + transparent overlay (click-through) on the right monitor |

### Not in v1 (parking lot: `parking-lot.md`)
Android app · Gmail/calendar sync · finance · notes library/PARA · focus timer/music · XP/levels/rewards · gacha tracker.

### Key rules (full list: `07-screen-spec.md`)
Day ends at **01:00** · Close day dot at **21:00** · Top 3 max · migration leaves `>` original + copy ·
past days open read-only · tags are mine to add.

## 4. Design track (I own the look)
**The honest situation:** I want it to look like *mine* and be fun, but I don't feel I have the design skills yet.
**The plan:** separate *what it does* from *how it looks*, and grow the skill alongside the build.

1. **Now:** build with the baseline (`visual/my-style.json`). Good enough, not final.
2. **Design tokens:** all colors, fonts, radius, blur, spacing, motion live in ONE theme file.
   Restyling = editing that file, not rewriting screens. (The style playground already works this way.)
3. **Skill path (small, practical, alongside milestones):**
   - Study, don't copy: collect small pieces I love (buttons, panels, type, colors) → `references/details/`.
   - Learn the basics by doing: hierarchy, spacing, color, type (one topic per week, applied to *my* app).
   - Figma basics: recreate one of my screens, then change it. Later Claude can read my Figma file.
   - Motion: motion sampler → pick my motion language. Later Rive for game-like animations.
4. **Design milestone (M9):** after the app works and I've used it, I redesign it my way. Code supports it.
5. **Allowed anytime:** small visual tweaks when I feel like it, as long as they go through the theme file.

## 5. Tech architecture (proposal: to discuss)
| Layer | Choice | Status |
|---|---|---|
| Desktop shell | **Tauri 2** (Rust): window, overlay, click-through, global hotkeys, tray, file access, file watcher | Decided, **pending experiment 02** |
| UI | **Svelte** (+ TypeScript?) | Recommended, to confirm |
| Data | **Markdown files are the truth** (option C) + hidden per-line ids + side history file | Decided |
| Sync | **Syncthing** PC ↔ home server · **git snapshot** daily on server | Recommended |
| Phone (later) | Android: Tauri mobile or a web page served from the home server | Later |

**Click-through in Tauri:** Rust polls the cursor (~60×/s) and switches click-through on/off depending on whether
the cursor is over a panel. Must pass experiment 02 before anything else is built.

**Journal folder (separate from the code):**
```
Journal/
  days/2026/11/2026-11-12.md      ← one file per day (tasks, events, notes, moods, top 3, routine checks)
  months/2026-11.md               ← this month's tasks (Personal / Professional)
  future/2026-Q4.md               ← future log per quarter
  someday.md · routines.md · intention.md · tags.md
  .history/2026-11-12.jsonl       ← edit history (hidden, never needed to read the journal)
```
Day file example (readable in Obsidian):
```markdown
---
date: 2026-11-12
top: [a1, b2, c3]
routines: [water-plants, vitamins]
---
- [x] Finish Glow Up Boutique phase 2 #Tm ^a1
- [ ] Prepare MoE interactive meeting #FX ^b2
- [>] WO closing and planning #Wo (moved:: 1) ^c3
- o Kelas bahasa Jepang 19:00 ^d4
    - Phaser works well for the dress-up game ^e5
- [-] Beli buku ^f6
- = Tired after the meeting, but okay ^g7
```

## 6. Milestones
Time assumption: **~5 hours/week** (1 h/day felt too heavy). Estimates are rough; I'll adjust after M1.
| # | Milestone | Deliverable | Done when | Est. |
|---|---|---|---|---|
| **M0** | Preparation | Tools installed, inventory, CLAUDE.md, repo, workflow agreed | Inventory green; Claude Code in VS Code opens the project and knows the plan | 1 wk |
| **M1** | Experiment 02: Tauri overlay | Tiny Tauri app over Chill with You | Passes the 6-point overlay checklist (top, click-through, typing, 60 FPS, blur, hotkey) | 1 wk |
| **M2** | Data format spike | Read/write sample day files; open in Obsidian | Files look right in Obsidian; edit there → app reads it back; nothing lost | 1 wk |
| **M3** | Slice 1: Daily Log | Daily Log + capture + Close day + history, real files | I can run a full day + evening close on real data | 2-3 wk |
| **M4** | Use it | 1 week of real use, notes | Feedback written; spec updated | 1 wk |
| **M5** | Slice 2: Month | Month + Month start | New month migration works on real data | 1-2 wk |
| **M6** | Slice 3: Routines | Routines + Today card | Routines used daily for a week | 1 wk |
| **M7** | Slice 4: rest of notebook | Future, Someday, Intention, Quick jump, Welcome back | All collections in daily use | 2 wk |
| **M8** | Slice 5: desktop polish + sync | Movable windows, overlay/standalone switch, hotkeys, Syncthing + git backup | Survives a week; restore from backup tested | 1-2 wk |
| **M9** | My design | Restyle via theme file + motion language | It looks like *mine* | open |
| Later | Android capture | Quick capture on phone | — | — |
Rough total to a complete v1 (M0-M8): **~11-14 weeks** at 5 h/week.

## 7. Risks
| Risk | Effect | Plan |
|---|---|---|
| Tauri click-through fails on my PC | Overlay mode broken | M1 tests first; fallback Electron (already proven) |
| I lose interest / skip weeks | Project stalls | Slices are usable on their own; M3 already replaces paper |
| Data corruption / bad parse | Lose journal entries | Plain files + daily git snapshot + tests on the parser; app never rewrites lines it doesn't understand |
| Chill with You layout/DLC changes | Panels overlap its UI | Movable windows; nothing hard-coded to its layout |
| Design never feels "mine" | Low motivation | Design track (§4), theme file, small wins |
| Scope creep | Never finishes | Lazy-day test; parking lot; this plan |
| Claude usage limits | Slower progress | Small slices, clear CLAUDE.md, specs ready before coding |

## 8. How we work
- **Roles:** Claude writes each slice; I run it, read it, use it, change small things; I decide.
- **Where:** big-picture talks here (Claude chat). Building in **Claude Code in VS Code** on my PC, same folder.
- **Rhythm per slice:** spec check → code → I test → feedback → fix → commit → use.
- **Repo:** `app/` with git (private GitHub). Journal folder is separate and never in the repo.
- **Docs rule:** decisions go to `decisions.md`; this plan is updated when milestones or scope change.

## 9. Readiness: what I need to know (learn just in time)
| Before | Learn (light) |
|---|---|
| M0 | Git basics (commit, push), opening a project in VS Code, running Claude Code |
| M1 | What Tauri is, `npm run tauri dev` |
| M3 | Reading a Svelte component; where the theme file is |
| M8 | Syncthing setup on PC + server |
| M9 | Figma basics, design fundamentals (see §4) |

## 10. Open questions (for our discussion)
1. Is ~5 h/week realistic? More? Less?
2. Svelte + TypeScript, or plain JavaScript for readability?
3. Is the milestone order right? (e.g., do M2 data spike before or after M1?)
4. Design track: does it answer "I want it to be mine but lack the skill"? What would help most?
5. Anything in v1 you'd still cut, or anything missing?
6. GitHub account? Home server details (IP/hostname, SSH, always on)?

## 11. Document map
| File | Status |
|---|---|
| `00-MASTER-PLAN.md` | **Current. Start here.** |
| `04b-journal-system.md` | Current (journal rules) |
| `07-screen-spec.md` | Current (screens, flows, rules) |
| `decisions.md` | Current (history of decisions) |
| `parking-lot.md` | Current (later ideas) |
| `visual/my-style.json`, `prototype/prototype-v2.html` | Current references |
| `08-preparation.md`, `prep/` | Current (M0 checklist) |
| `01-reset-canvas.md`, `02-one-real-day.md` | Background (the why) |
| `03-smallest-version.md`, `04-structure.md`, `05-wireframes.md`, `06-visual-direction.md` | History (superseded parts) |
| `original-brief-chatgpt.md`, `wireframes/`, `visual/` mockups, `experiments/01` | History / evidence |
