// `08` 70, made automatic (Chiesa 19 Dec): the real event-log writer (state/events.svelte.ts) marks a test session
// while `.dashboard/test-until` holds a time not yet passed, and goes back to `own` once it has passed. Each event is
// marked by its own time. Run as the installed app would be (Tauri, not a dev build).
import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { memoryStorage } from '../src/platform/storage.memory';

vi.mock('@tauri-apps/api/core', () => ({ isTauri: () => true, invoke: async () => undefined }));
vi.mock('../src/platform/vault', () => ({ deviceName: () => 'pc-test' }));
vi.stubEnv('DEV', false);
afterAll(() => vi.unstubAllEnvs());

const { startEvents, record, flushEvents } = await import('../src/state/events.svelte');

const FILE = '.dashboard/events/2026-12.pc-test.jsonl';
const at = (h: number, m: number, s = 0) => new Date(2026, 11, 19, h, m, s);
const sessions = async (files: ReturnType<typeof memoryStorage>) =>
  ((await files.read(FILE)) ?? '').trim().split('\n').filter(Boolean).map((l) => JSON.parse(l).session);

describe('the test-session mark (08 70)', () => {
  let files: ReturnType<typeof memoryStorage>;
  beforeEach(() => {
    files = memoryStorage({});
    startEvents(files);
  });

  it('with no test file, events are your own', async () => {
    record({ event: 'open', where: 'sheet', module: 'journal' }, at(15, 0));
    await flushEvents();
    expect(await sessions(files)).toEqual(['own']);
  });

  it('until the test file\'s time, events are marked test; after it, own again', async () => {
    await files.write('.dashboard/test-until', '2026-12-19T15:30');
    record({ event: 'open', where: 'sheet', module: 'journal' }, at(15, 10));
    record({ event: 'ran', action: 'entry.done', how: 'click' }, at(15, 29, 50));
    record({ event: 'ran', action: 'entry.done', how: 'click' }, at(15, 30, 10)); // same batch, after the time
    await flushEvents();
    expect(await sessions(files)).toEqual(['test', 'test', 'own']);
  });

  it('a test file written while the app runs counts from the next write', async () => {
    record({ event: 'open', where: 'half', module: 'journal' }, at(15, 0));
    await flushEvents();
    await files.write('.dashboard/test-until', '2026-12-19 16:00'); // a space works too
    record({ event: 'open', where: 'full', module: 'journal' }, at(15, 5));
    await flushEvents();
    expect(await sessions(files)).toEqual(['own', 'test']);
  });

  it('a test file that doesn\'t hold a time changes nothing', async () => {
    await files.write('.dashboard/test-until', 'later');
    record({ event: 'open', where: 'sheet', module: 'calendar' }, at(15, 0));
    await flushEvents();
    expect(await sessions(files)).toEqual(['own']);
  });
});
