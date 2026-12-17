// What was right-clicked can offer its own actions to the right-click menu
// (features/shell/ContextMenu.svelte): a journal line offers Done, Make Top 3,
// Move to…, Tag, Edit, Cancel, Archive. The thing's own contextmenu handler
// calls offerMenu(); the menu, listening on the window, takes them right after.
export type ContextItem = { icon: string; label: string; keys?: string; run: () => void };
/** An offered item, or 'line' for a divider between groups. */
export type Offered = ContextItem | 'line';

let offered: Offered[] = [];

export const offerMenu = (items: Offered[]): void => void (offered = items);

/** The offered items, once: the next right-click starts empty. */
export function takeMenu(): Offered[] {
  const items = offered;
  offered = [];
  return items;
}

// G3 (spec 2026-12-18-actions): the item under the mouse, and the selected one, for the one action list.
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
