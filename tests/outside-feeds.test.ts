// Outside calendars (R12): Show on Home and work hours (D13), the marks (D9), the line
// "Write in the journal" makes (D15), and that the Journal never gets their events (D11).
process.env.TZ = 'Asia/Jakarta';
import { describe, expect, it } from 'vitest';
import { homeShows, markOf, type Feed } from '../src/modules/calendar/outside/feeds.svelte';
import { lineFor } from '../src/modules/calendar/outside/write';
import { routeCapture } from '../src/modules/journal/capture';
import { readFileSync } from 'node:fs';

const feed = (over: Partial<Feed>): Feed => ({ id: 'work-1', name: 'Work', colour: '#1F8A96', home: 'work', hidden: false, ...over });
const work = { days: [1, 2, 3, 4, 5], from: '08.00', to: '17.00' };

describe('outside calendars: rules', () => {
  it('Show on Home: always, never, or only in work hours', () => {
    const friday10 = new Date('2026-11-20T10:00:00');
    const friday18 = new Date('2026-11-20T18:00:00');
    const saturday10 = new Date('2026-11-21T10:00:00');
    expect(homeShows(feed({}), friday10, work)).toBe(true);
    expect(homeShows(feed({}), friday18, work)).toBe(false);
    expect(homeShows(feed({}), saturday10, work)).toBe(false);
    expect(homeShows(feed({ home: 'always' }), saturday10, work)).toBe(true);
    expect(homeShows(feed({ home: 'never' }), friday10, work)).toBe(false);
  });

  it('a calendar is marked by its first letter, two when another starts the same', () => {
    const a = feed({ id: 'a', name: 'Work' });
    const b = feed({ id: 'b', name: 'Wedding clients' });
    const c = feed({ id: 'c', name: 'holidays' });
    expect(markOf(c, [a, c])).toBe('H');
    expect(markOf(a, [a, b])).toBe('Wo');
    expect(markOf(b, [a, b])).toBe('We');
  });

  it('Write in the journal makes a normal timed event line through the Journal capture', () => {
    const item = { date: '2026-11-20', time: '14.30', end: '15.30', title: 'Design review', kind: 'event' as const, module: 'calendar', outside: { id: 'w', name: 'Work', colour: '#000', mark: 'W', home: true } };
    expect(lineFor(item)).toBe('14.30–15.30 Design review');
    const route = routeCapture(lineFor(item), '2026-11-20', 'day', '2026-11-20', 'event');
    expect(route.body).toContain('Design review');
    expect(JSON.stringify(route.params)).toContain('14.30');
  });

  it('the Journal reads the date spine without outside events (ctx.between filters them)', () => {
    const boot = readFileSync('src/features/shell/context.svelte.ts', 'utf8'); // the PageContext (G6)
    expect(boot).toMatch(/withOutside\(all, options\.outside\)/); // the filter itself: roles.test (B3.5)
    // the Journal never asks for them, except Close the week's meeting count
    const asks = (f: string) => /between\([^)]*outside: true/.test(readFileSync(f, 'utf8'));
    expect(asks('src/modules/journal/CloseWeekBook.svelte')).toBe(true);
    expect(asks('src/modules/journal/home/JournalPeek.svelte')).toBe(false);
    expect(asks('src/modules/journal/FuturePanel.svelte')).toBe(false);
  });
});
