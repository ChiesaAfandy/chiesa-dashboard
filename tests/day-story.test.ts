import { describe, expect, it } from 'vitest';
import { parseDoc } from '../src/core/format/doc';
import { DEFAULT_CLOCK } from '../src/core/rules/time';
import { dayStory } from '../src/modules/journal/parts/timeline';

// Reports 28 Nov 22.23 / 22.25 (option C): still to come above now, the day so far below, grouped.
const doc = parseDoc(`---
date: 2026-11-28
---
## Log
- [x] Wedding event #me @22.20 ^w1
- [x] Japanese class #me @22.20 ^j1
- [x] Technical meeting di balai kota bango #me @22.20 ^t1
  - ada problem politik internal, pengurus ga komitmen @22.21 ^n1
- [ ] 23.00 Call the venue #wo ^c1
- [x] Morning run @07.10 ^m1
- [ ] Clean room ^o1
`);

describe('the Timeline, split at now', () => {
  const s = dayStory(doc, new Date(2026, 10, 28, 22, 24), DEFAULT_CLOCK, { today: true });
  it('what is still timed comes first, at its real time', () => {
    expect(s.coming.map((i) => i.text)).toEqual(['Call the venue', 'Lights out']);
  });
  it('the day so far: in time order (29 Nov), grouped by part of the day, one time per burst', () => {
    expect(s.groups.map((g) => g.name)).toEqual(['Morning', 'Night']);
    expect(s.groups[1].lines.map((l) => [l.time, l.entry.text])).toEqual([
      ['22.20', 'Wedding event'], ['', 'Japanese class'], ['', 'Technical meeting di balai kota bango'],
    ]);
  });
  it('a note written under a line stays under it; open untimed tasks stay on the Day page', () => {
    expect(s.groups[1].lines[2].children.map((c) => c.text)).toEqual(['ada problem politik internal, pengurus ga komitmen']);
    expect(s.groups.flatMap((g) => g.lines).some((l) => l.entry.text === 'Clean room')).toBe(false);
  });
});
