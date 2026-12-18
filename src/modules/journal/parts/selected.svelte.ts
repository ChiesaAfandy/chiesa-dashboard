// Which journal line is picked (report 26 Nov: buttons only on the line you clicked, not on every
// hovered one). One at a time across the app; a press outside the lines lets go of it.

let id = $state<string | null>(null);

export const selection = {
  get id() {
    return id;
  },
  pick(next: string | null) {
    id = next;
  },
};

/** No line picked (the Journal's reset). */
export const resetSelection = () => void (id = null);

if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', (event) => {
    const target = event.target as Element | null;
    if (id && !target?.closest?.('[data-row], [role="menu"], [role="dialog"]')) id = null;
  }, true);
}
