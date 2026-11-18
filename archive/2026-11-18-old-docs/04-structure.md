# Step 4: Structure
Status: **DONE** 2026-11-10 (overlay proven by experiment 01)

## Core idea
There is only one kind of thing: an **entry** (task, event, note, feeling) attached to a **date**.
Every screen is just a different way of looking at entries by date. That keeps the app small and modular:
future modules (habits, finance, calendar sync) add their own nav slot and attach to dates too.

## Surfaces in v1
| Surface | What it is | How it appears |
|---|---|---|
| **Home** | The scene. Date/time, today's top items, quiet signals | Always there (the "lobby") |
| **Brain dump** | One-line input; expands for free writing | Hotkey or button, floats over Home |
| **Today** | The full daily log for today | Panel over the scene |
| **Day** | Same as Today, for any other date | Opened from Month |
| **Month** | One line per day, like my monthly page | Panel over the scene |
| **Evening close** | Review today, `=` line, claim, pick tomorrow's top items | Full-screen "result screen" moment |
| **Welcome back** | Catch up on missed days | Replaces evening close after a gap |

## Home: what's visible vs behind a tap
**Always visible:** date and time · tomorrow's/today's top items with progress (e.g. 1/3) · brain dump entry ·
a few nav buttons · quiet signals (red dot on Close Day in the evening, "welcome back" badge after a gap)

**Behind a tap:** the full log · the month · past days · the evening close

## Navigation v1 (only 3 + capture)
Today · Month · Close Day · (Brain dump)
Room left in the nav for modules from the parking lot later.

## Answered 2026-11-10
1. **Panels** floating over the scene (leaning; final look decided in Steps 5-6). Evening close = the one full-screen moment.
2. **Home shows top items only.** Top items = the few I ranked during last night's evening close (usually 1-3).
3. **Evening close: both** a manual button and an automatic red dot after a set time. Details later.

## Overlay mode (from setup video, 2026-11-10, tentative)
The app lives on my **right monitor** as a transparent, always-on-top layer. The scene underneath is
Chill with You (UI hidden) or my wallpaper. The app draws only: top items, nav, panels, brain dump.
See `references/my-setup/NOTES.md`.

## Earlier notes
- **Floating / widget mode:** not always fullscreen. A small floating button or mini panel on my second screen,
  sitting on top of Chill with You or the wallpaper. Possibly two modes: *Lobby* (full app) and *Widget* (small, always on top).
  This affects tech choice (Step 7): a plain browser page can't float over other apps; a desktop app can.
- **Interaction animations** like Stella Sora (small motion on every tap). Belongs to Step 6 (motion language).
