// The event log (foundation B2.9, B4.6; spec docs/specs/2026-12-19-dates-and-logs.md rules 2–6).
import { describe, expect, it } from 'vitest';
import { readActions, REMOVED_LINE } from '../src/core/activity';
import { entryCommands } from '../src/core/commands/entry';
import { moveCommands } from '../src/core/commands/move';
import { createRegistry, type Command, type Result } from '../src/core/commands/registry';
import { findEntry, parseDoc, removeEntry, serializeDoc } from '../src/core/format/doc';
import { readPlace } from '../src/core/places';
import { eventLine, fromScreenEvent, ranEvent, safeRef, sessionFor, testUntilOf, whereNow } from '../src/core/rules/events';
import { memoryStorage } from '../src/platform/storage.memory';

const DATE = '2026-11-17';
const SECRET = 'Zqx secret plan';

// Runs commands like the app does (state/commands.svelte.ts) and writes their events to the memory journal.
function setup() {
  const files = memoryStorage({});
  const lines: string[] = [];
  const at = new Date(2026, 10, 17, 9, 12);
  const registry = createRegistry(
    { files, now: () => at, today: () => DATE, changed: () => {} },
    async (command: Command, params: unknown, result: Result) => {
      const find = async (place: string, id: string) => findEntry(await readPlace(files, place), id)?.entry;
      const note = result.log ?? (await command.log?.(params, { result, today: DATE, find }));
      const line = eventLine(at, 'own', ranEvent(command.name, params, note, { how: 'click', where: 'home' }));
      lines.push(line);
      await files.append('.dashboard/events/2026-11.pc.jsonl', line + '\n');
    },
  );
  [...entryCommands, ...moveCommands].forEach((c) => registry.add(c));
  const settle = () => new Promise((r) => setTimeout(r, 0));
  const ids = async () => (await readPlace(files, DATE)).lines.filter((l) => l.entry).map((l) => l.entry!.id!);
  return { files, registry, lines, settle, ids };
}

