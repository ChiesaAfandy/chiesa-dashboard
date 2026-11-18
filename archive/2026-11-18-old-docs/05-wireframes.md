# Step 5: Low-fi wireframes
Status: **v2 drafted** 2026-11-10 → `wireframes/wireframe-v2.html` (open in browser, F11 on right monitor)

## Layout rules (1920x1080, right monitor)
- Chill with You UI stays visible; **never overlap it** (zones: clock top-left, level+pomodoro top-right,
  tools column right, system buttons bottom-right, scenes+music bar bottom). See "Zones" toggle.
- Top items card: left, under the CwY clock.
- Nav: free strip bottom-right between CwY music bar and CwY buttons: `+` (brain dump), Today, Month, Close.
- Panels (Today, Day, Month, Welcome back) open on the left, replacing the top items card. Character stays visible.
- Brain dump: drops in at top center.
- Evening close: the one full-screen moment (dims everything), 4 steps:
  done today → anything on your mind (`=`) → claim → pick tomorrow's top items (max 3).

## Wireframe controls (not part of the app)
BG: Game / Zones / Grey · Simulate 21:00 (red dot on Close) · Simulate 5-day gap (welcome back) · Notes · Reset

## Feedback on v1 (2026-11-10)
1. High-level CwY UI is bigger: avatar under the clock, extra mode-button row under the pomodoro, tools column lower.
   See `references/my-setup/cwy-high-level-ui.png`.
2. Prefixes not intuitive → want a type picker. Setting top items was hard. Deleting a wrong item was confusing.
3. Unclear which controls exist. Past days and past months not reachable.

## Changes in v2
- Zones updated to the high-level layout; top card + panels moved down to y=228 (below avatar).
- Type picker buttons (Task / Event / Note / Feeling) + tag dropdown when adding; same picker in brain dump.
- Every row shows its controls: ☐ done · ★ top item (max 3) · ▲ priority up · › to tomorrow · ✎ edit · 🗑 delete with **Undo**.
- "?" button in every panel explains its controls.
- Day view: ‹ › previous/next day + Today button. Month view: ‹ › previous/next month = full history (October has journal entries).
- Evening close Finish now really carries open tasks to tomorrow and sets the picked top items.

## Feedback on v2
- (to fill)
