# Experiment 01: Overlay feasibility test
Throwaway. Not the real app. Answers one question: **can the dashboard float over Chill with You on the right monitor?**

## How to run
1. Unzip `OverlayTest.zip` anywhere, open the folder, run `OverlayTest.exe`.
   (Windows may warn "unknown publisher": More info → Run anyway. It's unsigned, that's expected.)
2. It opens on the 1920x1080 monitor automatically. If it lands on the wrong one: open a panel → "Move to next monitor".
3. `Ctrl+Alt+Space` hide/show · `Ctrl+Alt+Q` quit.

## Checklist (report back yes/no)
1. Stays on top of Chill with You in **Full Screen** mode? (if not: try Windowed)
2. Click the empty space: does Chill with You receive the click (click-through)?
3. Clicking our UI works: check off items, diamond buttons open the panel?
4. Typing works in the brain-dump box?
5. Animations smooth? What does the FPS box say while the game runs?
6. Frosted-glass blur visible behind the panel?
7. Does it cover Chill with You's pomodoro timer (top right)? (we want to keep their timer)
8. Anything weird: flicker, black background instead of transparent, focus stealing from the game?

Tech used for the test: Electron (source in `src/`). Final tech is decided in Step 7.

## Results (2026-11-10): PASSED
1. Stays on top of Chill with You in Full Screen: **yes**
2. Click-through on empty space: **yes**
3. Clicking and typing in our UI: **yes**. But `Ctrl+Alt+Space` conflicts with the Claude app shortcut → pick another hotkey.
4. Smooth: **yes**, 60 FPS on monitor 2/2 (1920x1080 @1x)
5. Frosted blur: **yes**
6. Nothing weird.

## Layout lesson from the screenshot
Our test UI collided with Chill with You's own UI: their date/clock (top left), level + pomodoro (top right),
right icon column, and music/player bar (bottom). The real layout must map their UI zones and avoid them,
or I hide their UI and keep only what I want (the pomodoro).
