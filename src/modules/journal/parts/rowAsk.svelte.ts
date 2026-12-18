// A line's actions that open something in its row (Move to…, Tag…, Edit) ask the row through this
// module-local store (G3, spec 2026-12-18-actions); the row watches it and opens its own picker or editor.
// $state.raw, not $state: a deep $state would wrap the row token in a proxy, and the identity check would never match.

export type RowAsk = 'move' | 'tag' | 'edit';

type At = { date: string; id: string; row?: object };
let asked = $state.raw<{ date: string; id: string; row?: object; what: RowAsk } | null>(null);

export const rowAsk = {
  /** What this row (its page, id and own token) was asked to open, if anything. The token picks the copy that was
   *  right-clicked or selected when the same line is on screen twice (a sheet and its panel; review of PR #36). */
  for(at: At, row: object): RowAsk | null {
    return asked && asked.date === at.date && asked.id === at.id && (!asked.row || asked.row === row) ? asked.what : null;
  },
  ask(at: At, what: RowAsk) {
    asked = { date: at.date, id: at.id, row: at.row, what };
  },
  /** The row took it. */
  done() {
    asked = null;
  },
};
