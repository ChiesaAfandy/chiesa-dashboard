// The stage is zoomed to fit the monitor (App.svelte, compass §11 rule 6). Mouse and
// getBoundingClientRect() give screen pixels; a position set inside the stage is in
// stage pixels. Divide by this when placing something fixed (popovers, menus, tooltips).
export function stageZoom(): number {
  const main = typeof document !== 'undefined' ? document.querySelector('main') : null;
  return (main && parseFloat(getComputedStyle(main).zoom || '1')) || 1;
}
