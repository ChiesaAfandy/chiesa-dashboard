// The hover list's door (foundation D9, D16): a thing that sums up a count on Home marks itself
// with `use:tipList`, and the one tooltip (Tooltips.svelte) shows its list with the same show,
// hide and delay as a tip: no focus taken, not in the Esc or stacking order, hidden on any key or press.
import type { HoverRows } from './hoverList';

export interface TipListOptions {
  /** The rows, read when the list shows. */
  list: () => HoverRows | null;
  /** At once on pointer enter (the clock), instead of after the tooltip's delay. */
  now?: boolean;
  /** What the list is placed against (the clock as a whole); default the marked element. */
  anchor?: () => Element | null | undefined;
  /** Beside the anchor (right, or left when there's no room) instead of above or below it. */
  beside?: boolean;
  /** Elements with the same key are one target (a clash group's lines): moving between them keeps the list. */
  key?: string;
}

const lists = new WeakMap<Element, TipListOptions>();

export function tipListOf(el: Element): TipListOptions | undefined {
  return lists.get(el);
}

/** `use:tipList={{ list: () => rows }}`; null leaves the element without a list. */
export function tipList(el: Element, options: TipListOptions | null) {
  const set = (o: TipListOptions | null) => {
    if (o) { lists.set(el, o); el.setAttribute('data-tip-list', ''); }
    else { lists.delete(el); el.removeAttribute('data-tip-list'); }
  };
  set(options);
  return { update: set, destroy: () => set(null) };
}
