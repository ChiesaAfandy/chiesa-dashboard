// What was right-clicked can offer its own actions to the right-click menu
// (features/shell/ContextMenu.svelte): a journal line offers Done, Make Top 3,
// Move to…, Tag, Edit, Cancel, Archive. The thing's own contextmenu handler
// calls offerMenu(); the menu, listening on the window, takes them right after.
export type ContextItem = { icon: string; label: string; keys?: string; run: () => void };

let offered: ContextItem[] = [];

export const offerMenu = (items: ContextItem[]): void => void (offered = items);

/** The offered items, once: the next right-click starts empty. */
export function takeMenu(): ContextItem[] {
  const items = offered;
  offered = [];
  return items;
}
