import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { dayCommands } from '../src/modules/journal/commands/day';
import { entryCommands } from '../src/core/commands/entry';
import { moveCommands } from '../src/core/commands/move';
import { createRegistry } from '../src/core/commands/registry';
import { top3Commands } from '../src/modules/journal/commands/top3';
import { parseDoc } from '../src/core/format/doc';
import { dayPath, isClosed, log, newDayText, top3 } from '../src/core/format/day';
import { dayPhase, quietDays } from '../src/modules/journal/rules/day';
import { DEFAULT_CLOCK, journalDate } from '../src/core/rules/time';
import { memoryStorage } from '../src/platform/storage.memory';

const normal = readFileSync(new URL('./fixtures/day-normal.md', import.meta.url), 'utf8');
const DATE = '2026-11-17';
const TOMORROW = '2026-11-18';

function setup(files: Record<string, string> = { [dayPath(DATE)]: normal }) {
  const storage = memoryStorage(files);
  const changed: string[] = [];
  const registry = createRegistry({
    files: storage,
    now: () => new Date(2026, 10, 17, 18, 45),
    today: () => DATE,
    changed: (paths) => void changed.push(...paths),
  });
  [...entryCommands, ...moveCommands, ...top3Commands, ...dayCommands].forEach((c) => registry.add(c));
  const read = (path: string) => storage.files.get(path) ?? '';
  const file = (date = DATE) => read(dayPath(date));
  const doc = (date = DATE) => parseDoc(file(date));
  return { storage, registry, file, read, doc, changed };
}

describe('entry.done', () => {
  it('ticks a task with the time, and undo puts the file back exactly', async () => {
    const { registry, file, changed } = setup();
    const result = await registry.run('entry.done', { date: DATE, id: 'v1tam1' });
    expect(file()).toContain('- [x] Buy vitamins #me @18.45 ^v1tam1');
    expect(changed).toContain(dayPath(DATE));
    await result.undo!();
    expect(file()).toBe(normal);
  });
  it('unticks a done task', async () => {
    const { registry, file } = setup();
    await registry.run('entry.done', { date: DATE, id: 'p81mzq' });
    expect(file()).toContain('- [ ] Pay the venue deposit #wo ^p81mzq');
  });
  it('leaves moved tasks alone (no write, nothing to undo)', async () => {
    const { registry, file } = setup();
    expect((await registry.run('entry.done', { date: DATE, id: 't5c0ra' })).undo).toBeUndefined();
    expect(file()).toBe(normal);
  });

  it('ticks an event that happened: (o) → (x) and back (report 27 Nov)', async () => {
    const { registry, file } = setup();
    await registry.run('entry.done', { date: DATE, id: 'e19abc' });
    expect(file()).toMatch(/- \(x\) 19\.00 /);
    await registry.run('entry.done', { date: DATE, id: 'e19abc' });
    expect(file()).toBe(normal);
  });
});

