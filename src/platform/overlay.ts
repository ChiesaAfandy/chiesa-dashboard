// Talks to the Rust side about overlay mode (src-tauri/src/overlay.rs).
// Outside Tauri (plain browser, tests) every call quietly does nothing.

import { invoke, isTauri } from '@tauri-apps/api/core';

/** Turns overlay mode on or off. Off = a normal window that takes every click. */
export async function setOverlay(enabled: boolean): Promise<void> {
  if (isTauri()) await invoke('set_overlay', { enabled });
}

/** Anything you can click or type into. In overlay mode each one takes its own click,
 *  even when it sticks out of its card's box (the Book's ribbons did, 21 Nov). */
const CONTROLS = 'button, a[href], input, textarea, select, summary, [role="button"], [role="tab"], [role="switch"], [role="menuitem"], [role="option"], [contenteditable="true"], [tabindex]:not([tabindex="-1"])';

/**
 * Tells Rust where the clickable things are: every element marked with `data-hit`
 * (a card, a sheet, a page) and every control on its own. `data-hit="diamond"`
 * means only the diamond inside the element's box is clickable, not its empty
 * corners, so controls inside a diamond don't add their square box.
 */
export async function reportHitRects(root: ParentNode = document): Promise<void> {
  if (!isTauri()) return;
  const scale = window.devicePixelRatio; // Rust works in physical pixels
  // Hidden: only the Show key can be clicked.
  const zones = paused ? '[data-show-key] [data-hit]' : '[data-hit]';
  const elements = [...root.querySelectorAll<HTMLElement>(zones)];
  if (!paused) {
    for (const control of root.querySelectorAll<HTMLElement>(CONTROLS)) {
      if (control.closest('[data-hit="diamond"]') || control.closest('[data-hit]') === control) continue;
      if (control.checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true }) === false) continue;
      elements.push(control);
    }
  }
  // Something a press outside would close is open: the whole window takes that press, so it
  // only closes it and doesn't also reach the app behind (Chiesa 2 Dec: "close the panel and still use it").
  const cover = !paused && scrim() ? [{ x: 0, y: 0, w: window.innerWidth * scale, h: window.innerHeight * scale, diamond: false }] : [];
  const rects = [...cover, ...elements.flatMap((element) => {
    const box = element.getBoundingClientRect();
    if (box.width === 0 || box.height === 0) return [];
    return [{ x: box.x * scale, y: box.y * scale, w: box.width * scale, h: box.height * scale, diamond: element.dataset.hit === 'diamond' }];
  })];
  await invoke('set_hit_rects', { rects });
}

let paused = false;
/** Hidden (state/fade): only the Show key can be clicked; every other click goes behind. */
export function pauseHits(on: boolean): void {
  paused = on;
  void reportHitRects();
}

let scrim: () => boolean = () => false;
/** App.svelte says when a press outside would close something (state/ui pressWouldClose). */
export const setScrimRule = (rule: () => boolean) => void (scrim = rule);

/** Keeps the rectangles up to date while the page lives. Returns a stop function. */
export function watchHitRects(): () => void {
  const report = () => void reportHitRects();
  const observer = new MutationObserver(report);
  observer.observe(document.body, { subtree: true, childList: true, attributes: true });
  window.addEventListener('resize', report);
  window.addEventListener('input', report); // typing in a sheet keeps it open, so the cover goes
  report();
  return () => {
    observer.disconnect();
    window.removeEventListener('resize', report);
    window.removeEventListener('input', report);
  };
}
