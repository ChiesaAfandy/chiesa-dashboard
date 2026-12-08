// A calendar whose link fails waits its turn like the rest (review 9 Dec: it was retried
// every 15 s), and a calendar removed while fetching doesn't come back.
import { describe, expect, it, vi } from 'vitest';

const calls: string[] = [];
let release: (() => void) | null = null;
vi.mock('../src/modules/calendar/outside/native', () => ({
  native: {
    list: async () => '[]',
    save: async () => {},
    setLink: async () => {},
    forget: async () => {},
    cached: async () => ({}),
    fetch: async (id: string) => {
      calls.push(id);
      if (id === 'slow') await new Promise<void>((r) => (release = r));
      return id === 'bad' ? { error: "Couldn't reach it (offline?)" } : { text: 'BEGIN:VCALENDAR\r\nEND:VCALENDAR', at: Date.now() };
    },
  },
}));

const { outside, refresh, refreshDue, remove } = await import('../src/modules/calendar/outside/feeds.svelte');

describe('outside calendars: refreshing', () => {
  it('a failing link is tried once per 30 minutes, not on every background tick', async () => {
    outside.loaded = true;
    outside.feeds = [{ id: 'bad', name: 'Work', colour: '#000', home: 'always', hidden: false }];
    await refreshDue();
    await refreshDue();
    await refreshDue();
    expect(calls.filter((c) => c === 'bad')).toHaveLength(1);
    expect(outside.copies.bad.error).toMatch(/offline/);
  });

  it('removing a calendar while it fetches leaves nothing behind', async () => {
    outside.feeds = [{ id: 'slow', name: 'Slow', colour: '#000', home: 'always', hidden: false }];
    const fetching = refresh('slow');
    await new Promise((r) => setTimeout(r, 0));
    await remove('slow');
    release?.();
    await fetching;
    expect(outside.copies.slow).toBeUndefined();
  });
});
