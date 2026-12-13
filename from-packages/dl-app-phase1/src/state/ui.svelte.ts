// What is open on screen right now, and the Undo toast.
// Esc always closes the topmost thing (see `back`).

import type { Result } from '../core/commands/registry';

export const ui = $state({
  /** Null while the app is starting; 'vault' when the journal folder must be chosen first. */
  stage: null as null | 'vault' | 'ready',
  /** The Home menu (the dock unfolded). */
  menuOpen: false,
  /** Which module's pages are shown on the shelf. */
  shelf: null as string | null,
  /** The open Panel. */
  panel: null as null | { module: string; page: string },
  /** The add line under the Today card. */
  adding: false,
  /** Overlay mode: transparent window, clicks pass through empty space. */
  overlay: localStorage.getItem('overlay') === 'on',
  toast: null as null | { text: string; undo?: () => Promise<void> },
});

/** Esc: close the topmost thing. Returns false when nothing was open. */
export function back(): boolean {
  if (ui.adding) ui.adding = false;
  else if (ui.panel) ui.panel = null;
  else if (ui.shelf) ui.shelf = null;
  else if (ui.menuOpen) ui.menuOpen = false;
  else return false;
  return true;
}

// ── Undo ────────────────────────────────────────────────────────────────────

const undoStack: Array<() => Promise<void>> = [];
let toastTimer: ReturnType<typeof setTimeout> | undefined;

/** Called after every command: remembers how to undo it and shows its toast. */
export function noteResult(result: Result): void {
  if (result.undo) {
    undoStack.push(result.undo);
    if (undoStack.length > 20) undoStack.shift();
  }
  if (result.toast) {
    ui.toast = { text: result.toast, undo: result.undo };
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (ui.toast = null), 10_000); // Undo stays for 10 seconds
  }
}

export async function undoLast(): Promise<void> {
  const undo = undoStack.pop();
  ui.toast = null;
  if (undo) await undo();
}

export function setOverlayMode(on: boolean): void {
  ui.overlay = on;
  localStorage.setItem('overlay', on ? 'on' : 'off');
}
