// When things on a day happen at the same time (R12 D16–D19, 9 Dec).
// One rule for every place that shows time: a thing without an end lasts an
// hour (how the clock ring and the hour grid already draw it), and two things
// clash when those spans overlap. Back to back (14.00–15.00, then 15.00) is
// not a clash.
//
//   lanes()    the hour grid and the clock ring: each thing gets the first
//              lane free at its start (greedy column packing, Google style),
//              and `of` = how many lanes its clash group needs.
//   brackets() lists: which rows of a clash group start, continue or end it,
//              so a thin bracket can join them (a group, not a warning).
//   clashing() the pill: the other things overlapping one thing ("+1").

import { minutesOf } from '../dates/time';

export interface Timed {
  time?: string;
  end?: string;
}

/** Minutes from midnight; an end before the start runs past midnight. */
export function spanOf(item: Timed): { start: number; end: number } | null {
  if (!item.time) return null;
  const start = minutesOf(item.time);
  let end = item.end ? minutesOf(item.end) : start + 60;
  if (end <= start) end = item.end ? end + 24 * 60 : start + 60;
  return { start, end };
}

const overlap = (a: { start: number; end: number }, b: { start: number; end: number }) => a.start < b.end && b.start < a.end;

export function overlaps(a: Timed, b: Timed): boolean {
  const x = spanOf(a);
  const y = spanOf(b);
  return !!x && !!y && overlap(x, y);
}

export interface Lane {
  /** 0 = first lane (full width when alone, the outer ring). */
  lane: number;
  /** Lanes its clash group uses (1 = alone). */
  of: number;
}

/** A lane for every timed item (untimed: null), in the order given. */
export function lanes<T extends Timed>(items: T[]): (Lane | null)[] {
  const order = items
    .map((item, index) => ({ index, span: spanOf(item) }))
    .filter((x): x is { index: number; span: { start: number; end: number } } => !!x.span)
    .sort((a, b) => a.span.start - b.span.start || b.span.end - a.span.end);
  const out: (Lane | null)[] = items.map(() => null);
  let group: typeof order = [];
  let groupEnd = -1;
  let ends: number[] = []; // per lane: when it is free again
  const close = () => {
    const of = Math.max(1, ...group.map((g) => (out[g.index]?.lane ?? 0) + 1));
    for (const g of group) out[g.index] = { lane: out[g.index]!.lane, of };
    group = [];
    ends = [];
  };
  for (const x of order) {
    if (group.length && x.span.start >= groupEnd) close();
    let lane = ends.findIndex((free) => free <= x.span.start);
    if (lane === -1) lane = ends.length;
    ends[lane] = x.span.end;
    out[x.index] = { lane, of: 1 };
    group.push(x);
    groupEnd = Math.max(groupEnd, x.span.end);
  }
  if (group.length) close();
  return out;
}

export type Bracket = 'start' | 'mid' | 'end';

/** For a list in time order: where each row sits in a run of clashing rows (none when alone). */
export function brackets<T extends Timed>(items: T[]): (Bracket | undefined)[] {
  const out: (Bracket | undefined)[] = items.map(() => undefined);
  let i = 0;
  while (i < items.length) {
    const first = spanOf(items[i]);
    if (!first) { i++; continue; }
    let end = first.end;
    let j = i + 1;
    while (j < items.length) {
      const next = spanOf(items[j]);
      if (!next || next.start >= end) break;
      end = Math.max(end, next.end);
      j++;
    }
    if (j - i > 1) for (let k = i; k < j; k++) out[k] = k === i ? 'start' : k === j - 1 ? 'end' : 'mid';
    i = j;
  }
  return out;
}

/** The other items that overlap this one (the pill's "+1"). */
export function clashing<T extends Timed>(item: Timed, others: T[]): T[] {
  return others.filter((o) => o !== item && overlaps(item, o));
}

/** Things that overlap, also in a chain (9–10, 9.30–11, 10.30–12), become one group, earliest first
 *  (9 Dec, 1.9.0 A: a crowded hour is one block). Back to back isn't a clash, so it starts a new group.
 *  Items without a time are left out. */
export function groups<T extends Timed>(items: T[]): { items: T[]; start: number; end: number }[] {
  const timed = items.map((item) => ({ item, span: spanOf(item) })).filter((x): x is { item: T; span: { start: number; end: number } } => !!x.span);
  timed.sort((a, b) => a.span.start - b.span.start || b.span.end - a.span.end);
  const out: { items: T[]; start: number; end: number }[] = [];
  for (const { item, span } of timed) {
    const last = out.at(-1);
    if (last && span.start < last.end) { last.items.push(item); last.end = Math.max(last.end, span.end); }
    else out.push({ items: [item], start: span.start, end: span.end });
  }
  return out;
}

/** The clash groups among `items`, as lists of their indexes: things joined by overlapping
 *  (directly or through another), in order. One thing alone is a group of one. */
export function clashGroups(items: Timed[]): number[][] {
  const group = items.map((_, n) => n);
  const root = (n: number): number => (group[n] === n ? n : (group[n] = root(group[n])));
  items.forEach((a, i) => items.forEach((b, j) => { if (j > i && overlaps(a, b)) group[root(j)] = root(i); }));
  const out = new Map<number, number[]>();
  items.forEach((_, n) => out.set(root(n), [...(out.get(root(n)) ?? []), n]));
  return [...out.values()];
}
