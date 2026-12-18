// Report 5 Dec 10.12: "when i wrote the task a bit late it didnt show up on the timeline".
// Rule: an open task stays on the timeline until it's ticked, moved or dropped; its time passing doesn't hide it.
import { describe, expect, it } from 'vitest';
import { parseDoc } from '../src/core/format/doc';
import { DEFAULT_CLOCK } from '../src/core/dates/time';
import { buildTimeline, dayStory } from '../src/modules/journal/parts/timeline';

const doc = parseDoc(`## Log
- [ ] 09.00 Japanese class #me ^j9a001
- [x] 08.00 Stretch #me @08.05 ^s8a001
- (o) 08.30 Breakfast with Taufik #me ^b8a001
- [ ] 14.00 Call the venue #wo ^c14a01
`);
const at1011 = new Date(2026, 11, 5, 10, 11);

describe('an open task whose time has passed', () => {
  it('stays in "Rest of today" (Home peek), before now, and is never the "next" one', () => {
    const items = buildTimeline(doc, at1011, DEFAULT_CLOCK, { from: 'now' });
    expect(items.map((i) => `${i.time} ${i.text}`).slice(0, 3)).toEqual(['09.00 Japanese class', '10.11 now', '14.00 Call the venue']);
    expect(items[0]).toMatchObject({ past: true, waiting: true });
    expect(items.find((i) => i.soon)?.text).toBe('Call the venue');
  });
  it('done tasks and past events still leave "Rest of today"', () => {
    const texts = buildTimeline(doc, at1011, DEFAULT_CLOCK, { from: 'now' }).map((i) => i.text);
    expect(texts).not.toContain('Stretch');
    expect(texts).not.toContain('Breakfast with Taufik');
  });
  it('on the Timeline page it sits at its time in the day so far, open, not in Still to come (1.6.0)', () => {
    const s = dayStory(doc, at1011, DEFAULT_CLOCK, { today: true });
    expect(s.coming.map((i) => i.text)).toEqual(['Call the venue', 'Close the day', 'Lights out']);
    const morning = s.groups.find((g) => g.name === 'Morning')!.lines.map((l) => [l.time, l.entry.text, l.at]);
    expect(morning).toEqual([['08.00', 'Stretch', 'happens'], ['08.30', 'Breakfast with Taufik', 'happens'], ['09.00', 'Japanese class', 'happens']]);
  });
  it('another day (not today) is a record: nothing waits', () => {
    expect(dayStory(doc, at1011, DEFAULT_CLOCK, { today: false }).coming).toEqual([]);
  });
});

// 1.6.0 (Chiesa 5 Dec 18.37): the Timeline as a schedule. "japanese class 08.00 - 10.00" written at 10.10, not ticked.
describe('a range on the schedule', () => {
  const ranged = parseDoc(`## Log
- [ ] 08.00–10.00 Japanese class #me ^j8a001
- (o) 09.00–11.00 Fitting with Rina #wo ^f9a001
`);
  it('after it ends: in the day so far at 08.00, not in Still to come; in Rest of today until ticked', () => {
    const s = dayStory(ranged, new Date(2026, 11, 5, 11, 30), DEFAULT_CLOCK, { today: true });
    expect(s.groups.flatMap((g) => g.lines).map((l) => [l.time, l.entry.text])).toEqual([['08.00', 'Japanese class'], ['09.00', 'Fitting with Rina']]);
    expect(s.coming.some((i) => i.kind === 'end')).toBe(false);
    const peek = buildTimeline(ranged, new Date(2026, 11, 5, 11, 30), DEFAULT_CLOCK, { from: 'now' }).map((i) => `${i.time} ${i.kind} ${i.text}`);
    expect(peek[0]).toBe('08.00 event Japanese class');
    expect(peek.some((t) => t.includes('Fitting'))).toBe(false);
  });
  it('while it goes on: start above now, "ends" below', () => {
    const at = new Date(2026, 11, 5, 9, 12);
    const peek = buildTimeline(ranged, at, DEFAULT_CLOCK, { from: 'now' }).map((i) => `${i.time} ${i.kind} ${i.text}`);
    expect(peek.slice(0, 5)).toEqual(['08.00 event Japanese class', '09.00 event Fitting with Rina', '09.12 now now', '10.00 end Japanese class', '11.00 end Fitting with Rina']);
    const s = dayStory(ranged, at, DEFAULT_CLOCK, { today: true });
    expect(s.coming.slice(0, 2).map((i) => [i.time, i.kind])).toEqual([['10.00', 'end'], ['11.00', 'end']]);
    expect(s.groups.flatMap((g) => g.lines).map((l) => l.entry.text)).toEqual(['Japanese class', 'Fitting with Rina']);
  });
  it('ticked: no "ends" row, and it leaves Rest of today', () => {
    const done = parseDoc(`## Log\n- [x] 08.00–10.00 Japanese class #me @09.50 ^j8a001\n`);
    const peek = buildTimeline(done, new Date(2026, 11, 5, 9, 55), DEFAULT_CLOCK, { from: 'now' });
    expect(peek.some((i) => i.text === 'Japanese class')).toBe(false);
  });
});
