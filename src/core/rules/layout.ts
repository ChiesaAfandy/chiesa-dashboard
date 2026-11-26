// Home's layout rules: where things may go, so modules never fight over the
// screen. The full rules, with a picture, are in docs/05-rules.md in the project folder; the
// numbers live only here and reach the CSS as variables (--zone-…, set by
// applyLayoutVars at start), so a frame says `top: var(--zone-top)`, never
// `top: 24px`. tools/layout-audit.cjs checks them on screen.
//
// The screen is designed at 1920 × 1080:
//
//    72        592 616                 1304 1328       1848
//  24 ┌─ left ───┐   ┌─ centre ─────────┐   ┌─ right ───┐
//     │ column   │   │ tools (Search,   │   │ column    │
//     │          │   │ Capture), Welcome│   │           │
// 796 ├┄┄┄┄┄┄┄┄┄┄┤   │                  │   │           │
//     │ CLOCK    │   └──────────────────┘   │           │
//     │ CORNER   │      ┌── DOCK ──┐        │           │
//     │          │      │          │   930 ├┄┄┄┄┄┄┄┄┄┄┄┤
//1056 └──────────┘      └──────────┘        │ ◇ ◇ ◇strip│
//
// The clock corner and the dock are danger areas: only their own things go
// there (the clock, the Focus diamond, the chip, the dock and its menu).

export const SCREEN = { width: 1920, height: 1080 } as const;

/** Space kept free at every screen edge and between neighbours. */
export const EDGE = 72;
export const TOP = 24;
export const GAP = 24;

/** The two widget columns. The left one stops above the clock corner. */
export const COLUMN = { width: 520, left: EDGE, right: SCREEN.width - EDGE - 520 } as const;

/** The clock corner (the clock, the Focus diamond by it, the chip under it). */
export const CLOCK = { x: EDGE, y: 816, size: 240 } as const;
/** Everything on the left side ends here, 20 px above the clock. */
export const LEFT_BOTTOM = CLOCK.y - 20;

/** The dock, bottom centre. Nothing else may reach into it. */
export const DOCK = { width: 368, top: 860 } as const;

/** The system strip (Hide · Overlay · Settings), bottom-right. The right column stops 20 px above it. */
export const STRIP = { right: 40, bottom: 30, height: 96 } as const;
export const RIGHT_BOTTOM = SCREEN.height - STRIP.bottom - STRIP.height - 20;

/** Panels (level 2): one per side, from the top, never into the clock corner.
 *  Up to PANEL.maxWidth wide, so a left and a right panel always keep 96 px apart. */
export const PANEL = { maxWidth: 840, height: LEFT_BOTTOM - TOP } as const;

/** Peeks (level 1): their page's height, giving way down to `min` when the column is short. */
export const PEEK = { height: 330, min: 200 } as const;

/** The centre (tools, Welcome): between the columns, above the dock. */
export const CENTRE = {
  left: COLUMN.left + COLUMN.width + GAP,
  width: SCREEN.width - 2 * (COLUMN.left + COLUMN.width + GAP),
  bottom: DOCK.top - GAP,
} as const;

/** The CSS variables every frame uses (set on <html> at start). */
export function layoutVars(): Record<string, string> {
  const px = (n: number) => `${n}px`;
  return {
    '--zone-edge': px(EDGE),
    '--zone-top': px(TOP),
    '--zone-gap': px(GAP),
    '--zone-column-width': px(COLUMN.width),
    '--zone-left-bottom': px(LEFT_BOTTOM),
    '--zone-right-bottom': px(RIGHT_BOTTOM),
    '--zone-strip-right': px(STRIP.right),
    '--zone-strip-bottom': px(STRIP.bottom),
    '--zone-clock-x': px(CLOCK.x),
    '--zone-clock-y': px(CLOCK.y),
    '--zone-panel-max-width': px(PANEL.maxWidth),
    '--zone-panel-height': px(PANEL.height),
    // The centre follows the middle when the stage is wider than 1920 (App.svelte sets --stage-shift).
    '--zone-centre-left': `calc(${px(CENTRE.left)} + var(--stage-shift, 0px))`,
    '--zone-centre-width': px(CENTRE.width),
    '--zone-centre-bottom': px(CENTRE.bottom),
    '--zone-peek-min': px(PEEK.min),
  };
}

export function applyLayoutVars(root: HTMLElement = document.documentElement): void {
  for (const [name, value] of Object.entries(layoutVars())) root.style.setProperty(name, value);
}
