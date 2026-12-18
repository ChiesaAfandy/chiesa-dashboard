// The screen watcher (spec docs/specs/2026-12-13-view-log.md, rules 4–5): what was opened, shown or hidden.
// The rules are in core/rules/usage.ts; since G7 its events go into the one event log (state/events.svelte.ts).
import { isTauri } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { fromScreenEvent, opensBetween, type UsageEvent, type UsageScreen } from '../core/rules';
import type { Storage } from '../platform/storage';
import { flushEvents, record, startEvents } from './events.svelte';
import { surfaces, ui } from './ui.svelte';

/** A screen event (rules/usage.ts) into the one event log (G7). */
export function usage(event: UsageEvent, now = new Date()): void {
  record(fromScreenEvent(event), now);
}

/** Writes what is waiting. */
export const flushUsage = flushEvents;

let stopWatching: (() => void) | null = null;
let listening = false;

/** What the log looks at, read from the screen state (reactive inside an effect). */
export function screen(): UsageScreen {
  return {
    welcome: !!ui.welcome,
    adding: !!ui.adding,
    menuOpen: !!ui.menuOpen,
    shelf: ui.shelf ?? null,
    ritual: ui.ritual ? { id: ui.ritual.id } : null,
    tool: ui.tool ? { module: ui.tool.module, page: ui.tool.page } : null,
    book: ui.book ? { page: ui.book.page, module: ui.book.module, ritual: ui.book.ritual } : null,
    lanes: {
      left: { quick: ui.lanes.left.quick, panel: ui.lanes.left.panel ? { module: ui.lanes.left.panel.module, page: ui.lanes.left.panel.page } : null },
      right: { quick: ui.lanes.right.quick, panel: ui.lanes.right.panel ? { module: ui.lanes.right.panel.module, page: ui.lanes.right.panel.page } : null },
    },
    pinned: surfaces().filter((s) => s.kind === 'pinned' && s.module).map((s) => s.module!),
  };
}

/** Starts the log once the journal folder is open. `storage` is the plain one: no "Not saved" chip. */
export function startUsage(storage: Storage, version: string): void {
  stopWatching?.();
  startEvents(storage);
  usage({ event: 'start', what: version });
  let before: UsageScreen | null = null;
  let view = ui.view;
  let hidden = ui.hidden;
  stopWatching = $effect.root(() => {
    $effect(() => {
      const now = screen();
      for (const e of opensBetween(before, now)) usage(e);
      before = now;
    });
    // Full ⇄ Compact.
    $effect(() => {
      if (ui.view !== view) usage({ event: 'view', what: ui.view });
      view = ui.view;
    });
    // Overlay mode: Hidden on/off (Rust's hidden-changed sets ui.hidden).
    $effect(() => {
      if (ui.hidden !== hidden) usage({ event: ui.hidden ? 'hidden' : 'shown' });
      hidden = ui.hidden;
    });
  });
  // Registered once per page life, however often the app starts (Choose folder pressed twice).
  if (listening) return;
  listening = true;
  if (isTauri()) {
    // Window mode: minimised or restored (visibility.rs; hidden-changed covers overlay only).
    void listen<boolean>('minimised-changed', ({ payload }) => usage({ event: payload ? 'hidden' : 'shown' }));
    // Tray → Quit: Rust waits a moment for this.
    void listen('quitting', () => void flushUsage());
    // Minimised while it was loading: that change was sent before anyone listened.
    void getCurrentWindow().isMinimized().then((min) => { if (min) usage({ event: 'hidden' }); }).catch(() => {});
  }
  addEventListener('pagehide', () => void flushUsage());
}
