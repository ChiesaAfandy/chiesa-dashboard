// What is open on screen right now, and the Undo toast.
// Esc always closes the topmost thing (see `back`).

import type { Result } from '../core/commands/registry';
import { logError } from '../platform/native';
import { device, setDevice } from './settings.svelte';

export const ui = $state({
  /** Null while the app is starting; 'vault' when the journal folder must be chosen first;
   *  'failed' when starting threw (the error is in `problem`). */
  stage: null as null | 'vault' | 'ready' | 'failed',
  /** The last error nobody caught, shown on screen so a blank window never hides it. */
  problem: null as null | string,
  /** What starting is busy with; shown if starting takes long, so a hang says where. */
  starting: 'opening the journal folder',
  /** The Home menu (the dock unfolded). */
  menuOpen: false,
  /** Which module's pages are shown on the shelf. */
  shelf: null as string | null,
  /** The open Panel; `date` is for day pages showing another day. */
  panel: null as null | { module: string; page: string; date?: string },
  /** The Full page (the Book): which journal page, which day, a ritual shown as a whole spread,
   *  and a line to highlight (opened from Search). */
  book: null as null | { page: string; date?: string; ritual?: string; highlight?: string; module?: string },
  /** An open ritual (Close the day, quiet days). */
  ritual: null as null | { id: string; date?: string; dates?: string[] },
  /** The add line under the Today card. */
  adding: false,
  /** The peek (quick view) under the Home widgets: the open page as "module:page", or null when closed. */
  quick: null as string | null,
  /** Overlay mode: transparent window, clicks pass through empty space. */
  overlay: device.overlay,
  toast: null as null | { text: string; undo?: () => Promise<void> },
  /** A module says something is overdue (the Journal: the day is late): the Home diamond turns red. */
  alert: false,
  /** First launch: the welcome card (Figma "Home · first launch"). */
  welcome: false,
});

/** Esc: close the topmost thing. Returns false when nothing was open. */
export function back(): boolean {
  if (ui.welcome) ui.welcome = false;
  else if (ui.adding) ui.adding = false;
  else if (ui.ritual) ui.ritual = null;
  else if (ui.quick !== null) ui.quick = null;
  else if (ui.panel) ui.panel = null;
  else if (ui.book) ui.book = null;
  else if (ui.shelf) ui.shelf = null;
  else if (ui.menuOpen) ui.menuOpen = false;
  else return false;
  return true;
}

// ── Undo ────────────────────────────────────────────────────────────────────

const undoStack: Array<() => Promise<void>> = [];
let toastTimer: ReturnType<typeof setTimeout> | undefined;

export function showToast(text: string, undo?: () => Promise<void>): void {
  ui.toast = { text, undo };
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (ui.toast = null), 10_000); // Undo stays for 10 seconds
}

/** Called after every command: remembers how to undo it and shows its toast. */
export function noteResult(result: Result): void {
  if (result.undo) {
    undoStack.push(result.undo);
    if (undoStack.length > 20) undoStack.shift();
  }
  if (result.toast) showToast(result.toast, result.undo);
}

export async function undoLast(): Promise<void> {
  const undo = undoStack.pop();
  ui.toast = null;
  if (!undo) return;
  try {
    await undo();
    showToast('Undone');
  } catch (error) {
    showToast(error instanceof Error ? error.message : String(error));
  }
}

export function setOverlayMode(on: boolean): void {
  ui.overlay = on;
  setDevice({ overlay: on });
}

/** Puts an error on screen (message + where it came from). */
export function report(error: unknown): void {
  const text = error instanceof Error ? `${error.message}\n\n${error.stack ?? ''}` : String(error);
  console.error(error);
  ui.problem = text;
  void logError(text);
}
