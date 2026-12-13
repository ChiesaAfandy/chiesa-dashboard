// Phase 3b: the time line, the calendar week, and Month start changing a rhythm.
import { describe, expect, it } from 'vitest';
import { parseDoc } from '../src/core/format/doc';
import { DEFAULT_CLOCK } from '../src/core/rules/time';
import { buildTimeline, dayMinutes } from '../src/journal/timeline';
import { mondayOf } from '../src/modules/calendar/items';

const day = parseDoc(`## Top 3
- [x] Pay the venue deposit #wo @09.30 ^p81mzq

## Log
- = Slow start, coffee first @08.20 ^m00d01
- (o) 19.00 Kelas bahasa Jepang #me ^e19abc
- (o) 10.00 Client call #fx ^c4ll01
- [ ] Buy vitamins #me ^v1tam1
- Late thought @00.40 ^l4t3th
`);

describe('timeline', () => {
  const at = (h: number, m: number) => new Date(2026, 10, 17, h, m);
  it('orders by time on the journal day, after-midnight last; untimed lines are left out', () => {
    const items = buildTimeline(day, at(18, 45), DEFAULT_CLOCK);
    expect(items.map((i) => `${i.time} ${i.kind}`)).toEqual([
      '08.20 mood', '09.30 done', '10.00 event', '18.45 now', '19.00 event', '21.00 ritual', '23.30 lights', '00.40 note',
    ]);
  });
  it('marks the next event with how soon it is, and what is past', () => {
    const items = buildTimeline(day, at(18, 45), DEFAULT_CLOCK);
    expect(items.find((i) => i.soon)).toMatchObject({ text: 'Kelas bahasa Jepang', soon: 'in 15 min' });
    expect(items.find((i) => i.text === 'Client call')?.past).toBe(true);
  });
  it('"rest of today" starts at now; a closed day has no ritual', () => {
    const items = buildTimeline(day, at(18, 45), DEFAULT_CLOCK, { from: 'now', closed: true });
    expect(items[0].kind).toBe('now');
    expect(items.some((i) => i.kind === 'ritual')).toBe(false);
  });
  it('01.30 counts as later than 23.30', () => {
    expect(dayMinutes('01.30', DEFAULT_CLOCK)).toBeGreaterThan(dayMinutes('23.30', DEFAULT_CLOCK));
  });
});

describe('calendar week', () => {
  it('starts on Monday', () => {
    expect(mondayOf('2026-11-17')).toBe('2026-11-16');
    expect(mondayOf('2026-11-22')).toBe('2026-11-16');
    expect(mondayOf('2026-11-23')).toBe('2026-11-23');
  });
});
