// One Tab stop for a group of buttons, arrows inside (foundation F7; 1.7.1: the calendar colours
// and the work days were a Tab stop each). The chosen button (aria-checked / aria-pressed /
// aria-selected = true, else the first) takes Tab; ← → ↑ ↓ Home End move between them;
// Space or Enter presses, as with any button.
export function arrowGroup(node: HTMLElement) {
  const buttons = () => [...node.querySelectorAll<HTMLButtonElement>('button:not(:disabled)')];
  const chosen = (b: HTMLButtonElement) => ['aria-checked', 'aria-pressed', 'aria-selected'].some((a) => b.getAttribute(a) === 'true');
  const settle = (focused?: HTMLButtonElement) => {
    const list = buttons();
    const stop = focused ?? list.find(chosen) ?? list[0];
    for (const b of list) b.tabIndex = b === stop ? 0 : -1;
  };
  const onkeydown = (event: KeyboardEvent) => {
    const list = buttons();
    const at = list.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
    const to = step ? (at + step + list.length) % list.length : event.key === 'Home' ? 0 : event.key === 'End' ? list.length - 1 : -1;
    if (to < 0) return;
    event.preventDefault();
    settle(list[to]);
    list[to].focus();
  };
  const onfocusout = (event: FocusEvent) => {
    if (!node.contains(event.relatedTarget as Node)) settle();
  };
  settle();
  const watch = new MutationObserver(() => {
    if (!node.contains(document.activeElement)) settle();
  });
  watch.observe(node, { attributes: true, subtree: true, attributeFilter: ['aria-checked', 'aria-pressed', 'aria-selected', 'disabled'] });
  node.addEventListener('keydown', onkeydown);
  node.addEventListener('focusout', onfocusout);
  return {
    destroy() {
      watch.disconnect();
      node.removeEventListener('keydown', onkeydown);
      node.removeEventListener('focusout', onfocusout);
    },
  };
}
