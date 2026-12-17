// A line's actions that open something in its row (Move to…, Tag…, Edit) ask the row through this
// module-local store (G3, spec 2026-12-18-actions); the row watches it and opens its own picker or editor.

export type RowAsk = 'move' | 'tag' | 'edit';

let asked = $state<{ date: string; id: string; what: RowAsk } | null>(null);

export const rowAsk = {
  /** What the row with this page and id was asked to open, if anything. */
  for(at: { date: string; id: string }): RowAsk | null {
    return asked && asked.date === at.date && asked.id === at.id ? asked.what : null;
  },
  ask(at: { date: string; id: string }, what: RowAsk) {
    asked = { ...at, what };
  },
  /** The row took it. */
  done() {
    asked = null;
  },
};