describe('the event log', () => {
  it('never writes what was typed or a line\'s words, whatever the command (rule 2)', async () => {
    const { registry, lines, settle, ids } = setup();
    await registry.run('entry.add', { date: DATE, mark: 'task', text: `${SECRET} #me` });
    const [id] = await ids();
    await registry.run('entry.edit', { date: DATE, id, text: `${SECRET} two` });
    await registry.run('entry.setTag', { date: DATE, id, tag: 'work' });
    await registry.run('entry.move', { date: DATE, id, to: '2026-11-20' });
    await registry.run('entry.done', { date: '2026-11-20', id });
    await registry.run('entry.cancel', { date: '2026-11-20', id });
    await settle();
    expect(lines.length).toBe(6);
    for (const line of lines) {
      expect(line).not.toMatch(/zqx|secret|plan/i);
      const keys = Object.keys(JSON.parse(line));
      expect(keys.every((k) => ['at', 'session', 'event', 'action', 'module', 'page', 'tab', 'where', 'how', 'result', 'ref', 'detail'].includes(k))).toBe(true);
    }
    expect(JSON.parse(lines[4])).toMatchObject({ event: 'ran', action: 'entry.done', how: 'click', where: 'home', result: 'ok', ref: { place: '2026-11-20', id }, detail: { kind: 'done', tag: 'work' } });
    expect(JSON.parse(lines[3]).detail).toMatchObject({ kind: 'moved', to: '2026-11-20' });
    expect(JSON.parse(lines[5])).toMatchObject({ action: 'entry.cancel', ref: { place: '2026-11-20', id } });
  });

  it('keeps only code names and the app\'s own IDs', () => {
    const line = JSON.parse(eventLine(new Date(), 'own', { event: 'open', module: 'journal', page: 'my diary', tab: '2026-11-17', where: 'sheet', action: 'say "hi"' }));
    expect(line).toMatchObject({ module: 'journal', page: 'other', tab: 'other', action: 'other' });
    expect(safeRef({ place: DATE, id: 'k3f9ab' })).toEqual({ place: DATE, id: 'k3f9ab' });
    expect(safeRef({ place: DATE, id: 'my-own-block' })).toBeUndefined();
    // A routine's ID starts with a word from its text: only its random end is kept.
    expect(safeRef({ place: 'routines', id: 'r-japanese-k3f9' })).toEqual({ place: 'routines', id: 'r-*-k3f9' });
    expect(safeRef({ place: 'Days/2026 secret', id: 'k3f9ab' })).toBeUndefined();
    // A repeat's task and a reminder's time keep their date or time key (the review, 19 Dec).
    expect(safeRef({ place: DATE, id: 'r-gym-ab12-20261219' })).toEqual({ place: DATE, id: 'r-*-ab12-20261219' });
    expect(safeRef({ place: 'routines', id: 'r-gym-ab12-0800' })).toEqual({ place: 'routines', id: 'r-*-ab12-0800' });
    // A focus session's params.id is its own log line: only the note's ref (the task) counts.
    expect(ranEvent('focus.log', { date: DATE, id: 'fabcde', text: '25 min focus' }, { kind: 'focus', detail: '25 min', writesId: true, matters: true }, {}).ref).toBeUndefined();
    // Close the day's summary fits (it was cut at 40 characters).
    expect(JSON.parse(eventLine(new Date(), 'own', { event: 'ran', detail: { kind: 'closed', note: 'okay · 3 done · 2 to tomorrow · 1 moved on' } })).detail.note).toBe('okay · 3 done · 2 to tomorrow · 1 moved on');
    expect(JSON.parse(eventLine(new Date(), 'own', { event: 'ran', detail: { kind: 'focus', note: 'okay — "I talked to Mum"' } })).detail).toEqual({ kind: 'focus' });
  });

  it('marks test and dev sessions apart (rule 6)', () => {
    const now = new Date(2026, 11, 19, 15, 0);
    expect(testUntilOf('2026-12-19T15:30')).toEqual(new Date(2026, 11, 19, 15, 30));
    expect(testUntilOf('soon')).toBeNull();
    expect(sessionFor(now, testUntilOf('2026-12-19T15:30'), false)).toBe('test');
    expect(sessionFor(now, testUntilOf('2026-12-19T14:30'), false)).toBe('own');
    expect(sessionFor(now, null, false)).toBe('own');
    expect(sessionFor(now, null, true)).toBe('dev');
  });

  it('screen events take the one shape: sheet, half page, full page, card', () => {
    expect(fromScreenEvent({ event: 'open', what: 'peek', module: 'calendar', tab: 'month' })).toEqual({ event: 'open', where: 'sheet', module: 'calendar', tab: 'month' });
    expect(fromScreenEvent({ event: 'open', what: 'panel:settings', module: 'tools' })).toEqual({ event: 'open', where: 'half', page: 'settings', module: 'tools' });
    expect(fromScreenEvent({ event: 'open', what: 'book:month', module: 'journal' })).toEqual({ event: 'open', where: 'full', page: 'month', module: 'journal' });
    expect(fromScreenEvent({ event: 'open', what: 'card:focus', module: 'focus' })).toEqual({ event: 'open', where: 'card', page: 'card', module: 'focus' });
    expect(fromScreenEvent({ event: 'start', what: '1.19.0' })).toEqual({ event: 'start', detail: { version: '1.19.0' } });
    const lane = { quick: null, panel: null };
    expect(whereNow({ welcome: false, adding: false, menuOpen: false, shelf: null, ritual: null, tool: null, book: null, lanes: { left: lane, right: { quick: 'calendar:month', panel: null } }, pinned: [] })).toBe('sheet');
  });
});

describe('Activity reads the words from the journal (rule 4)', () => {
  it('shows a line\'s current words, finds archived and moved lines, and says when a line is gone', async () => {
    const { files, registry, settle, ids } = setup();
    await registry.run('entry.add', { date: DATE, mark: 'task', text: 'Room cleanup' });
    await registry.run('entry.add', { date: DATE, mark: 'task', text: 'Call the venue' });
    await registry.run('entry.add', { date: DATE, mark: 'task', text: 'Old note' });
    const [a, b, c] = await ids();
    await registry.run('entry.edit', { date: DATE, id: a, text: 'Room cleanup, all of it' });
    await registry.run('entry.move', { date: DATE, id: b, to: '2026-11-20' });
    await registry.run('entry.archive', { date: DATE, id: c });
    await settle();
    const actions = await readActions(files, '2026-11');
    expect(actions.map((x) => [x.kind, x.item])).toEqual([
      ['added', 'Room cleanup, all of it'],
      ['added', 'Call the venue'], // found on the day it moved to
      ['added', 'Old note'],
      ['edited', 'Room cleanup, all of it'],
      ['moved', 'Call the venue'],
      ['archived', 'Old note'],
    ]);
    // Deleted by hand in Obsidian: Activity says so instead of guessing.
    const path = `Days/2026/${DATE}.md`;
    const doc = parseDoc((await files.read(path))!);
    removeEntry(doc, a);
    await files.write(path, serializeDoc(doc));
    const after = await readActions(files, '2026-11');
    expect(after[0].item).toBe(REMOVED_LINE);
    // A cut line that is still valid JSON (a number, null) doesn't stop the month loading.
    await files.append('.dashboard/events/2026-11.pc.jsonl', '42\nnull\n');
    expect((await readActions(files, '2026-11')).length).toBe(after.length);
  });
});
