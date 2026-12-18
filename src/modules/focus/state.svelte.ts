// Is the Focus card open on Home (under the Today card)? It also shows by
// itself while a timer runs or a session just ended.
export const focusUi = $state({ open: false });

/** Focus's file-level state, reset in one place (foundation C1.4): setup calls this first. */
export function resetFocus(): void {
  focusUi.open = false;
}
