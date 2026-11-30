import { describe, expect, it } from 'vitest';
import { formatRepeat, headsUps, isRepeat, nextDates, occurrences, parseRepeat, repeatLabel, repeatOf, taskId } from '../src/modules/journal/rules/repeat';

// Repeating tasks (1.4.0, decided 30 Nov).
const dates = (rule: string, from: string, to: string) => occurrences(parseRepeat(rule), from, to).map((o) => o.date ?? `list ${o.month}`);

describe('repeating rules', () => {
  it('read and write back', () => {
    for (const r of ['1m:d25:a3:s2026-11-30', '2w:wsat:a0:s2026-11-30', '2w:x3:a0:s2026-11-30', '1y:y03-14:a7:s2026-01-01:e2030-01-01', '1m:nLfri:a0:s2026-11-30', '3d:x1:a1:s2026-12-01', '1m:dL:a0:s2026-11-01'])
      expect(formatRepeat(parseRepeat(r)).toLowerCase()).toBe(r.toLowerCase());
    expect(isRepeat('1m:d25:a3:s2026-11-30')).toBe(true);
    expect(isRepeat('daily@08.00')).toBe(false);
    expect(isRepeat('mon,wed')).toBe(false);
    expect(isRepeat('4w')).toBe(false); // a habit: 4× a week
  });
  it('labels', () => {
    expect(repeatLabel(parseRepeat('1m:d25:a3:s2026-11-30'))).toBe('every month · the 25th');
    expect(repeatLabel(parseRepeat('2w:wsat:a0:s2026-11-30'))).toBe('every 2 weeks · Sat');
    expect(repeatLabel(parseRepeat('2w:x3:a0:s2026-11-30'))).toBe('3× every 2 weeks');
    expect(repeatLabel(parseRepeat('1m:x1:a0:s2026-11-30'))).toBe('every month');
    expect(repeatLabel(parseRepeat('1y:y03-14:a0:s2026-01-01'))).toBe('every year · 14 Mar');
    expect(repeatLabel(parseRepeat('1m:nLfri:a0:s2026-11-01'))).toBe('every month · the last Fri');
  });
  it('wages: the 25th of each month, from the start', () => {
    expect(dates('1m:d25:a3:s2026-11-30', '2026-11-01', '2027-02-28')).toEqual(['2026-12-25', '2027-01-25', '2027-02-25']);
  });
  it('the 31st in a short month is its last day; dL is always the last day', () => {
    expect(dates('1m:d31:a0:s2027-01-01', '2027-02-01', '2027-04-30')).toEqual(['2027-02-28', '2027-03-31', '2027-04-30']);
    expect(dates('1m:dL:a0:s2026-11-01', '2026-11-01', '2026-12-31')).toEqual(['2026-11-30', '2026-12-31']);
  });
  it('the last Friday, the first Monday', () => {
    expect(dates('1m:nLfri:a0:s2026-11-01', '2026-12-01', '2026-12-31')).toEqual(['2026-12-25']);
    expect(dates('1m:n1mon:a0:s2026-11-01', '2026-12-01', '2027-01-31')).toEqual(['2026-12-07', '2027-01-04']);
  });
  it('once a month, any day: on the month\'s list', () => {
    expect(dates('1m:x1:a0:s2026-11-30', '2026-12-01', '2027-01-31')).toEqual(['list 2026-12', 'list 2027-01']);
  });
  it('every 2 weeks on Saturday, counted from the start week', () => {
    expect(dates('2w:wsat:a0:s2026-11-30', '2026-11-30', '2027-01-10')).toEqual(['2026-12-05', '2026-12-19', '2027-01-02']);
  });
  it('3 times every 2 weeks: spread over each fortnight', () => {
    expect(dates('2w:x3:a0:s2026-11-30', '2026-11-30', '2026-12-27')).toEqual(['2026-12-02', '2026-12-07', '2026-12-11', '2026-12-16', '2026-12-21', '2026-12-25']);
  });
  it('every 3 days; once a year; an end', () => {
    expect(dates('3d:x1:a0:s2026-12-01', '2026-12-01', '2026-12-10')).toEqual(['2026-12-01', '2026-12-04', '2026-12-07', '2026-12-10']);
    expect(dates('1y:y03-14:a0:s2026-01-01:e2028-01-01', '2026-01-01', '2030-12-31')).toEqual(['2026-03-14', '2027-03-14']);
  });
  it('next dates, heads-ups, task ids', () => {
    expect(nextDates(parseRepeat('1m:d25:a3:s2026-11-30'), '2026-11-30').map((o) => o.date)).toEqual(['2026-12-25', '2027-01-25', '2027-02-25']);
    const list = [{ id: 'r-wages-k3f9', text: 'Pay staff wages', rep: parseRepeat('1m:d25:a3:s2026-11-30') }];
    expect(headsUps(list, '2026-12-21')).toEqual([]);
    expect(headsUps(list, '2026-12-22')).toEqual([{ id: 'r-wages-k3f9', text: 'Pay staff wages', date: '2026-12-25', days: 3 }]);
    expect(headsUps(list, '2026-12-25')).toEqual([]);
    expect(taskId('r-wages-k3f9', '2026-12-25')).toBe('r-wages-k3f9-20261225');
    expect(repeatOf('r-wages-k3f9-20261225')).toBe('r-wages-k3f9');
    expect(repeatOf('r-wages-k3f9-202612')).toBe('r-wages-k3f9');
    expect(repeatOf('k3f9ab')).toBeUndefined();
  });
});

