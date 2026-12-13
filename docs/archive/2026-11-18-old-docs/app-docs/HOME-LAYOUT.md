# Home layout rules

How things share the Home screen, so a new module never fights the ones already there.
The numbers live in `src/core/rules/layout.ts` (and reach CSS as `--zone-…` variables).
`node tools/layout-audit.cjs` opens Home in ~50 combinations and lists every overlap.

## 1 · Zones (screen designed at 1920 × 1080)

```
   72        592 616                 1304 1328       1848
 24 ┌─ LEFT ───┐   ┌─ CENTRE ─────────┐   ┌─ RIGHT ───┐
    │ column   │   │ tools: Search,   │   │ column    │
    │          │   │ Capture; Welcome │   │           │
796 ├┄┄┄┄┄┄┄┄┄┄┤   └──────── 836 ─────┘   │           │
    │ CLOCK    │       ┌── DOCK ──┐       │           │
    │ CORNER   │       │ 860–1080 │       │           │
1056└──────────┘       └──────────┘       └───────────┘
```

- **Left column** (`--zone-edge`, `--zone-column-width`): from 24 down to **796**, never into the clock corner.
- **Right column**: from 24 down to 1056.
- **Centre** (616–1304, up to 836): tools and one-off cards. Empty on a normal day.
- **Danger areas**: these hold only their own things, and nothing else may reach into them:
  - **Clock corner** (left, 796–1080): the clock, the Focus diamond and the chip.
  - **Dock** (bottom centre, 860–1080): the dock and the Home menu.

## 2 · Levels and where each one goes

| Level | What | Where | Size |
|---|---|---|---|
| 0 widget | a module's card | in its side's column (Settings → Home layout picks the side), in module order | column width; as short as it can be |
| 0 docked widget | a card that belongs to the clock (Focus) | `dock: 'clock'`: just above the clock, growing **up** | column width |
| 1 peek | the module's quick pages | under its widget in the same column; for a docked widget, above it | its page height (default 330), **gives way down to 200** when the column is short |
| 2 panel | one module's page, bigger | from the top of **its widget's side** (left if it has none) | ≤ 840 wide, **772 tall** (ends at 796) |
| 2 centre tool | Search, Capture (`place: 'centre'`) | the centre | 688 wide, ends at 836 |
| 3 full page | the whole screen | everything else closes; Esc brings it back | — |

## 3 · Sides (lanes)

- Each side holds **one** peek or panel at a time. Opening another on the same side replaces it.
- Left and right are independent, so the Journal and the Calendar can be open side by side (peek and peek, panel and panel, or one of each).
- A panel **covers its own column**: the widgets under it are hidden.
- A peek whose widget isn't first on its side takes the column over: the other cards on that side step aside (the Focus peek replaces the Today card).
- Centre tools take **no** side: the peeks and panels stay open under them.
- When both sides are open, they share the **linked day** (⇄).

## 4 · Order of closing (Esc)

Welcome → the add line → a ritual → a centre tool → the side opened last → the other side → a full page (back to what was open) → the Home menu.
Only the Close button Esc will close shows the `Esc` key.

## 5 · Stacking (what is on top)

Widgets → peeks → panels → centre tools → rituals → reminder pop-up and toast → Welcome → error screen.
A centre tool may float over a panel that is wider than its column; nothing may cover the clock corner or the dock.

## 6 · Checklist for a new module

1. Its widget declares a side (`side: 'left' | 'right'`), or `dock: 'clock'` if it belongs to the clock.
2. Its peek pages set `height` only if they need more than 330, and look fine at 200.
3. Its own-frame panel uses the zone variables:
   `left: var(--zone-edge); top: var(--zone-top); height: var(--zone-panel-height); width ≤ var(--zone-panel-max-width)`,
   plus `.right { left: auto; right: var(--zone-edge) }` when its widget is on the right.
4. A tool that isn't tied to a side uses `place: 'centre'`.
5. No fixed `px` positions on Home. Use the `--zone-…` variables.
6. Run `node tools/layout-audit.cjs` (dev server on :5199) and add a scene for the new module. It must end with `0 problem(s)`.
