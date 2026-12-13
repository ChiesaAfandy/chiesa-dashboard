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
  if (paused) return void (await invoke('set_hit_rects', { rects: [] }));
  const scale = window.devicePixelRatio; // Rust works in physical pixels
  const rects = [...root.querySelectorAll<HTMLElement>('[data-hit]')].map((element) => {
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

let paused = false;
/** While the dashboard is faded away (see state/fade), nothing is clickable: every click goes behind. */
export function pauseHits(on: boolean): void {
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
