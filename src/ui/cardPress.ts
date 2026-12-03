// A Home card you can click to open its sheet (Today, This week, Focus): it answers like a key
// (3 Dec). A press on the card itself gives a little; a press on something inside it (a tick, a
// day, a button) leaves the card still, so only that thing answers. Styles: controls.css [data-card].
const INNER = 'button, input, select, textarea, label, a, .menu, [role="menu"]';

export function cardPress(node: HTMLElement) {
  node.dataset.card = '';
  const up = () => delete node.dataset.pressing;
  const down = (event: PointerEvent) => {
    if (event.button === 0 && !(event.target as Element).closest(INNER)) node.dataset.pressing = '';
  };
  node.addEventListener('pointerdown', down);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', up);
  node.addEventListener('pointerleave', up);
  return {
    destroy() {
      node.removeEventListener('pointerdown', down);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      node.removeEventListener('pointerleave', up);
    },
  };
}

/** A click on a Home card toggles its sheet (Chiesa 3 Dec 14.16: the second click closes it, like a
 *  toggle key). Open › inside the card only ever opens. */
export function toggleSheet(ctx: { view: { lanes: Record<'left' | 'right', { quick: string | null; panel: null | { module: string } }> }; peek(module: string): void; close(module?: string): void }, module: string): void {
  const open = Object.values(ctx.view.lanes).some((l) => l.quick?.split(':')[0] === module || l.panel?.module === module);
  if (open) ctx.close(module);
  else ctx.peek(module);
}
