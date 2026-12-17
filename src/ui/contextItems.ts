// What was right-clicked, and what is selected, for the one action list (G3, spec 2026-12-18-actions):
// a journal line or an outside event says what it is; the right-click menu (features/shell/ContextMenu.svelte)
// lists that kind's actions, and Ctrl+K lists the selected line's.
// The core's item kinds are in core/commandList.ts (ITEM_KINDS); here they're plain words, so the parts
// layer needs nothing from above.
/** A thing an action can be done to: its kind (`line`, `outside-event`) and the item itself. */
export interface Pointed {
  kind: string;
  item: unknown;
}

let pointed: Pointed | null = null;
/** The item tells the right-click menu what it is (its own contextmenu handler, before the menu's). */
export const pointAt = (what: Pointed | null): void => void (pointed = what);
/** What was pointed at, once: the next right-click starts empty (a right-click on empty space shows no item's actions). */
export function takePointed(): Pointed | null {
  const what = pointed;
  pointed = null;
  return what;
}

let selected: Pointed | null = null;
/** The selected item (a picked journal line), kept apart from the right-clicked one; null when it's let go. */
export const selectItem = (what: Pointed | null): void => void (selected = what);
/** The selected item now (Ctrl+K copies it when it opens). */
export const selectedItem = (): Pointed | null => selected;
