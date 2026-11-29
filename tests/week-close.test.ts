import { describe, expect, it } from 'vitest';
import { entryCommands } from '../src/core/commands/entry';
import { moveCommands } from '../src/core/commands/move';
import { createRegistry } from '../src/core/commands/registry';
import { parseDoc } from '../src/core/format/doc';
import { dayPath } from '../src/core/format/day';
import { placeOfPath, weekPath } from '../src/core/places';
import { weekCommands, weekMonth } from '../src/modules/journal/commands/week';
import { weekLook, weekReview } from '../src/modules/journal/parts/weekLook';
import { closableWeek, daysAhead, mondayOf, mondayOfWeek, weekDays, weekId, weekRange } from '../src/modules/journal/rules/week';
import { monthStory } from '../src/modules/journal/parts/monthStory';
import { memoryStorage } from '../src/platform/storage.memory';

// Close the week (1.3.0, R9 §13, decided 30 Nov).
describe('weeks', () => {
  it('ISO names, Monday to Sunday', () => {
    expect(weekId('2026-11-25')).toBe('2026-W48');
    expect(weekId('2026-11-29')).toBe('2026-W48');
    expect(weekId('2026-11-30')).toBe('2026-W49');
    expect(weekId('2027-01-01')).toBe('2026-W53');
    expect(weekId('2026-01-01')).toBe('2026-W01');
    expect(mondayOf('2026-11-29')).toBe('2026-11-23');
    expect(mondayOfWeek('2026-W48')).toBe('2026-11-23');
    expect(mondayOfWeek('2026-W53')).toBe('2026-12-28');
    expect(weekDays('2026-11-25')).toEqual(['2026-11-23', '2026-11-24', '2026-11-25', '2026-11-26', '2026-11-27', '2026-11-28', '2026-11-29']);
    expect(weekRange('2026-W48')).toBe('23 – 29 Nov');
    expect(weekRange('2026-W49')).toBe('30 Nov – 6 Dec');
    expect(placeOfPath(weekPath('2026-W48'))).toBe('week:2026-W48');
  });
  it('can be closed from Sunday 18:00 until Wednesday', () => {
    expect(closableWeek('2026-11-29', 17)).toBeNull();
    expect(closableWeek('2026-11-29', 18)).toBe('2026-W48');
    expect(closableWeek('2026-11-30', 9)).toBe('2026-W48');
    expect(closableWeek('2026-12-02', 22)).toBe('2026-W48');
    expect(closableWeek('2026-12-03', 9)).toBeNull();
  });
  it('the week ahead: from today when closing late, from Monday when closing on Sunday', () => {
    expect(daysAhead('2026-11-30', '2026-W48')).toEqual(['2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04', '2026-12-05', '2026-12-06']);
    expect(daysAhead('2026-12-02', '2026-W48')[0]).toBe('2026-12-02');
    expect(daysAhead('2026-11-29', '2026-W48')[0]).toBe('2026-11-30');
    expect(weekMonth('2026-W48')).toBe('2026-12');
  });
  it('the Month page names each week', () => {
    const weeks = monthStory('2026-11', '2026-11-30', [], () => undefined);
    expect(weeks.map((w) => w.id)).toEqual(['2026-W44', '2026-W45', '2026-W46', '2026-W47', '2026-W48', '2026-W49']);
  });
});

const files = () => ({
  [dayPath('2026-11-26')]: '---\ndate: 2026-11-26\nmood: okay\nclosed: 2026-11-26T22.10\n---\n## Log\n- [x] Registered JLPT N5 #me ^jlpt01\n- [>] Clean Room #me moved:1 → [[2026-11-27]] ^cl3an1\n',
  [dayPath('2026-11-27')]: '---\ndate: 2026-11-27\nmood: low\nclosed:\n---\n## Log\n- [ ] Clean Room #me moved:2 ^cl3an1\n- [ ] Call the bank #fx ^b4nk01\n- [ ] Old idea #me ^0ld001\n\n## Routines\n',
  'Journal/Months/2026-11.md': '---\nmonth: 2026-11\nfocus: Be actionable so that I finish what I start\nstarted: 2026-11-01T08.00\n---\n## Targets\n- [ ] Glowup main game #me ^t4rg01\n- [ ] Ship 1.3 #me ^t4rg02\n\n## Top 3\n\n## Also this month\n',
});

