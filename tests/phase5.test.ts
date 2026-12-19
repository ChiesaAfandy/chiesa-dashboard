import { describe, expect, it } from 'vitest';
import { createRegistry } from '../src/core/commands/registry';
import { tagCommands } from '../src/core/commands/tags';
import { dayPath, newDayText } from '../src/core/format/day';
import { dueNow, inWords, startOf } from '../src/core/rules/reminders';
import { DEFAULT_CLOCK } from '../src/core/dates/time';
import type { DateItem } from '../src/core/modules';
import { memoryStorage } from '../src/platform/storage.memory';

const TODAY = '2026-11-17';
const at = (h: number, m: number, day = 17) => new Date(2026, 10, day, h, m).getTime();

describe('reminders', () => {
  // Today's dated items, as the modules give them (the Journal leaves out events already gone).
  const item = (time: string, title: string, id: string, extra: Partial<DateItem> = {}): DateItem => ({ date: TODAY, time, title, id, kind: 'event', module: 'journal', ...extra });
  const events = [item('19.00', 'Kelas bahasa Jepang', 'e19abc'), item('23.30', 'Call home', 'c4ll00', { remind: 5 }), item('01.30', 'Late stream', 'l4te00'), item('19.00', 'not an event', 't4sk00', { kind: 'task' })];

  it('fires the default minutes before, once, and not after the start', () => {
    expect(dueNow(TODAY, events, at(18, 44), 15, DEFAULT_CLOCK, new Set())).toEqual([]);
    const due = dueNow(TODAY, events, at(18, 45), 15, DEFAULT_CLOCK, new Set());
    expect(due.map((d) => d.item.title)).toEqual(['Kelas bahasa Jepang']);
    expect(dueNow(TODAY, events, at(18, 50), 15, DEFAULT_CLOCK, new Set([due[0].key]))).toEqual([]);
    expect(dueNow(TODAY, events, at(19, 0), 15, DEFAULT_CLOCK, new Set())).toEqual([]);
  });

  it("uses a line's own remind, skips Off, and puts after-midnight on the next day", () => {
    expect(dueNow(TODAY, events, at(23, 20), 15, DEFAULT_CLOCK, new Set()).map((d) => d.item.title)).toEqual([]);
    expect(dueNow(TODAY, events, at(23, 25), 15, DEFAULT_CLOCK, new Set()).map((d) => d.item.title)).toEqual(['Call home']);
    expect(startOf(TODAY, '01.30', DEFAULT_CLOCK)).toBe(at(1, 30, 18));
    expect(dueNow(TODAY, events, at(1, 20, 18), 15, DEFAULT_CLOCK, new Set()).map((d) => d.item.title)).toEqual(['Late stream']);
    expect(dueNow(TODAY, events, at(18, 50), 0, DEFAULT_CLOCK, new Set())).toEqual([]);
    expect(inWords(15 * 60_000)).toBe('in 15 min');
    expect(inWords(65 * 60_000)).toBe('in 1 h 5 min');
  });
});

describe('tag.remove', () => {
  it('moves every #key line to Me, in days and pages, and undo puts them back', async () => {
    const day = `${newDayText(TODAY)}- [ ] Glow Up #fx ^a00001\n- [ ] Vitamins #me ^a00002\n`;
    const someday = '# Someday\n\n## Ideas\n- [ ] Portfolio refresh #fx ^a00003\n';
    const storage = memoryStorage({ [dayPath(TODAY)]: day, 'Journal/Someday.md': someday, 'Journal/Months/2026-11.md': '---\nmonth: 2026-11\n---\n## Top 3\n- [ ] Launch #fx ^a00004\n' });
    const registry = createRegistry({ files: storage, now: () => new Date(), today: () => TODAY, changed: () => {} });
    tagCommands.forEach((c) => registry.add(c));
    const result = await registry.run('tag.remove', { key: 'fx' });
    expect(storage.files.get(dayPath(TODAY))).toContain('- [ ] Glow Up #me ^a00001');
    expect(storage.files.get('Journal/Someday.md')).toContain('Portfolio refresh #me');
    expect(storage.files.get('Journal/Months/2026-11.md')).toContain('Launch #me');
    expect(result.toast).toBe('✓ 3 lines moved to Me');
    await result.undo!();
    expect(storage.files.get(dayPath(TODAY))).toBe(day);
    expect(storage.files.get('Journal/Someday.md')).toBe(someday);
  });
});
