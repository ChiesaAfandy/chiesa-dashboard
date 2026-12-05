// Report 5 Dec 10.12: "when i wrote the task a bit late it didnt show up on the timeline".
// Rule: an open task stays on the timeline until it's ticked, moved or dropped; its time passing doesn't hide it.
import { describe, expect, it } from 'vitest';
import { parseDoc } from '../src/core/format/doc';
import { DEFAULT_CLOCK } from '../src/core/rules/time';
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
  it('sits at the top of Still to come on the Timeline page and widget, not in the day so far', () => {
    const s = dayStory(doc, at1011, DEFAULT_CLOCK, { today: true });
    expect(s.coming.map((i) => i.text)).toEqual(['Japanese class', 'Call the venue', 'Close the day', 'Lights out']);
    expect(s.groups.flatMap((g) => g.lines).some((l) => l.entry.text === 'Japanese class')).toBe(false);
  });
  it('another day (not today) is a record: nothing waits', () => {
    expect(dayStory(doc, at1011, DEFAULT_CLOCK, { today: false }).coming).toEqual([]);
  });
});