describe('the week in one look', () => {
  it('moods, done, closed days, what is still open, what moved most', () => {
    const f = files();
    const look = weekLook('2026-W48', '2026-11-30', (d) => (f[dayPath(d)] ? parseDoc(f[dayPath(d)]) : undefined));
    expect(look.days.map((d) => d.mood)).toEqual([undefined, undefined, undefined, 'okay', 'low', undefined, undefined]);
    expect(look.done).toBe(1);
    expect(look.closedDays).toBe(1);
    expect(look.open.map((o) => o.entry.text)).toEqual(['Clean Room', 'Call the bank', 'Old idea']);
    expect(look.movedMost.map((e) => `${e.text} ${e.moved}`)).toEqual(['Clean Room 2']);
  });
});

describe('week.close', () => {
  it('writes the review, moves what was open, gives a habit another day, plans the week ahead; one undo', async () => {
    const start = files();
    const storage = memoryStorage({ ...start });
    const registry = createRegistry({ files: storage, now: () => new Date('2026-11-30T09:15:00'), today: () => '2026-11-30', changed: () => {} });
    [...entryCommands, ...moveCommands, ...weekCommands].forEach((c) => registry.add(c));
    const read = (path: string) => storage.files.get(path) ?? '';

    const result = await registry.run('week.close', {
      week: '2026-W48',
      toward: ['Registered JLPT N5', 'Glowup main game'],
      away: ['Stayed up late'],
      month: '2026-11',
      targets: { t4rg01: 'reached', t4rg02: 'behind' },
      open: [
        { date: '2026-11-27', id: 'cl3an1', to: '2026-12-01' },
        { date: '2026-11-27', id: 'b4nk01', to: 'week' },
        { date: '2026-11-27', id: '0ld001', to: 'drop' },
      ],
      habits: [{ id: 'r-draw', text: 'Drawing', missed: '2026-11-27', to: '2026-12-02' }],
      actions: [{ text: 'Book the JLPT room', day: '2026-12-03' }, { text: 'Year review', day: 'week' }],
    });

    const week = read(weekPath('2026-W48'));
    expect(week).toMatch(/from: 2026-11-23\nto: 2026-11-29\nclosed: 2026-11-30T09\.15/);
    expect(week).toMatch(/## Toward\n- Registered JLPT N5[^\n]*\n- Glowup main game/);
    expect(week).toMatch(/## Away\n- Stayed up late/);
    expect(week).toMatch(/## Targets\n- Glowup main game · reached[^\n]*\n- Ship 1\.3 · behind/);
    expect(week).toMatch(/## Next week\n- Book the JLPT room · Thu 3 Dec[^\n]*\n- Year review · this week/);
    expect(weekReview(parseDoc(week))).toMatchObject({ closed: '2026-11-30T09.15', toward: ['Registered JLPT N5', 'Glowup main game'], away: ['Stayed up late'] });

    expect(read('Journal/Months/2026-11.md')).toContain('- [x] Glowup main game #me ^t4rg01');
    const fri = read(dayPath('2026-11-27'));
    expect(fri).toContain('- [>] Clean Room #me moved:2 → [[2026-12-01]] ^cl3an1');
    expect(fri).toContain('- [-] Old idea #me ^0ld001');
    expect(fri).toMatch(/- \[>\] Drawing → \[\[2026-12-02\]\] \^r-draw/);
    expect(read(dayPath('2026-12-01'))).toContain('- [ ] Clean Room #me moved:3 ^cl3an1');
    expect(read(dayPath('2026-12-02'))).toMatch(/- \[ \] Drawing from:\[\[2026-11-27\]\] \^r-draw/);
    expect(read(dayPath('2026-12-03'))).toMatch(/- \[ \] Book the JLPT room #me \^\w+/);
    // "This week, no day": December has not started, so the Future log holds it until Start December.
    expect(read('Journal/Future.md')).toMatch(/## 2026-12\n[\s\S]*Call the bank[\s\S]*Year review/);

    await result.undo!();
    for (const [path, text] of Object.entries(start)) expect(read(path)).toBe(text);
    expect(weekReview(parseDoc(read(weekPath('2026-W48')))).closed).toBeUndefined();
  });
});
