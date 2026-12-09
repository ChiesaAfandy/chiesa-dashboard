// 1.8.0: a journal copy of an outside event shows once (item 7), Search finds outside events and
// opens the Calendar's day (item 8), reminders for outside events only when asked (item 10).
process.env.TZ = 'Asia/Jakarta';
import { describe, expect, it, vi } from 'vitest';
import { sameThing, withoutCopies } from '../src/core/rules/copies';
import { dueNow } from '../src/core/rules/reminders';
import { DEFAULT_CLOCK } from '../src/core/rules/time';
import { queryOf } from '../src/core/search';

const ICS = ['BEGIN:VCALENDAR', 'BEGIN:VEVENT', 'UID:s', 'SUMMARY:Team standup', 'LOCATION:Meet', 'DTSTART:20261120T020000Z', 'DTEND:20261120T023000Z', 'RRULE:FREQ=DAILY;COUNT=5', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
const saved: string[] = vi.hoisted(() => []);
vi.mock('../src/modules/calendar/outside/native', () => ({
  native: {
    list: async () => JSON.stringify({ calendars: [{ id: 'work-1', name: 'Work', colour: '#1F8A96', home: 'always', hidden: false }], remind: 10 }),
    save: async (json: string) => { saved.push(json); },
    setLink: async () => {},
    forget: async () => {},
    cached: async () => ({ at: 1, text: ICS }),
    fetch: async () => ({ at: 2, text: ICS }), // like Rust: always the last good copy
  },
}));
const { outsideItems } = await import('../src/modules/calendar/outside/feeds.svelte');
const { outsideSearch } = await import('../src/modules/calendar/outside/search');

const outsideItem = (title: string, time: string) => ({ date: '2026-11-20', time, title, kind: 'event' as const, module: 'calendar', outside: { id: 'w', name: 'Work', colour: '#000', mark: 'W', home: true } });

describe('1.8.0', () => {
  it('a journal copy hides the outside event on that day only', () => {
    const mine = { date: '2026-11-20', time: '09.00', title: 'Team  Standup', kind: 'event' as const, module: 'journal' };
    const items = [mine, outsideItem('Team standup', '09.00'), outsideItem('Design review', '14.30'), { ...outsideItem('Team standup', '09.00'), date: '2026-11-21' }];
    expect(withoutCopies(items).map((i) => `${i.date} ${i.title} ${i.module}`)).toEqual(['2026-11-20 Team  Standup journal', '2026-11-20 Design review calendar', '2026-11-21 Team standup calendar']);
    expect(sameThing({ time: '09.00', text: 'Team standup' }, { time: '09.00', text: 'team standup ' })).toBe(true);
  });

  it('reminders: an outside event reminds only with Remind me on (the item carries its minutes)', async () => {
    const items = await outsideItems('2026-11-20', '2026-11-20', new Date('2026-11-20T08:00:00'));
    expect(items[0]).toMatchObject({ time: '09.00', remind: 10 });
    const at = (t: string) => new Date(`2026-11-20T${t}:00`).getTime();
    expect(dueNow('2026-11-20', items, at('08:51'), 0, DEFAULT_CLOCK, new Set())).toHaveLength(1);
    expect(dueNow('2026-11-20', items, at('08:40'), 0, DEFAULT_CLOCK, new Set())).toHaveLength(0);
  });

  it('Search finds outside events, coming ones nearest first, and opens the Calendar day', async () => {
    const open = vi.fn();
    const hits = await outsideSearch({ open } as never)(queryOf('standup', '2026-11-22'));
    expect(hits.map((h) => h.when)).toEqual(['2026-11-22', '2026-11-23', '2026-11-24', '2026-11-21', '2026-11-20']);
    expect(hits[0]).toMatchObject({ group: 'Outside · Work', entry: { mark: 'event', text: 'Team standup' } });
    hits[0].open!();
    expect(open).toHaveBeenCalledWith('calendar', 'month', '2026-11-22');
    expect(await outsideSearch({ open } as never)(queryOf('meet', '2026-11-22'))).toHaveLength(5); // the place counts too
  });
});

describe('1.9.0 D: the Journal chip', () => {
  it('hides the journal on the pages, never outside events, and is saved with the calendars', async () => {
    const { hiddenOnPages, setJournalHidden, load } = await import('../src/modules/calendar/outside/feeds.svelte');
    await load();
    const mine = { date: '2026-11-20', time: '09.00', title: 'Fitting', kind: 'event' as const, module: 'journal' };
    expect(hiddenOnPages(mine)).toBe(false);
    await setJournalHidden(true);
    expect(hiddenOnPages(mine)).toBe(true);
    expect(hiddenOnPages(outsideItem('Team standup', '09.00') as never)).toBe(false);
    expect(JSON.parse(saved.at(-1)!).journalHidden).toBe(true);
    await setJournalHidden(false);
    expect(hiddenOnPages(mine)).toBe(false);
  });
});
