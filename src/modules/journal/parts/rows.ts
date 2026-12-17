// The Journal's module-local row store (G3, spec 2026-12-18-actions): each mounted row puts the facts its
// actions need here under its page and id, and takes them out when it unmounts. The line actions (actions.ts)
// read them by the item ({ date, id }) the core hands them; the core only passes the item along.
// A plain map, not $state: it's read when a menu opens or an action runs, never drawn, and a row's $effect
// that wrote reactive state here would see stale values inside one flush (18 Dec: every row but the last vanished).

import type { Entry } from '../../../core/model';

export interface RowFacts {
  entry: Entry;
  inTop3: boolean;
}

const keyOf = (at: { date: string; id: string }) => `${at.date}|${at.id}`;
/** One list per line: the same line can be on screen twice (a sheet and its panel); the last one mounted answers. */
const rows = new Map<string, RowFacts[]>();

/** Puts a mounted row's facts in; returns what takes them out again (a row's $effect calls both). */
export function putRow(at: { date: string; id: string }, facts: RowFacts): () => void {
  const key = keyOf(at);
  rows.set(key, [...(rows.get(key) ?? []), facts]);
  return () => {
    const left = (rows.get(key) ?? []).filter((f) => f !== facts);
    if (left.length) rows.set(key, left);
    else rows.delete(key);
  };
}

/** The facts of a line on screen, or undefined when it isn't mounted. */
export const rowOf = (at: { date: string; id: string }): RowFacts | undefined => rows.get(keyOf(at))?.at(-1);
