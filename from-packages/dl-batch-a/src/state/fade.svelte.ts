// Overlay mode: a click that goes through to the app behind (Rust says
// "clicked-through") fades the dashboard away, so you can see and use what's
// behind it. Every further click there keeps it away; it comes back by itself
// a few seconds after the last one. Settings → "Hide while you use the app behind".
import { pauseHits } from '../platform/overlay';
import { device } from './settings.svelte';
import { ui } from './ui.svelte';

let timer: ReturnType<typeof setTimeout> | undefined;

export function fadeAway(): void {
  if (!ui.overlay || !device.fadeBehind) return;
  if (!ui.faded) pauseHits(true);
  ui.faded = true;
  clearTimeout(timer);
  timer = setTimeout(comeBack, device.fadeBehind * 1000);
}

export function comeBack(): void {
  clearTimeout(timer);
  if (!ui.faded) return;
  ui.faded = false;
  pauseHits(false);
}
