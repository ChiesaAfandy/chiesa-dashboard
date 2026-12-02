// Full · Quiet · Hidden (decided 2 Dec 2026, Figma page 4 "Hide · Quiet · Overlay", round 3).
//
//   Full    the cards, the big clock, the dock unfolded around Home, the Settings key.
//   Quiet   a small clock (the Focus key beside it, the pill), Home alone in the middle,
//           the Settings key. In with the Quiet key (the Settings row, right-click, Ctrl+K);
//           out only with Home (Chiesa 2 Dec), or when something opens. Remembered.
//   Hidden  a separate toggle (Hide, the tray, Ctrl+Alt+H): only a Show key, bottom left.
//
// Nothing changes by itself on a single click on the app behind (a missed click is safe).
// Two clicks on the app behind (a double-click counts as one) step into Quiet for a moment:
// it comes back to Full a few seconds after the last click behind (Settings), unless you
// chose Quiet yourself. In Full, Home stays the menu button it always was.
//
// Pure functions, no Svelte: state/view.svelte.ts feeds them, tests/view.test.ts checks them.

export type View = 'full' | 'quiet';

/** Clicks closer together than this are one double-click. */
export const DOUBLE_CLICK_MS = 500;
/** The second click behind has to come within this of the first. */
export const PAIR_MS = 10_000;

export interface BehindState {
  view: View;
  /** Quiet that came from clicks behind (returns by itself), not from Home. */
  auto: boolean;
  /** When the first click behind of a possible pair came, or null. */
  first: number | null;
}

/** What a click on the app behind does. `wait`: Settings, seconds (0 = off, -1 = stays until you come back). */
export function clickBehind(s: BehindState, now: number, wait: number, busy: boolean): { state: BehindState; restart: boolean } {
  // Off, a full page or something open (a panel being written in): clicks behind change nothing.
  if (wait === 0 || busy) return { state: { ...s, first: null }, restart: false };
  // In Quiet from clicks behind: each further click restarts the countdown.
  if (s.view === 'quiet') return { state: s, restart: s.auto };
  if (s.first !== null && now - s.first < DOUBLE_CLICK_MS) return { state: s, restart: false }; // a double-click: still one
  if (s.first !== null && now - s.first <= PAIR_MS) return { state: { view: 'quiet', auto: true, first: null }, restart: true };
  return { state: { ...s, first: now }, restart: false };
}

/** The countdown ran out: automatic Quiet goes back to Full; Quiet you chose stays. */
export function countdownEnds(s: BehindState): BehindState {
  return s.view === 'quiet' && s.auto ? { view: 'full', auto: false, first: null } : s;
}

/** In Quiet (Home, or a page opening) → Full; in Full (the Quiet key) → Quiet you chose. */
export function pressHome(s: BehindState): BehindState {
  return s.view === 'quiet' ? { view: 'full', auto: false, first: null } : { view: 'quiet', auto: false, first: null };
}
