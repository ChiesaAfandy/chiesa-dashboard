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

import { bestHours, byTask, duration, sessionsOf, streak } from '../src/modules/focus/stats';
import { clockReading, pieces, pointAt } from '../src/core/rules/clockface';

describe('focus history and the clock face', () => {
  it('reads sessions from the log and sums them up', () => {
    const at = (iso: string, detail: string, item?: string): Action => ({ at: new Date(iso).toISOString(), command: 'focus.log', kind: 'focus', detail, item, matters: true });
    const list = sessionsOf([at('2026-11-17T10:45:00', '25 min', 'WO'), at('2026-11-17T11:15:00', '25 min', 'WO'), at('2026-11-16T20:00:00', '50 min', 'Glow')]);
    expect(list.map((s) => [s.day, s.from, s.to])).toEqual([['2026-11-17', 620, 645], ['2026-11-17', 650, 675], ['2026-11-16', 1150, 1200]]);
    expect(byTask(list)[0]).toMatchObject({ task: 'WO', minutes: 50, count: 2 });
    expect(duration(125)).toBe('2 h 05 min');
    expect(streak(new Set(['2026-11-16', '2026-11-17', '2026-11-14']), '2026-11-17')).toBe(2);
    expect(bestHours(list)).toBe('');
  });

  it('puts times on the diamond and reads 12 or 24 h', () => {
    expect(pointAt(0)).toEqual({ x: 120, y: 12 });
    expect(pointAt(360)).toEqual({ x: 228, y: 120 });
    expect(pointAt(1080)).toEqual({ x: 12, y: 120 });
    expect(pieces(0, 30).length).toBe(2);
    expect(pieces(350, 370).length).toBe(2); // split at the right corner
    const d = new Date(2026, 10, 17, 18, 45);
    expect(clockReading(d)).toEqual({ time: '6.45', half: 'PM' });
    expect(clockReading(d, true)).toEqual({ time: '18.45', half: '' });
  });
});

import { parseDoc } from '../src/core/format/doc';
import { focusedLabel, focusedUnder } from '../src/modules/journal/parts/focused';

describe('focus time on a task', () => {
  it('adds up the focus lines under the task, not under the next one', () => {
    const doc = parseDoc(['## Log', '- [ ] WO closing #wo ^t1', '  - ◷ 25 min focus 10.20–10.45 · outline done ^f1', '  - ◷ 50 min focus 11.00–11.50 ^f2', '- [ ] Room cleanup ^t2', '  - ◷ 25 min focus 12.00–12.25 ^f3', ''].join('\n'));
    expect(focusedUnder(doc, 't1')).toBe(75);
    expect(focusedUnder(doc, 't2')).toBe(25);
    expect(focusedLabel(75)).toBe('◷ 1 h 15 so far');
    expect(focusedLabel(25)).toBe('◷ 25 min so far');
    expect(focusedLabel(0)).toBe('');
  });
});
