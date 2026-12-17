// Hidden (foundation B5.8): a toggle, kept until you press Show again. Overlay mode leaves only
// the Show key (bottom left); window mode minimises. The old "stepped back" fade is gone
// (2 Dec 2026): clicks on the app behind now lead to Compact instead (core/rules/view.ts).
import { invoke, isTauri } from '@tauri-apps/api/core';
import { pauseHits } from '../platform/overlay';
import { ui } from './ui.svelte';

/** One path for every way in (Hide, the tray, Ctrl+Alt+H, closing the window): Rust decides and tells the page. */
export async function toggleHidden(): Promise<void> {
  if (isTauri()) await invoke('toggle_hidden');
  else setHidden(!ui.hidden); // the browser build: draw it, nothing to minimise
}

/** Rust says the dashboard is (no longer) hidden in overlay mode. */
export function setHidden(on: boolean): void {
  ui.hidden = on;
  pauseHits(on);
}
