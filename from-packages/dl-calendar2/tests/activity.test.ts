import { describe, expect, it } from 'vitest';
import { activityMarkdown, readActions, sentence, type Action } from '../src/core/activity';
import { entryCommands } from '../src/core/commands/entry';
import { moveCommands } from '../src/core/commands/move';
import { createRegistry, type Command, type Result } from '../src/core/commands/registry';
import { findEntry } from '../src/core/format/doc';
import { readPlace } from '../src/core/places';
import { memoryStorage } from '../src/platform/storage.memory';

const DATE = '2026-11-17';

// Runs commands like the app does, and keeps what each would write to the log.
function setup() {
  const files = memoryStorage({});
  const notes: unknown[] = [];
  const registry = createRegistry(
    { files, now: () => new Date(2026, 10, 17, 9, 12), today: () => DATE, changed: () => {} },
    async (command: Command, params: unknown, result: Result) => {
      const find = async (place: string, id: string) => findEntry(await readPlace(files, place), id)?.entry;
      notes.push(result.log ?? (await command.log?.(params, { result, today: DATE, find })));
    },
  );
  [...entryCommands, ...moveCommands].forEach((c) => registry.add(c));
  return { files, registry, notes };
}

describe('the action log', () => {
  it('commands describe themselves: added, finished, moved, small edits', async () => {
    const { files, registry, notes } = setup();
    await registry.run('entry.add', { date: DATE, mark: 'task', text: 'Room cleanup #me' });
    const id = (await readPlace(files, DATE)).lines.find((l) => l.entry)!.entry!.id!;
    await registry.run('entry.done', { date: DATE, id });
    await registry.run('entry.done', { date: DATE, id });
    await registry.run('entry.add', { date: DATE, mark: 'task', text: 'Request reimbursement' });
    const id2 = (await readPlace(files, DATE)).lines.filter((l) => l.entry).at(-1)!.entry!.id!;
    await registry.run('entry.move', { date: DATE, id: id2, to: '2026-11-20' });
    await new Promise((r) => setTimeout(r, 0));
    expect(notes).toMatchObject([
      { kind: 'added', item: 'Room cleanup', where: DATE, tag: 'me', matters: true },
      { kind: 'done', item: 'Room cleanup', matters: true },
      { kind: 'undone', item: 'Room cleanup', matters: false },
      { kind: 'added', item: 'Request reimbursement' },
      { kind: 'moved', item: 'Request reimbursement', detail: 'Fri 20 Nov', matters: true },
    ]);
  });

  it('reads every device, skips broken lines, and reads old lines by their title', async () => {
    const line = (at: string, extra: object) => JSON.stringify({ at, by: 'user', ...extra });
    const files = memoryStorage({
      '.dashboard/history/2026-11.pc.jsonl': [
        line('2026-11-17T02:12:00Z', { command: 'entry.done', params: {}, log: { kind: 'done', item: 'Room cleanup', matters: true } }),
        '{broken',
        line('2026-11-17T01:00:00Z', { command: 'entry.done', params: { date: DATE, id: 'x' } }),
      ].join('\n'),
      '.dashboard/history/2026-11.laptop.jsonl': line('2026-11-17T03:00:00Z', { command: 'entry.add', params: { date: DATE, text: 'Buy vitamins' } }),
      '.dashboard/history/2026-10.pc.jsonl': line('2026-10-01T03:00:00Z', { command: 'x' }),
    });
    const actions = await readActions(files, '2026-11', { 'entry.done': 'Mark done / not done' });
    expect(actions.map((a) => [a.kind, a.item, a.matters])).toEqual([
      ['other', 'Mark done / not done', false],
      ['done', 'Room cleanup', true],
      ['added', 'Buy vitamins', true],
    ]);
  });

  it('says it in words, and exports the month as Markdown', () => {
    const a = (kind: Action['kind'], extra: Partial<Action> = {}): Action => ({ at: '2026-11-17T06:40:00Z', command: 'x', kind, matters: true, ...extra });
    const words = (x: Action) => sentence(x).map(([s]) => s).join('');
    expect(words(a('moved', { item: 'Request reimbursement', detail: 'Fri 20' }))).toBe('Moved Request reimbursement to Fri 20');
    expect(words(a('focus', { item: 'WO closing', detail: '25 min' }))).toBe('Focused 25 min on WO closing');
    expect(words(a('closed', { detail: 'okay · 2 to tomorrow' }))).toBe('Closed the day: okay · 2 to tomorrow');
    const md = activityMarkdown('2026-11', [a('done', { item: 'Room cleanup', where: DATE, tag: 'me' }), a('edited', { item: 'x', matters: false })], DATE);
    expect(md).toContain('# Activity · November 2026');
    expect(md).toContain('[[2026-11-17]]');
    expect(md).toMatch(/- \d\d\.\d\d Finished \*\*Room cleanup\*\* · Day · Tue 17 Nov #me/);
    expect(md).toContain('_+1 small change_');
  });
});
