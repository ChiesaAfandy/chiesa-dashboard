// Ambient mode (overlay only; docs/00-compass.md §3, calm technology: "work at the edge of
// your attention"). A click on the app behind (Rust says "clicked-through") closes the light
// surfaces and moves the dashboard to the periphery: cards and sheets fade out, the clock
// and the pill stay, smaller, in their corner, so the time and what's next are still there
// at a glance. Every other click goes to the app behind.
// It comes back when you rest the mouse on the clock or the pill for a moment, click them,
// or by itself a few seconds after your last click behind (Settings → "Step back while you
// use the app behind").
import { pauseHits } from '../platform/overlay';
import { device } from './settings.svelte';
import { ui } from './ui.svelte';

let timer: ReturnType<typeof setTimeout> | undefined;
let resting: ReturnType<typeof setTimeout> | undefined;

export function fadeAway(): void {
  if (!ui.overlay || !device.fadeBehind) return;
  if (!ui.faded) pauseHits(true);
  ui.faded = true;
  clearTimeout(timer);
  timer = setTimeout(comeBack, device.fadeBehind * 1000);
}

/** The strip's Hide: step back now, whatever the setting, and stay back until you rest the mouse on the clock or the pill. */
export function hideNow(): void {
  if (!ui.overlay) return;
  if (!ui.faded) pauseHits(true);
  ui.faded = true;
  clearTimeout(timer);
}

export function comeBack(): void {
  clearTimeout(timer);
  clearTimeout(resting);
  if (!ui.faded) return;
  ui.faded = false;
  pauseHits(false);
}

/** The mouse rests on the ambient clock or pill: come back after a short moment (a pass-by doesn't count). */
export function restOnAmbient(on: boolean): void {
  clearTimeout(resting);
  if (on && ui.faded) resting = setTimeout(comeBack, 350);
}
