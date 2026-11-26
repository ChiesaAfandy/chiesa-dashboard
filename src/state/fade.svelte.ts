// Stepped back (overlay only; formerly "ambient mode"; docs/00-compass.md §3, calm technology: "work at the edge of
// your attention"). A click on the app behind (Rust says "clicked-through") closes the light
// surfaces and moves the dashboard to the periphery: cards and sheets fade out, the clock
// and the pill stay, smaller, in their corner, so the time and what's next are still there
// at a glance. Every other click goes to the app behind.
// It comes back when you rest the mouse on the clock or the pill for a moment, click them,
// or by itself a few seconds after your last click behind (Settings → "Step back while you
// use the app behind").
import { invoke, isTauri } from '@tauri-apps/api/core';
import { pauseHits } from '../platform/overlay';
import { device } from './settings.svelte';
import { ui } from './ui.svelte';

let timer: ReturnType<typeof setTimeout> | undefined;
let resting: ReturnType<typeof setTimeout> | undefined;

export function fadeAway(): void {
  // A full page stays: you opened it to work in it (report 26 Nov). Clicks still go behind.
  if (!ui.overlay || ui.hidden || !device.fadeBehind || ui.book) return;
  if (!ui.faded) pauseHits('ambient');
  ui.faded = true;
  clearTimeout(timer);
  timer = setTimeout(comeBack, device.fadeBehind * 1000);
}

/**
 * Hidden (compass §11 rule 8): a toggle, kept until you press Show again. One path for
 * every way in (the Hide key, the tray, Ctrl+Alt+H, closing the window): Rust decides
 * (overlay: only the Show key stays; window mode: minimise) and tells the page.
 */
export async function toggleHidden(): Promise<void> {
  if (isTauri()) await invoke('toggle_hidden');
  else setHidden(!ui.hidden); // the browser build: draw it, nothing to minimise
}

/** Rust says the dashboard is (no longer) hidden in overlay mode. */
export function setHidden(on: boolean): void {
  clearTimeout(timer);
  clearTimeout(resting);
  ui.faded = false;
  ui.hidden = on;
  pauseHits(on ? 'hidden' : false);
}

export function comeBack(): void {
  clearTimeout(timer);
  clearTimeout(resting);
  if (!ui.faded) return;
  ui.faded = false;
  pauseHits(ui.hidden ? 'hidden' : false);
}

/** The mouse rests on the ambient clock or pill: come back after a short moment (a pass-by doesn't count). */
export function restOnAmbient(on: boolean): void {
  clearTimeout(resting);
  if (on && ui.faded) resting = setTimeout(comeBack, 350);
}
