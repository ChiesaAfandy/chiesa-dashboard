// What is open on screen right now, and the Undo toast.
// Esc always closes the topmost thing (see `back`).
//
// What can be open and how each closes is the surface model (core/rules/surfaces.ts,
// docs/00-compass.md): every open/close/Esc/press-outside goes through
// `closeSurface` and `dismissPress` below.
//
// Home has two lanes, left and right (the sides widgets sit on). Each lane
// holds one thing at a time: a peek or a panel. Opening something on a lane
// replaces what was there; the other lane stays. So the Journal (left) and
// the Calendar (right) can each have a peek or a panel open side by side;
// two modules on the same side take turns. `ui.quick` and `ui.panel` read and
// write the lane last used (setting one finds its lane by itself).

import type { Result } from '../core/commands/registry';
import { escModule, openSurfaces, pressCloses, type Kind, type SurfaceId } from '../core/rules/surfaces';
import { logError } from '../platform/native';
import { device, setDevice } from './settings.svelte';

const state = $state({
  /** Null while the app is starting; 'vault' when the journal folder must be chosen first;
   *  'failed' when starting threw (the error is in `problem`). */
  stage: null as null | 'vault' | 'ready' | 'failed',
  /** The last error nobody caught, shown on screen so a blank window never hides it. */
  problem: null as null | string,
  /** What starting is busy with; shown if starting takes long, so a hang says where. */
  starting: 'opening the journal folder',
  /** The Home menu (the dock unfolded). */
  menuOpen: false,
  /** Full or Compact (core/rules/view.ts; the Compact key goes in, Home comes back; remembered per PC). */
  view: (device.view === 'compact' || device.view === 'quiet' ? 'compact' : 'full') as 'full' | 'compact',
  /** Compact that came from two clicks on the app behind: it returns to Full by itself. */
  autoCompact: false,
  /** Compact: the row of keys beside the More key is out (a click toggles it, 2 Dec). */
  systemRow: false,
  /** Which module's pages are shown on the shelf. */
  shelf: null as string | null,
  /** The two lanes of Home: a peek ("module:page") or a panel in each. */
  lanes: {
    left: { quick: null as string | null, panel: null as null | PanelRef },
    right: { quick: null as string | null, panel: null as null | PanelRef },
  },
  /** A centre tool (Search, Capture): over the middle, no lane, Esc closes it first. */
  tool: null as null | PanelRef,
  /** The lane opened last: Esc closes it first. */
  recent: 'left' as Side,
  /** The peek page each module showed last ("calendar" → "calendar:week"): its card's "Peek ›" opens it. */
  lastPeek: {} as Record<string, string>,
  /** The day picked on one side while both are open, followed by the other side (null = today). */
  day: null as string | null,
  /** Whether the two sides follow each other's day (the ⇄ mark). */
  linked: true,
  /** The Full page (the Book): which journal page, which day, a ritual shown as a whole spread,
   *  and a line to highlight (opened from Search). */
  book: null as null | { page: string; date?: string; ritual?: string; highlight?: string; module?: string; back?: Lanes },
  /** An open ritual (Close the day, Quiet days). */
  ritual: null as null | { id: string; date?: string; dates?: string[] },
  /** The add line under the Today card. */
  adding: false,
  /** Overlay mode: transparent window, clicks pass through empty space. */
  overlay: device.overlay,
  toast: null as null | { text: string; undo?: () => Promise<void>; action?: { label: string; run: () => void } },
  /** A module says something is overdue (the Journal: the day is late): the Home diamond turns red. */
  alert: false,
  /** When the last change was made (ms): a natural break for a little reminder (NextChip). */
  lastChange: 0,
  /** Hidden (a toggle; compass §11 rule 8): overlay mode keeps only the Show key. */
  hidden: false,
  /** On the main monitor for a while (state/placement.svelte.ts; Ctrl+Alt+M). */
  onMain: false,
  /** How many monitors there are: the Monitor key shows from two. */
  monitors: 1,
  /** The day each module's small sheet shows, when not today (flow review S1/S2). */
  sheetDay: {} as Record<string, string | undefined>,
  sheetHighlight: null as string | null,
  /** First launch: the welcome card (Figma "Home · first launch"). */
  welcome: false,
});

export type Side = 'left' | 'right';
type Lanes = { lanes: Record<Side, { quick: string | null; panel: PanelRef | null }>; recent: Side };
/** An open panel; `date` is for day pages showing another day. */
export type PanelRef = { module: string; page: string; date?: string };

/** Which lane a peek or a panel goes to (set by boot, which knows the modules). */
let laneOf: (what: { quick: string } | { panel: PanelRef }) => Side = () => 'left';
export const setLaneOf = (fn: typeof laneOf) => void (laneOf = fn);

const other = (side: Side): Side => (side === 'left' ? 'right' : 'left');
const filled = (side: Side) => state.lanes[side].quick !== null || state.lanes[side].panel !== null;

