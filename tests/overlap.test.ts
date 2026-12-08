import { describe, expect, it } from 'vitest';
import { brackets, clashing, lanes, overlaps, spanOf } from '../src/core/rules/overlap';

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
