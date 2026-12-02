// Full · Compact (core/rules/view.ts has the rule and its reasons). This file keeps the
// countdown, remembers the view you chose (per PC, device prefs) and follows the monitor.
import { clickBehind, countdownEnds, pressHome, type BehindState, type View } from '../core/rules/view';
import { device, setDevice } from './settings.svelte';
import { closeForCompact, showToast, surfaces, ui } from './ui.svelte';

let first: number | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

const now = (): BehindState => ({ view: ui.view, auto: ui.autoCompact, first });
function apply(next: BehindState, remember: boolean): void {
  first = next.first;
  if (ui.view !== next.view || ui.autoCompact !== next.auto) {
    ui.view = next.view;
    ui.autoCompact = next.auto;
    ui.systemRow = false;
    if (next.view === 'compact') { ui.shelf = null; ui.menuOpen = false; }
  }
  if (remember && device.view !== next.view) setDevice({ view: next.view });
}

/** The Compact key (Full → Compact in one press: whatever is open closes with it) and the
 *  Full key (Compact → Full). Remembered. Something you're writing in keeps Full. */
export function toggleCompact(): void {
  clearTimeout(timer);
  if (ui.ritual || ui.welcome) return; // finished or cancelled first
  if (ui.view === 'full' && !closeForCompact()) {
    showToast('Still writing there: Compact waits');
    return;
  }
  apply(pressHome(now()), true);
}

/** Home or the Full key in Compact, or anything opening (a sheet, a tool, a full page): Full at once. */
export function toFull(): void {
  clearTimeout(timer);
  if (ui.view === 'compact') apply({ view: 'full', auto: false, first: null }, true);
}

/** Any press on the dashboard: in Compact that came from clicks behind, the way back to Full
 *  waits (it must never jump under the mouse while you use the menu or a page); the next click
 *  behind starts the countdown again. */
let lastPress = 0;
export function pressedDashboard(): void {
  lastPress = Date.now();
  if (ui.autoCompact) clearTimeout(timer);
}
/** A press the dashboard took a moment ago: the "click behind" is that same click (Rust can see
 *  it again once what it closed is gone and the button is still down). */
const SAME_CLICK_MS = 400;

/** A press on the dashboard closed something: the next click behind starts the count afresh. */
export function forgetClickBehind(): void {
  first = null;
}

/** Overlay mode: a click went to the app behind (Rust "clicked-through"). `closed`: that same
 *  click closed something (a sheet, the menu, Compact's row). Such a click never counts: the
 *  count starts once nothing is open (Chiesa 2 Dec: panel closed, then one click went Compact). */
export function onClickBehind(closed: boolean): void {
  const busy = closed || Date.now() - lastPress < SAME_CLICK_MS || !!ui.book || surfaces().some((s) => s.kind !== 'pinned');
  const { state, restart } = clickBehind(now(), Date.now(), device.fadeBehind, busy);
  apply(state, false);
  if (restart && device.fadeBehind > 0) {
    clearTimeout(timer);
    timer = setTimeout(() => apply(countdownEnds(now()), false), device.fadeBehind * 1000);
  }
}

/** Folds Compact's row of keys; says whether it was out. */
export function foldRow(): boolean {
  if (!ui.systemRow) return false;
  ui.systemRow = false;
  return true;
}

// Settings → "Compact on the main monitor" (on unless turned off): a dashboard at rest goes
// Compact when it moves to the main monitor and back to what it was on the side monitor.
// With something open (you moved it to work in that) it stays as it is.
let sideView: View | null = null;
export function monitorMoved(onMain: boolean): void {
  if (device.compactOnMain === false) return;
  if (onMain) {
    if (ui.view === 'compact' || surfaces().some((s) => s.kind !== 'pinned')) return;
    sideView = ui.view;
    clearTimeout(timer);
    apply({ view: 'compact', auto: false, first: null }, false);
  } else if (sideView) {
    clearTimeout(timer);
    apply({ view: sideView, auto: false, first: null }, true);
    sideView = null;
  }
}