/** Closes both lanes (a full page, a ritual); returns what was open, so Esc can bring it back. */
export function clearLanes(): Lanes | undefined {
  const was = filled('left') || filled('right') ? { lanes: $state.snapshot(state.lanes), recent: state.recent } : undefined;
  for (const side of ['left', 'right'] as const) state.lanes[side] = { quick: null, panel: null };
  return was;
}

/** A centre tool's kind (boot knows the pages): Search, Capture, Shortcuts are light. */
let toolKind: (tool: PanelRef) => Kind = () => 'light';
export const setToolKind = (fn: typeof toolKind) => void (toolKind = fn);

/** Everything open, top first, with its kind (core/rules/surfaces.ts). */
/** Cards opened on demand that stay while you work (pinned surfaces): the Focus card. Home registers them. */
const pinnedCards = new Map<string, { open: () => boolean; close: () => void }>();
export function registerPinned(name: string, card: { open: () => boolean; close: () => void }): () => void {
  pinnedCards.set(name, card);
  return () => pinnedCards.delete(name);
}
const openPinned = () => [...pinnedCards].filter(([, card]) => card.open()).map(([name]) => name);
export const surfaces = () => openSurfaces({ ...state, pinned: openPinned() }, toolKind);

/** Which module Esc closes next (its Close button shows the Esc key), or null. */
export const escTarget = (): string | null => escModule(surfaces());

/** Closes one surface. Esc, a press outside and the overlay's click-through all come here. */
export function closeSurface(id: SurfaceId): void {
  if (id === 'welcome') state.welcome = false;
  else if (id === 'adding') state.adding = false;
  else if (id === 'ritual') state.ritual = null;
  else if (id === 'tool') state.tool = null;
  else if (id.startsWith('peek:') || id.startsWith('panel:')) {
    const side = id.split(':')[1] as Side;
    state.lanes[side][id.startsWith('peek:') ? 'quick' : 'panel'] = null;
    if (!filled(side) && filled(other(side))) state.recent = other(side);
  } else if (id === 'book') {
    // A full page opened from a peek or panel goes back to them.
    if (state.book?.back) {
      Object.assign(state.lanes, state.book.back.lanes);
      state.recent = state.book.back.recent;
    }
    state.book = null;
  } else if (id.startsWith('card:')) pinnedCards.get(id.slice(5))?.close();
  else if (id === 'shelf') state.shelf = null;
  else if (id === 'menu') {
    state.menuOpen = false;
    state.shelf = null;
  }
}

/** Surfaces with something being written in them: a text field with text, or [data-draft]. Kept on a press outside. */
function busySurfaces(): Set<SurfaceId> {
  const busy = new Set<SurfaceId>();
  if (typeof document === 'undefined') return busy;
  for (const root of document.querySelectorAll('[data-surface]')) {
    // You're writing in it: the text field you're in (it has focus) holds text, or the page
    // marks a draft. Not saved values (Settings' times, 22 Nov: they kept Settings open for
    // ever), not numbers or checkboxes, not throwaway fields like Search and filters.
    const field = document.activeElement;
    const writing = !!field && root.contains(field) && field.matches('input:not([type]):not([data-throwaway]), input[type=text]:not([data-throwaway]), textarea:not([data-throwaway]), [contenteditable=true]')
      && ((field as HTMLInputElement).value ?? field.textContent ?? '').trim() !== '';
    const typing = writing || !!root.querySelector('[data-draft]');
    if (typing) root.getAttribute('data-surface')!.split(' ').forEach((id) => busy.add(id));
  }
  return busy;
}

/**
 * A press anywhere (App.svelte) or a click through to the app behind (overlay):
 * closes the light surfaces it landed outside of. `inside`: the surfaces under the
 * press ([data-surface]); `modules`: the cards under it ([data-module], they opened them);
 * `sides`: the Home column it landed in ([data-side]).
 */
/** Closes what a press closes; says how many things it closed. */
export function dismissPress(inside: Set<SurfaceId> = new Set(), modules: Set<string> = new Set(), sides: Set<Side> = new Set(), bare = false): number {
  const closing = pressCloses(surfaces(), inside, modules, sides, busySurfaces(), bare);
  for (const id of closing) closeSurface(id);
  return closing.length;
}

/** The Compact key: closes everything open at once (sheets, tools, the full page, the menu),
 *  except the Focus card (pinned: Compact keeps it) and anything finished-or-cancelled (modal).
 *  Something you're writing in stays open: returns false then, and the view stays Full. */
export function closeForCompact(): boolean {
  if (surfaces().some((s) => s.kind === 'modal')) return false;
  // A full page opened from a sheet gives the sheet back when it closes: go round again.
  for (let round = 0; round < 3; round++) {
    const busy = busySurfaces();
    const closing = surfaces().filter((s) => (s.kind === 'light' || s.kind === 'page') && !busy.has(s.id));
    if (!closing.length) break;
    closing.forEach((s) => closeSurface(s.id));
  }
  return !surfaces().some((s) => s.kind === 'light' || s.kind === 'page');
}

/** Overlay mode: a press outside would close something now (so that press lands on the
 *  dashboard and only closes it, instead of also going to the app behind). */