describe('entry.add', () => {
  it('adds to the log, and undo removes it again', async () => {
    const { registry, file } = setup();
    const result = await registry.run('entry.add', { date: DATE, mark: 'task', text: 'Reply to the venue #wo' });
    expect(file()).toMatch(/- \[ \] Reply to the venue #wo \^[a-z0-9]{6}\n\n## Routines/);
    await result.undo!();
    expect(file()).toBe(normal);
  });
  it('starts a new day file when there is none, and undo leaves an empty page', async () => {
    const { registry, file } = setup({});
    const result = await registry.run('entry.add', { date: DATE, mark: 'mood', text: 'calm' });
    expect(file()).toMatch(/^---\ndate: 2026-11-17\n[\s\S]*## Log\n- = calm @18.45 \^[a-z0-9]{6}\n$/);
    await result.undo!();
    expect(file()).toBe(newDayText(DATE));
  });
  it('a day word sends the line to that day', async () => {
    const { registry, file } = setup();
    await registry.run('entry.add', { date: DATE, mark: 'task', text: 'Send the invoice fri #fx' });
    expect(file('2026-11-20')).toMatch(/- \[ \] Send the invoice #fx \^[a-z0-9]{6}/);
    expect(file()).toBe(normal);
  });
  it('ignoreDate keeps the words', async () => {
    const { registry, file } = setup();
    await registry.run('entry.add', { date: DATE, mark: 'task', text: 'Plan fri dinner', ignoreDate: true });
    expect(file()).toContain('- [ ] Plan fri dinner #me');
  });
  it('ignores an empty line', async () => {
    const { registry, file } = setup();
    await registry.run('entry.add', { date: DATE, mark: 'task', text: '   ' });
    expect(file()).toBe(normal);
  });
  it('sees a change made in Obsidian between two commands', async () => {
    const { registry, storage, file } = setup();
    storage.edit(dayPath(DATE), normal.replace('Buy vitamins', 'Buy vitamins and zinc'));
    await registry.run('entry.done', { date: DATE, id: 'v1tam1' });
    expect(file()).toContain('- [x] Buy vitamins and zinc #me @18.45 ^v1tam1');
  });
});

describe('safe saves through a command', () => {
  it('an Obsidian edit between the command\'s read and its write is kept, and the tick lands on top', async () => {
    const storage = memoryStorage({ [dayPath(DATE)]: normal });
    let reads = 0;
    // Obsidian saves right after the command read the day (before Undo's own read and the write).
    const racy = {
      ...storage,
      async read(path: string) {
        if (path === dayPath(DATE) && ++reads === 2) storage.edit(path, normal.replace('Buy vitamins', 'Buy vitamins and zinc'));
        return storage.read(path);
      },
    };
    const registry = createRegistry({ files: racy, now: () => new Date(2026, 10, 17, 18, 45), today: () => DATE, changed: () => {} });
    entryCommands.forEach((c) => registry.add(c));
    await registry.run('entry.done', { date: DATE, id: 'v1tam1' });
    expect(storage.files.get(dayPath(DATE))).toContain('- [x] Buy vitamins and zinc #me @18.45 ^v1tam1');
  });
});

describe('undo', () => {
  it('refuses when the file changed again since', async () => {
    const { registry, storage, file } = setup();
    const result = await registry.run('entry.done', { date: DATE, id: 'v1tam1' });
    storage.edit(dayPath(DATE), file().replace('Room cleanup', 'Room cleanup!'));
    await expect(result.undo!()).rejects.toThrow('changed again');
    expect(file()).toContain('Room cleanup!');
  });
});

describe('cancel, tag, edit, archive', () => {
  it('cancel toggles, and the line stays', async () => {
    const { registry, file } = setup();
    await registry.run('entry.cancel', { date: DATE, id: 'v1tam1' });
    expect(file()).toContain('- [-] Buy vitamins #me ^v1tam1');
    await registry.run('entry.cancel', { date: DATE, id: 'v1tam1' });
    expect(file()).toContain('- [ ] Buy vitamins #me ^v1tam1');
  });
  it('setTag changes only the tag', async () => {
    const { registry, file } = setup();
    await registry.run('entry.setTag', { date: DATE, id: 'v1tam1', tag: 'tm' });
    expect(file()).toContain('- [ ] Buy vitamins #tm ^v1tam1');
  });
  it('edit reads the line like the open line', async () => {
    const { registry, file } = setup();
    await registry.run('entry.edit', { date: DATE, id: 'v1tam1', text: 'Buy vitamins D #fnb' });
    expect(file()).toContain('- [ ] Buy vitamins D #fnb ^v1tam1');
  });
  it('edit with a day word moves the line', async () => {
    const { registry, file } = setup();
    await registry.run('entry.edit', { date: DATE, id: 'v1tam1', text: 'Buy vitamins thu' });
    expect(file()).toContain('- [>] Buy vitamins #me → [[2026-11-19]] ^v1tam1');
    expect(file('2026-11-19')).toContain('- [ ] Buy vitamins #me moved:1 ^v1tam1');
  });
  it('archive takes the line out to the month archive, and undo brings it back', async () => {
    const { registry, file, read } = setup();
    const result = await registry.run('entry.archive', { date: DATE, id: 'n4kq0z' });
    expect(file()).not.toContain('Phaser');
    expect(read('Journal/Archive/2026-11.md')).toMatch(/- Phaser fits the dress-up game #fx from:\[\[2026-11-17\]\] archived:2026-11-17T18\.45 @14\.05 \^n4kq0z/);
    expect(result.toast).toMatch(/Archived/);
    await result.undo!();
    expect(file()).toBe(normal);
  });
});

describe('moving', () => {
  it('a task keeps a › original here and a copy there, with moved+1', async () => {
    const { registry, file } = setup();
    await registry.run('entry.move', { date: DATE, id: 'v1tam1', to: TOMORROW });
    expect(file()).toContain('- [>] Buy vitamins #me → [[2026-11-18]] ^v1tam1');
    expect(file(TOMORROW)).toContain('- [ ] Buy vitamins #me moved:1 ^v1tam1');
  });
  it('moving back reopens the original instead of making a third copy', async () => {
    const { registry, file } = setup();
    await registry.run('entry.move', { date: DATE, id: 'v1tam1', to: TOMORROW });
    await registry.run('entry.move', { date: TOMORROW, id: 'v1tam1', to: DATE });
    expect(file()).toContain('- [ ] Buy vitamins #me ^v1tam1');
    expect(file(TOMORROW)).not.toContain('Buy vitamins');
  });
  it('a focus line stays with the day it happened on', async () => {
    const { registry, file } = setup();
    await registry.run('entry.move', { date: DATE, id: 't4glow', to: TOMORROW });
    expect(file()).toMatch(/- \[>\] Finish Glow Up Boutique phase 2 #fx → \[\[2026-11-18\]\] \^t4glow\n {2}- ◷ 25 min focus/);
    expect(file(TOMORROW)).not.toContain('◷');
  });
  it('Future and Someday are lists in the Journal folder', async () => {
    const { registry, file, read } = setup();
    await registry.run('entry.move', { date: DATE, id: 'v1tam1', to: '2026-12' });
    await registry.run('entry.move', { date: DATE, id: 'g7h8i9', to: 'someday' });
    expect(file()).toContain('- [<] Buy vitamins #me → [[2026-12]] ^v1tam1');
    expect(read('Journal/Future.md')).toMatch(/## 2026-12\n- \[ \] Buy vitamins #me moved:1 \^v1tam1/);
    expect(read('Journal/Someday.md')).toContain('Room cleanup');
  });
  it('an event just relocates', async () => {
    const { registry, file } = setup();
    await registry.run('entry.move', { date: DATE, id: 'e19abc', to: TOMORROW });
    expect(file()).not.toContain('Kelas');
    expect(file(TOMORROW)).toContain('- (o) 19.00 Kelas bahasa Jepang #me remind:15m ^e19abc');
  });
});

describe('Top 3', () => {
  it('takes any number of priorities; the Top 3 is the first three, in log order', async () => {
    const { registry, doc } = setup();
    await registry.run('top3.add', { date: DATE, id: 'v1tam1' });
    expect(top3(doc()).map((e) => e.entry.id)).toEqual(['a1b2c3', 'd4e5f6', 'g7h8i9', 'v1tam1']);
    await registry.run('top3.replace', { date: DATE, id: 'v1tam1', replaceId: 'g7h8i9' });
    expect(top3(doc()).map((e) => e.entry.id)).toEqual(['a1b2c3', 'd4e5f6', 'v1tam1']);
  });
  it('remove puts it back in the log', async () => {
    const { registry, doc } = setup();
    await registry.run('top3.remove', { date: DATE, id: 'd4e5f6' });
    expect(top3(doc()).map((e) => e.entry.id)).toEqual(['a1b2c3', 'g7h8i9']);
  });
});

describe('When on a line (report 28 Nov 00.37)', () => {
  it('sets a time range and a reminder on a task, and takes them off again', async () => {
    const { registry, file } = setup();
    await registry.run('entry.setWhen', { date: DATE, id: 'v1tam1', time: '07.00', endTime: '09.00', remind: 15 });
    expect(file()).toContain('- [ ] 07.00–09.00 Buy vitamins #me remind:15m ^v1tam1');
    await registry.run('entry.setWhen', { date: DATE, id: 'v1tam1', time: '' });
    expect(file()).toContain('- [ ] Buy vitamins #me ^v1tam1');
  });
  it('a task keeps its time when it becomes an event and back', async () => {
    const { registry, file } = setup();
    await registry.run('entry.setWhen', { date: DATE, id: 'v1tam1', time: '07.00' });
    await registry.run('entry.setMark', { date: DATE, id: 'v1tam1', mark: 'event' });
    expect(file()).toContain('- (o) 07.00 Buy vitamins #me ^v1tam1');
    await registry.run('entry.setMark', { date: DATE, id: 'v1tam1', mark: 'task' });
    expect(file()).toContain('- [ ] 07.00 Buy vitamins #me ^v1tam1');
  });
});

describe('Close the day', () => {
  it('writes mood, moves what is open, sets tomorrow up, and one undo takes it all back', async () => {
    const { registry, file, doc } = setup({ [dayPath(DATE)]: normal, [dayPath(TOMORROW)]: newDayText(TOMORROW) });
    const result = await registry.run('day.close', {
      date: DATE,
      mood: 'good',
      moodLine: 'long day, good end',
      choices: { a1b2c3: 'tomorrow', d4e5f6: 'future', g7h8i9: 'someday', t4glow: 'tomorrow', v1tam1: 'drop' },
      top3: [{ id: 't4glow' }, { text: 'Call the printer #wo' }],
      intention: 'Slow and steady',
    });
    const today = file();
    expect(today).toContain('mood: good');
    expect(today).toMatch(/closed: 2026-11-17T18\.45/);
    expect(today).toContain('- = long day, good end @18.45');
    expect(today).toContain('- [-] Buy vitamins #me ^v1tam1');
    expect(isClosed(doc())).toBe(true);
    const next = doc(TOMORROW);
    expect(top3(next).map((e) => e.entry.text)).toEqual(['Finish Glow Up Boutique phase 2', 'Call the printer']);
    expect(log(next).some((e) => e.entry.id === 'a1b2c3')).toBe(true);
    expect(file(TOMORROW)).toContain('intention: Slow and steady');
    expect(result.toast).toContain('Day closed');
    await result.undo!();
    expect(file()).toBe(normal);
    expect(file(TOMORROW)).toBe(newDayText(TOMORROW));
  });
  it('a line can be marked done without leaving Close the day (report 30 Nov 22.49)', async () => {
    const { registry, file, doc } = setup({ [dayPath(DATE)]: normal, [dayPath(TOMORROW)]: newDayText(TOMORROW) });
    const result = await registry.run('day.close', { date: DATE, choices: { v1tam1: 'done', a1b2c3: 'tomorrow' }, top3: [] });
    expect(file()).toContain('- [x] Buy vitamins #me ^v1tam1');
    expect(log(doc(TOMORROW)).some((e) => e.entry.id === 'v1tam1')).toBe(false);
    await result.undo!();
    expect(file()).toBe(normal);
  });
  it('the Journal is kept as text, never a mood line (reports 1 Dec 21.34–35)', async () => {
    const { registry, file } = setup({ [dayPath(DATE)]: normal, [dayPath(TOMORROW)]: newDayText(TOMORROW) });
    await registry.run('day.close', { date: DATE, journal: 'A long day.\n\nThe venue said yes.', moodLine: 'relieved', choices: {}, top3: [] });
    expect(file()).toMatch(/## On my mind\nA long day\.\n\nThe venue said yes\./);
    expect(file()).toContain('- = relieved @18.45');
    expect(file()).not.toContain('- = A long day');
  });
  it('several lines on your mind stay list lines (27 Nov: the extra lines broke the file)', async () => {
    const { registry, file, doc } = setup({ [dayPath(DATE)]: normal, [dayPath(TOMORROW)]: newDayText(TOMORROW) });
    await registry.run('day.close', { date: DATE, moodLine: 'still sick\nsome tasks got done\n\nfeels fulfilling a bit', choices: {}, top3: [] });
    expect(file()).toMatch(/- = still sick @18\.45 \^\S+\n  - = some tasks got done \^\S+\n  - = feels fulfilling a bit \^\S+/);
    expect(log(doc()).filter((e) => e.entry.mark === 'mood' && /sick|tasks|fulfilling/.test(e.entry.text))).toHaveLength(3);
  });
  it('catch-up marks quiet days as looked at, with an optional line', async () => {
    const { registry, file } = setup({});
    await registry.run('day.catchUp', { dates: ['2026-11-15', '2026-11-16'], lines: { '2026-11-15': 'beach day' } });
    expect(file('2026-11-15')).toMatch(/closed: 2026-11-17T18\.45/);
    expect(file('2026-11-15')).toContain('- beach day #me');
    expect(file('2026-11-16')).toContain('closed: skipped');
  });
});

describe('evening rules', () => {
  const doc = parseDoc(normal);
  const at = (h: number, m = 0) => new Date(2026, 10, 18, h, m);
  it('open by day, close from 21:00, late after 01:00 until the day turns', () => {
    expect(dayPhase(doc, at(14), DEFAULT_CLOCK)).toBe('open');
    expect(dayPhase(doc, at(21), DEFAULT_CLOCK)).toBe('close');
    expect(dayPhase(doc, at(0, 30), DEFAULT_CLOCK)).toBe('close');
    expect(dayPhase(doc, at(1, 30), DEFAULT_CLOCK)).toBe('late');
    expect(dayPhase(parseDoc(normal.replace('closed:', 'closed: 2026-11-17T22.10')), at(23), DEFAULT_CLOCK)).toBe('closed');
  });
  it('quiet days stop at the last used day; a brand new journal has none', async () => {
    const used = parseDoc(normal);
    const blank = parseDoc(newDayText('x'));
    const days: Record<string, typeof used | null> = { '2026-11-14': used, '2026-11-15': null, '2026-11-16': blank };
    expect(await quietDays(async (d) => days[d] ?? null, DATE)).toEqual(['2026-11-15', '2026-11-16']);
    expect(await quietDays(async () => null, DATE)).toEqual([]);
  });
});

describe('the day clock', () => {
  const at = (h: number, m: number) => journalDate(new Date(2026, 10, 18, h, m));
  it('a day runs from 04:00 to 04:00', () => {
    expect(at(0, 30)).toBe('2026-11-17');
    expect(at(3, 59)).toBe('2026-11-17');
    expect(at(4, 0)).toBe('2026-11-18');
    expect(at(23, 59)).toBe('2026-11-18');
  });
  it('crosses a month boundary', () => {
    expect(journalDate(new Date(2026, 11, 1, 2, 0))).toBe('2026-11-30');
  });
});
