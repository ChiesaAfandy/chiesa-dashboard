// Talks to the Rust side about overlay mode (src-tauri/src/overlay.rs).
// Outside Tauri (plain browser, tests) every call quietly does nothing.

import { invoke, isTauri } from '@tauri-apps/api/core';

/** Turns overlay mode on or off. Off = a normal window that takes every click. */
export async function setOverlay(enabled: boolean): Promise<void> {
  if (isTauri()) await invoke('set_overlay', { enabled });
}

/**
 * Tells Rust where the clickable things are. Every element marked with
 * `data-hit` counts; `data-hit="diamond"` means only the diamond inside the
 * element's box is clickable, not its empty corners.
 */
export async function reportHitRects(root: ParentNode = document): Promise<void> {
  if (!isTauri()) return;
  const scale = window.devicePixelRatio; // Rust works in physical pixels
  // Stepped back: only the clock and the pill ([data-ambient]) can be clicked. Hidden: only the Show key.
  const selector = paused === 'ambient' ? '[data-ambient]' : paused === 'hidden' ? '[data-show-key] [data-hit]' : '[data-hit]';
  const rects = [...root.querySelectorAll<HTMLElement>(selector)].map((element) => {
    const box = element.getBoundingClientRect();
    return {
      x: box.x * scale,
      y: box.y * scale,
      w: box.width * scale,
      h: box.height * scale,
      diamond: element.dataset.hit === 'diamond',
    };
  });
  await invoke('set_hit_rects', { rects });
}

let paused: false | 'ambient' | 'hidden' = false;
/** Stepped back or Hidden (state/fade): only what stays visible can be clicked; every other click goes behind. */
export function pauseHits(on: false | 'ambient' | 'hidden'): void {
  paused = on;
  void reportHitRects();
}

/** Keeps the rectangles up to date while the page lives. Returns a stop function. */
export function watchHitRects(): () => void {
  const report = () => void reportHitRects();
  const observer = new MutationObserver(report);
  observer.observe(document.body, { subtree: true, childList: true, attributes: true });
  window.addEventListener('resize', report);
  report();
  return () => {
    observer.disconnect();
    window.removeEventListener('resize', report);
  };
}