export function pressWouldClose(): boolean {
  if (state.systemRow) return true; // Compact's row of keys folds away first, the same way
  return pressCloses(surfaces(), new Set(), new Set(), new Set(), busySurfaces(), true).length > 0;
}

/** Both sides open: the linked day can apply. */
export const bothOpen = () => filled('left') && filled('right');

/** Closes one module's peek or panel, wherever it is. */
export function closeModule(module: string): void {
  for (const side of ['left', 'right'] as const) {
    const lane = state.lanes[side];
    if (lane.panel?.module === module) lane.panel = null;
    if (lane.quick?.split(':')[0] === module) lane.quick = null;
  }
}

/**
 * `ui`: the state, with `quick` and `panel` as the lane last used. Writing
 * one puts it on its own lane (replacing what was there) and makes that lane
 * the recent one; writing null closes the recent lane's one.
 */
export const ui = new Proxy(state, {
  get(target, key) {
    if (key === 'esc') return escTarget();
    if (key === 'quick' || key === 'panel') {
      const lanes = target.lanes;
      return lanes[target.recent][key] ?? lanes[other(target.recent)][key];
    }
    return Reflect.get(target, key);
  },
  set(target, key, value) {
    if (key === 'quick' || key === 'panel') {
      const lanes = target.lanes;
      if (value === null) {
        const side = lanes[target.recent][key] !== null ? target.recent : other(target.recent);
        lanes[side][key] = null;
      } else {
        const side = laneOf(key === 'quick' ? { quick: value } : { panel: value });
        lanes[side] = key === 'quick' ? { quick: value, panel: null } : { quick: null, panel: value };
        target.recent = side;
        if (key === 'quick') target.lastPeek[value.split(':')[0]] = value;
      }
      return true;
    }
    return Reflect.set(target, key, value);
  },
}) as typeof state & { quick: string | null; panel: PanelRef | null; readonly esc: string | null };

/** Esc: closes the topmost thing (core/rules/surfaces.ts gives the order). Returns false when nothing was open. */
export function back(): boolean {
  const top = surfaces()[0];
  if (!top) return false;
  closeSurface(top.id);
  return true;
}

// ── Undo ────────────────────────────────────────────────────────────────────

// The last 20 changes, newest last. Undo (the toast's button, or Ctrl+Z on the dashboard)
// takes back one per press and says what it took back.
const undoStack: Array<{ undo: () => Promise<void>; what: string }> = [];
function remember(undo: () => Promise<void>, what: string): void {
  undoStack.push({ undo, what });
  if (undoStack.length > 20) undoStack.shift();
}
let toastTimer: ReturnType<typeof setTimeout> | undefined;

export function showToast(text: string, undo?: () => Promise<void>, action?: { label: string; run: () => void }): void {
  ui.toast = { text, undo, action };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (ui.toast = null), 10_000); // Undo stays for 10 seconds
}

/** A toast whose Undo isn't a command (a saved report): it goes on the same undo stack. */
/** `name`: what "Undone: …" says, when the toast's own text would be out of date after the undo (a count). */
export function showUndoable(text: string, undo: () => Promise<void>, action?: { label: string; run: () => void }, name = text): void {
  remember(undo, name);
  showToast(text, undo, action);
}


/** Called after every command: remembers how to undo it and shows its toast. */
export function noteResult(result: Result): void {
  state.lastChange = Date.now();
  if (result.undo) {
    remember(result.undo, result.toast ?? 'the last change');
  }
  if (result.toast) showToast(result.toast, result.undo);
  // A change without its own toast: an older toast's Undo would now take back this change, so it goes.
  else if (result.undo && ui.toast?.undo) ui.toast = null;
}

/** What the undo toast names: the change's own toast without its glyph and without
 *  whole sentences ("Day closed · tomorrow's top 3 is ready. Good night." → "Day closed"). */
export function undoneName(what: string): string {
  const parts = what.replace(/^[✓✕›◆◇]\s*/, '').split(' · ');
  const kept = parts.filter((part, i) => i === 0 || !/\.(\s|$)/.test(part));
  return kept.join(' · ');
}

export async function undoLast(): Promise<void> {
  const last = undoStack.pop();
  ui.toast = null;
  if (!last) return showToast('Nothing to undo');
  try {
    await last.undo();
    showToast(`Undone: ${undoneName(last.what)}`); // "Undone: Done · Call the venue"
  } catch (error) {
    showToast(error instanceof Error ? error.message : String(error));
  }
}

export function setOverlayMode(on: boolean): void {
  ui.overlay = on;
  if (!on) ui.hidden = false; // Hidden in overlay is drawn here; Rust clears its side in set_overlay
  setDevice({ overlay: on });
}

/** Puts an error on screen (message + where it came from). */
export function report(error: unknown): void {
  const text = error instanceof Error ? `${error.message}\n\n${error.stack ?? ''}` : String(error);
  console.error(error);
  ui.problem = text;
  void logError(text);
}

// The app wires itself together at start (boot sets the lane rule in ui, modules
// register once). Swapping one of these in place while running would leave the
// halves pointing at different copies, so a change here reloads the page instead.
import.meta.hot?.accept(() => location.reload());
