import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { entryCommands } from '../src/core/commands/entry';
import { createRegistry } from '../src/core/commands/registry';
import { createDays } from '../src/core/days';
import { dayPath } from '../src/core/format/day';
import { journalDate } from '../src/core/rules/time';
import { memoryStorage } from '../src/platform/storage.memory';

const normal = readFileSync(new URL('./fixtures/day-normal.md', import.meta.url), 'utf8');
const DATE = '2026-11-17';

function setup(files: Record<string, string> = { [dayPath(DATE)]: normal }) {
  const storage = memoryStorage(files);
  const registry = createRegistry({ days: createDays(storage), now: () => new Date(2026, 10, 17, 18, 45) });
  entryCommands.forEach((c) => registry.add(c));
  const file = () => storage.files.get(dayPath(DATE))!;
  return { storage, registry, file };
}

describe('entry.done', () => {
  it('ticks a task with the time, and undo puts the file back exactly', async () => {
    const { registry, file } = setup();
    const result = await registry.run('entry.done', { date: DATE, id: 'v1tam1' });
    expect(file()).toContain('- [x] Buy vitamins #me @18.45 ^v1tam1');
    await result.undo!();
    expect(file()).toBe(normal);
  });
  it('unticks a done task', async () => {
    const { registry, file } = setup();
    await registry.run('entry.done', { date: DATE, id: 'p81mzq' });
    expect(file()).toContain('- [ ] Pay the venue deposit #wo ^p81mzq');
  });
  it('leaves events and moved tasks alone', async () => {
    const { registry, file } = setup();
    expect((await registry.run('entry.done', { date: DATE, id: 'e19abc' })).undo).toBeUndefined();
    expect((await registry.run('entry.done', { date: DATE, id: 't5c0ra' })).undo).toBeUndefined();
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
  it('starts a new day file when there is none', async () => {
    const { registry, file } = setup({});
    await registry.run('entry.add', { date: DATE, mark: 'mood', text: 'calm' });
    expect(file()).toMatch(/^---\ndate: 2026-11-17\n[\s\S]*## Log\n- = calm @18.45 \^[a-z0-9]{6}\n$/);
  });
  it('ignores an empty line', async () => {
    const { registry, file } = setup();
    await registry.run('entry.add', { date: DATE, mark: 'task', text: '   ' });
    expect(file()).toBe(normal);
  });
  it('sees a change made in Obsidian between two commands', async () => {
    const { registry, storage, file } = setup();
    await storage.write(dayPath(DATE), normal.replace('Buy vitamins', 'Buy vitamins and zinc'));
    await registry.run('entry.done', { date: DATE, id: 'v1tam1' });
    expect(file()).toContain('- [x] Buy vitamins and zinc #me @18.45 ^v1tam1');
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
