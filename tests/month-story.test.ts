import { describe, expect, it } from 'vitest';
import { parseDoc, serializeDoc } from '../src/core/format/doc';
import { isPicked, picksOf, setPick } from '../src/core/format/onMonth';
import { monthStory } from '../src/modules/journal/parts/monthStory';

// The Month as a record (R9 §8, decided 29 Nov): lines put "on the month" keep living in their day.
const blank = `---
month: 2026-11
intention:
started:
---
## Top 3

## Also this month
`;
const month = parseDoc(blank);

const days: Record<string, ReturnType<typeof parseDoc>> = {
  '2026-11-15': parseDoc(`## Log\n- (o) Visit Nino #me ^v1\n- [x] Jalan ke Margo ^j1\n`),
  '2026-11-27': parseDoc(`## Log\n- [x] Complete Glowup ^g1\n- masih sakit ^s1\n\n## Routines\n- [x] Read ^r1\n`),
};

describe('On the month', () => {
  it('a pick is a block link under ## On the month, never an entry of the month', () => {
    expect(setPick(month, '2026-11-27', 's1', true)).toBe(true);
    expect(setPick(month, '2026-11-15', 'v1', true)).toBe(true);
    expect(setPick(month, '2026-11-15', 'v1', true)).toBe(false);
    const text = serializeDoc(month);
    expect(text).toContain('## On the month\n[[2026-11-27#^s1]]\n[[2026-11-15#^v1]]');
    expect(month.lines.filter((l) => l.entry).length).toBe(0);
    expect(picksOf(month)).toEqual([{ date: '2026-11-27', id: 's1' }, { date: '2026-11-15', id: 'v1' }]);
    expect(isPicked(month, '2026-11-15', 'v1')).toBe(true);
  });
  it('taking one off removes only its link', () => {
    setPick(month, '2026-11-27', 's1', false);
    expect(picksOf(month)).toEqual([{ date: '2026-11-15', id: 'v1' }]);
  });
});

describe('the month as a record', () => {
  const m2 = parseDoc(blank);
  setPick(m2, '2026-11-27', 's1', true);
  setPick(m2, '2026-11-15', 'v1', true);
  setPick(m2, '2026-11-27', 'g1', true);
  const weeks = monthStory('2026-11', '2026-11-29', picksOf(m2), (d) => days[d], [{ mark: 'task', state: 'open', text: 'Read', indent: 0, id: 'r1', rhythm: 'daily' }]);
  it('every day 1 → 30, weeks Monday to Sunday', () => {
    expect(weeks.map((w) => w.label)).toEqual(['1 Nov', '2 – 8 Nov', '9 – 15 Nov', '16 – 22 Nov', '23 – 29 Nov', '30 Nov']);
    expect(weeks.flatMap((w) => w.days).length).toBe(30);
    expect(weeks[0].days[0].label).toBe('1 Sun');
  });
  it('a day shows its picked lines in the order of the day file, and its routines', () => {
    const d27 = weeks[4].days.find((d) => d.date === '2026-11-27')!;
    expect(d27.lines.map((e) => e.text)).toEqual(['Complete Glowup', 'masih sakit']);
    expect(d27.routines).toEqual({ done: 1, due: 1 });
    const d15 = weeks[2].days.find((d) => d.date === '2026-11-15')!;
    expect(d15.lines.map((e) => e.text)).toEqual(['Visit Nino']);
    expect(d15.routines).toBeUndefined();
  });
  it('today and the days ahead are marked', () => {
    const all = weeks.flatMap((w) => w.days);
    expect(all.find((d) => d.today)?.date).toBe('2026-11-29');
    expect(all.filter((d) => d.ahead).map((d) => d.date)).toEqual(['2026-11-30']);
  });
});
