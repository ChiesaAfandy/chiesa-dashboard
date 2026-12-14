import { describe, expect, it } from 'vitest';
import { brackets, clashGroups, clashing, lanes, overlaps, spanOf } from '../src/core/rules/overlap';

describe('overlap rule (R12 D16–D19)', () => {
  it('a thing without an end lasts an hour; back to back is not a clash', () => {
    expect(spanOf({ time: '14.00' })).toEqual({ start: 840, end: 900 });
    expect(overlaps({ time: '14.00' }, { time: '15.00' })).toBe(false);
    expect(overlaps({ time: '14.00' }, { time: '14.30' })).toBe(true);
    expect(overlaps({ time: '14.00', end: '14.15' }, { time: '14.30' })).toBe(false);
    expect(overlaps({}, { time: '14.00' })).toBe(false);
  });

  it('an end past midnight runs into the night', () => {
    expect(spanOf({ time: '23.00', end: '01.00' })).toEqual({ start: 1380, end: 1500 });
  });

  it('lanes: side by side within a clash group, alone is full width', () => {
    const items = [{ time: '09.00' }, { time: '14.00', end: '16.00' }, { time: '14.30' }, { time: '15.30' }, {}];
    expect(lanes(items)).toEqual([
      { lane: 0, of: 1 },
      { lane: 0, of: 2 },
      { lane: 1, of: 2 },
      { lane: 1, of: 2 }, // 14.30 ended at 15.30: its lane is free again
      null,
    ]);
  });

  it('brackets join a run of clashing rows in a time-ordered list', () => {
    const items = [{ time: '09.00' }, { time: '14.00' }, { time: '14.30' }, { time: '14.45' }, { time: '16.00' }, {}];
    expect(brackets(items)).toEqual([undefined, 'start', 'mid', 'end', undefined, undefined]);
  });

  it('clashing names the others at the same time (the pill +1)', () => {
    const a = { time: '14.00' };
    const b = { time: '14.30' };
    const c = { time: '18.00' };
    expect(clashing(a, [a, b, c])).toEqual([b]);
  });
});

import { groups } from '../src/core/rules/overlap';
describe('groups (1.9.0 A: a crowded hour is one block)', () => {
  const at = (range: string, title = range) => { const [time, end] = range.split('–'); return end ? { time, end, title } : { time, title }; };
  it('alone stays alone, back to back stays apart', () => {
    expect(groups([at('09.00–10.00'), at('10.00–11.00')]).map((g) => g.items.length)).toEqual([1, 1]);
  });
  it('three at once are one group from the first start to the last end', () => {
    const g = groups([at('13.30', 'a'), at('14.00', 'b'), at('14.30–15.30', 'c')]);
    expect(g.length).toBe(1);
    expect(g[0].items.map((i) => i.title)).toEqual(['a', 'b', 'c']);
    expect([g[0].start, g[0].end]).toEqual([13 * 60 + 30, 15 * 60 + 30]);
  });
  it('a chain joins, a gap splits, no time is left out', () => {
    expect(groups([at('09.00–10.00'), at('09.30–11.00'), at('10.30–12.00'), at('13.00'), { title: 'x' }]).map((g) => g.items.length)).toEqual([3, 1]);
  });
  it('groups things joined by overlapping, for one shared hover on the clock (report 10 Dec)', () => {
    expect(clashGroups([{ time: '14.00' }, { time: '14.00', end: '15.00' }, { time: '16.00' }, { time: '14.30', end: '16.30' }])).toEqual([[0, 1, 2, 3]]); // joined through 14.30–16.30
    expect(clashGroups([{ time: '09.00' }, { time: '11.00' }])).toEqual([[0], [1]]);
  });
});
