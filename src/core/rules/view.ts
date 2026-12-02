// Full · Compact · Hidden (decided 2 Dec 2026, Figma page 4 "Hide · Quiet · Overlay", round 3;
// "Quiet" renamed Compact and the keys reworked the same evening, 1.5.1).
//
//   Full     the cards, the big clock, the dock unfolded around Home, the row of keys bottom right.
//   Compact  a small clock (the Focus key beside it, the pill), Home alone in the middle, the
//            More key. In with the Compact key (closing whatever is open), right-click, Ctrl+K,
//            or the main monitor (Settings). Out only with the small clock or the Full key
//            (Chiesa 2 Dec 22.49). Home keeps its menu; pages and sheets open as full pages and
//            closing them comes back to Compact. Remembered.
//   Hidden   a separate toggle (Hide, the tray, Ctrl+Alt+H): only a Show key, bottom left.
//
// Nothing changes by itself on a single click on the app behind (a missed click is safe).
// Two clicks on the app behind (a double-click counts as one) step into Compact for a moment:
// it comes back to Full a few seconds after the last click behind (Settings), unless you
// chose Compact yourself. A click that closes something never counts: the count starts once
// nothing is open. In Full, Home stays the menu button it always was.
//
// Pure functions, no Svelte: state/view.svelte.ts feeds them, tests/view.test.ts checks them.

export type View = 'full' | 'compact';

/** Clicks closer together than this are one double-click. */
export const DOUBLE_CLICK_MS = 500;
/** The second click behind has to come within this of the first. */
export const PAIR_MS = 10_000;

export interface BehindState {
  view: View;
  /** Compact that came from clicks behind (returns by itself), not from Home. */
  auto: boolean;
  /** When the first click behind of a possible pair came, or null. */
  first: number | null;
}

/** What a click on the app behind does. `wait`: Settings, seconds (0 = off, -1 = stays until you come back). */
export function clickBehind(s: BehindState, now: number, wait: number, busy: boolean): { state: BehindState; restart: boolean } {
  // Off, a full page or something open (a panel being written in): clicks behind change nothing.
  if (wait === 0 || busy) return { state: { ...s, first: null }, restart: false };
  // In Compact from clicks behind: each further click restarts the countdown.
  if (s.view === 'compact') return { state: s, restart: s.auto };
  if (s.first !== null && now - s.first < DOUBLE_CLICK_MS) return { state: s, restart: false }; // a double-click: still one
  if (s.first !== null && now - s.first <= PAIR_MS) return { state: { view: 'compact', auto: true, first: null }, restart: true };
  return { state: { ...s, first: now }, restart: false };
}

/** The countdown ran out: automatic Compact goes back to Full; Compact you chose stays. */
export function countdownEnds(s: BehindState): BehindState {
  return s.view === 'compact' && s.auto ? { view: 'full', auto: false, first: null } : s;
}

/** In Compact (Home, or a page opening) → Full; in Full (the Compact key) → Compact you chose. */
export function pressHome(s: BehindState): BehindState {
  return s.view === 'compact' ? { view: 'full', auto: false, first: null } : { view: 'compact', auto: false, first: null };
}
