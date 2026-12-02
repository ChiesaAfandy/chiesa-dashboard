// Full · Quiet (core/rules/view.ts has the rule and its reasons). This file keeps the
// countdown and remembers the view you chose (per PC, device prefs).
import { clickBehind, countdownEnds, pressHome, type BehindState } from '../core/rules/view';
import { device, setDevice } from './settings.svelte';
import { surfaces, ui } from './ui.svelte';

let first: number | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

const now = (): BehindState => ({ view: ui.view, auto: ui.autoQuiet, first });
function apply(next: BehindState, remember: boolean): void {
  first = next.first;
  if (ui.view !== next.view || ui.autoQuiet !== next.auto) {
    ui.view = next.view;
    ui.autoQuiet = next.auto;
    if (next.view === 'quiet') { ui.shelf = null; ui.menuOpen = false; }
  }
  if (remember && device.view !== next.view) setDevice({ view: next.view });
}

/** The Quiet key goes in; Home (in Quiet) comes back. Remembered. */
export function toggleQuiet(): void {
  clearTimeout(timer);
  apply(pressHome(now()), true);
}

/** Home in Quiet, or anything opening (a sheet, a tool, a full page): Full at once. */
export function toFull(): void {
  clearTimeout(timer);
  if (ui.view === 'quiet') apply({ view: 'full', auto: false, first: null }, true);
}

/** Overlay mode: a click went to the app behind (Rust "clicked-through"). */
export function onClickBehind(): void {
  const busy = !!ui.book || surfaces().some((s) => s.kind !== 'pinned');
  const { state, restart } = clickBehind(now(), Date.now(), device.fadeBehind, busy);
  apply(state, false);
  if (restart && device.fadeBehind > 0) {
    clearTimeout(timer);
    timer = setTimeout(() => apply(countdownEnds(now()), false), device.fadeBehind * 1000);
  }
}