import { entryCommands } from '../src/core/commands/entry';
import { moveCommands } from '../src/core/commands/move';
import { createRegistry } from '../src/core/commands/registry';
import { monthCommands } from '../src/modules/journal/commands/month';
import { routineCommands } from '../src/modules/journal/commands/routine';
import { coming, repeating } from '../src/modules/journal/lists';
import { dueRituals } from '../src/modules/journal/rituals';
import { moodCounts, monthStory } from '../src/modules/journal/parts/monthStory';
import { parseDoc } from '../src/core/format/doc';
import { dayPath } from '../src/core/format/day';
import { memoryStorage } from '../src/platform/storage.memory';

function setup(files: Record<string, string>, today: string) {
  const storage = memoryStorage({ ...files });
  const registry = createRegistry({ files: storage, now: () => new Date(`${today}T20:00:00`), today: () => today, changed: () => {} });
  [...entryCommands, ...moveCommands, ...routineCommands, ...monthCommands].forEach((c) => registry.add(c));
  const read = (path: string) => storage.files.get(path) ?? '';
  return { storage, registry, read };
}
const ROUTINES = 'Journal/Routines.md';

describe('repeating tasks in the journal', () => {
  it('added mid-month: kept under Repeating, and this month\'s times written when asked', async () => {
    const { registry, read } = setup({ 'Journal/Months/2026-11.md': '---\nmonth: 2026-11\nstarted: 2026-11-01T08.00\n---\n## Also this month\n' }, '2026-11-10');
    await registry.run('routine.add', { text: 'Pay staff wages #wo', rhythm: '1m:d25:a3:s2026-11-10', kind: 'repeat', thisMonth: true });
    await registry.run('routine.add', { text: 'Motorcycle service', rhythm: '1m:x1:a0:s2026-11-10', kind: 'repeat', thisMonth: true });
    const list = parseDoc(read(ROUTINES));
    expect(repeating(list).map((r) => r.text)).toEqual(['Pay staff wages', 'Motorcycle service']);
    const wages = repeating(list)[0];
    expect(read(dayPath('2026-11-25'))).toContain(`- [ ] Pay staff wages #wo ^${wages.id}-20261125`);
    expect(read('Journal/Months/2026-11.md')).toMatch(/- \[ \] Motorcycle service (#me )?\^r-motorcycle-\w{4}-202611/);
  });

  it('Start the month writes each placed time once; a skipped one is left out; Undo takes it back', async () => {
    const routines = '# Routines\n\n## Reminders\n\n## Routines\n\n## Repeating\n- Pay staff wages rhythm:1m:d25:a3:s2026-11-01 ^r-wages-k3f9\n- Deep clean rhythm:2w:wsat:a0:s2026-11-30 ^r-deep-ab12\n';
    const { registry, read } = setup({ [ROUTINES]: routines }, '2026-11-30');
    const result = await registry.run('month.start', {
      month: '2026-12', carry: {}, future: {}, pause: [],
      repeats: [
        { id: 'r-wages-k3f9', text: 'Pay staff wages', key: '2026-12-25', date: '2026-12-24', month: '2026-12' },
        { id: 'r-deep-ab12', text: 'Deep clean', key: '2026-12-05', date: '2026-12-05', month: '2026-12' },
      ],
    });
    expect(read(dayPath('2026-12-24'))).toContain('- [ ] Pay staff wages ^r-wages-k3f9-20261225');
    expect(read(dayPath('2026-12-05'))).toContain('- [ ] Deep clean ^r-deep-ab12-20261205');
    expect(read(dayPath('2026-12-19'))).toBe('');
    await registry.run('month.start', { month: '2026-12', carry: {}, future: {}, pause: [], repeats: [{ id: 'r-deep-ab12', text: 'Deep clean', key: '2026-12-05', date: '2026-12-05', month: '2026-12' }] });
    expect(read(dayPath('2026-12-05')).match(/Deep clean/g)).toHaveLength(1);
    await result.undo!();
  });

  it('the heads-up: before a time; gone once that task is done or skipped', () => {
    const list = parseDoc('## Repeating\n- Pay staff wages rhythm:1m:d25:a3:s2026-11-01 ^r-wages-k3f9\n');
    const started = (m: string) => m === '2026-12';
    const open = parseDoc('## Log\n- [ ] Pay staff wages ^r-wages-k3f9-20261225\n');
    const done = parseDoc('## Log\n- [x] Pay staff wages ^r-wages-k3f9-20261225\n');
    expect(coming(list, '2026-12-22', () => open, started).map((c) => `${c.text} ${c.date} ${c.days}`)).toEqual(['Pay staff wages 2026-12-25 3']);
    expect(coming(list, '2026-12-22', () => done, started)).toEqual([]);
    expect(coming(list, '2026-12-22', () => undefined, started)).toEqual([]); // skipped at Start the month
    expect(coming(list, '2027-01-22', () => undefined, started).map((c) => c.date)).toEqual(['2027-01-25']); // January not started yet
  });
});

describe('the rituals on the Timeline and the Calendar', () => {
  const opts = (closed: string[] = [], started: string[] = []) => ({ today: '2026-11-29', hour: 10, closeFrom: '21:00', closed: (w: string) => closed.includes(w), started: (m: string) => started.includes(m) });
  it('Close the week on Sundays at 18.00, Start the month on the last day', () => {
    expect(dueRituals('2026-11-29', '2026-12-06', opts())).toEqual([
      { date: '2026-11-29', time: '18.00', text: 'Close Week 48', ritual: 'weekClose' },
      { date: '2026-11-30', time: '21.00', text: 'Start December', ritual: 'monthStart' },
      { date: '2026-12-06', time: '18.00', text: 'Close Week 49', ritual: 'weekClose' },
    ]);
    expect(dueRituals('2026-11-29', '2026-12-06', opts(['2026-W48', '2026-W49'], ['2026-12']))).toEqual([]);
  });
  it('still due Monday to Wednesday, on today only', () => {
    expect(dueRituals('2026-12-01', '2026-12-01', { ...opts(), today: '2026-12-01' }).map((r) => r.text)).toEqual(['Close Week 48']);
    expect(dueRituals('2026-12-01', '2026-12-01', { ...opts(['2026-W48']), today: '2026-12-01' })).toEqual([]);
  });
});

describe('the month\'s moods', () => {
  it('each day carries its mood; the month counts them', () => {
    const files: Record<string, string> = { '2026-11-26': '---\nmood: okay\n---\n## Log\n', '2026-11-27': '---\nmood: low\n---\n## Log\n', '2026-11-28': '---\nmood: good\n---\n## Log\n', '2026-11-29': '---\nmood: good\n---\n## Log\n' };
    const weeks = monthStory('2026-11', '2026-11-30', [], (d) => (files[d] ? parseDoc(files[d]) : undefined));
    expect(weeks.flatMap((w) => w.days).find((d) => d.date === '2026-11-27')?.mood).toBe('low');
    expect(moodCounts(weeks)).toEqual([{ mood: 'drained', n: 0 }, { mood: 'low', n: 1 }, { mood: 'okay', n: 1 }, { mood: 'good', n: 2 }, { mood: 'great', n: 0 }]);
  });
});
