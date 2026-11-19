import { describe, expect, it } from 'vitest';
import { routeCapture } from '../src/modules/journal/capture';
import { focusCommands } from '../src/modules/journal/commands/focus';
import { createRegistry } from '../src/core/commands/registry';
import { dayPath, newDayText } from '../src/core/format/day';
import * as focus from '../src/core/rules/focus';
import { grouped, matches, queryOf, searchAll } from '../src/core/search';
import { daySearchSource, journalSearchSource } from '../src/modules/journal/search';
import { memoryStorage } from '../src/platform/storage.memory';

const TODAY = '2026-11-17';

describe('capture routing', () => {
  it('goes to today by default, and prefixes send it elsewhere', () => {
    expect(routeCapture('Call Rina #wo', TODAY).params).toEqual({ date: TODAY, mark: 'task', text: 'Call Rina #wo' });
    expect(routeCapture('Call Rina #wo', TODAY).where).toBe("Today's log · task · Wo");
    expect(routeCapture('/s pottery class', TODAY)).toMatchObject({ to: 'someday', body: 'pottery class', params: { date: 'someday' } });
    expect(routeCapture('/f tax report jan', TODAY)).toMatchObject({ to: 'future', where: 'Future · January 2027 · Me' });
    expect(routeCapture('/r stretch', TODAY)).toMatchObject({ name: 'routine.add', params: { text: 'stretch', rhythm: 'daily' } });
  });

  it('says a typed day, and keeps the mark picked in the panel', () => {
    expect(routeCapture('Dentist fri', TODAY).where).toBe('Fri 20 Nov log · task · Me');
    expect(routeCapture('tired but okay', TODAY, 'day', undefined, 'mood').params).toMatchObject({ mark: 'mood' });
    expect(routeCapture('/t   ', TODAY).body).toBe('');
  });

  it('on the Full page it writes to the page that is open', () => {
    expect(routeCapture('Renew domain', TODAY, 'month', '2026-12-01').params).toEqual({ date: 'month:2026-12', mark: 'task', text: 'Renew domain' });
    expect(routeCapture('an idea', TODAY, 'someday').where).toBe('Someday · an idea · Me');
  });
});

describe('search', () => {
  const files = memoryStorage({
    [dayPath('2026-11-16')]: `${newDayText('2026-11-16')}- [ ] Buy vitamins #me ^v1tam1\n- [>] Café visit #fx → [[2026-11-17]] ^c4f3aa\n\n## On my mind\nAsk about the vitamin brand\n`,
    [dayPath('2026-11-17')]: `${newDayText('2026-11-17')}- [ ] Japanese homework #me ^jp0001\n`,
    'Journal/Someday.md': '# Someday\n\n## Ideas\n- [ ] Vitamin D test #me ^vd0001\n',
    'Journal/Routines.md': '# Routines\n\n## Routines\n- Vitamins rhythm:daily #me ^r-vit-0001\n\n## Paused\n\n## Archived\n',
    'Journal/Archive/2026-11.md': '# Archive · 2026-11\n\n## Archived\n- [ ] Old vitamin idea #me from:[[Someday]] archived:2026-11-10T10.00 ^ov0001\n',
  });
  const journalFiles = { ...files, read: (p: string) => files.read(`Journal/${p}`), list: (p: string) => files.list(`Journal/${p}`) };
  const sources = [daySearchSource(files), journalSearchSource(journalFiles as never)];

  it('needs every word, ignoring case and accents', () => {
    const q = queryOf('CAFE visit', TODAY);
    expect(matches(q, 'Café visit')).toBe(true);
    expect(matches(q, 'Café')).toBe(false);
    expect(matches(queryOf('#fx', TODAY), 'Café visit', 'fx')).toBe(true);
  });

  it('finds lines on days, pages and On my mind, days first, archive only when asked', async () => {
    const hits = await searchAll(sources, queryOf('vitamin', TODAY));
    expect(hits.map((h) => h.entry.text)).toEqual(['Buy vitamins', 'Ask about the vitamin brand', 'Vitamin D test', 'Vitamins']);
    expect(grouped(hits).map((g) => g.group)).toEqual(['Day · Mon 16 Nov', 'Someday', 'Routines']);
    expect(hits[1].note).toBe('on my mind');
    expect(hits[3].note).toBe('every day');
    const withArchive = await searchAll(sources, queryOf('vitamin', TODAY, true));
    expect(withArchive.at(-1)).toMatchObject({ archived: true, place: 'someday', group: 'Archive · November 2026' });
  });

  it('says where a moved line went', async () => {
    const [hit] = await searchAll(sources, queryOf('cafe', TODAY));
    expect(hit.note).toBe('moved to Tue 17 Nov');
  });
});

describe('focus rules', () => {
  const t0 = new Date(2026, 10, 17, 18, 20).getTime();
  const min = 60_000;

  it('counts down, pauses without losing time, and ends', () => {
    let s = focus.start(focus.idleFocus(), 'pomodoro', 25, { date: TODAY, id: 'jp0001', text: 'Japanese homework' }, t0);
    expect(focus.shownMs(s, t0 + 10 * min)).toBe(15 * min);
    s = focus.pause(s, t0 + 10 * min);
    expect(focus.shownMs(s, t0 + 40 * min)).toBe(15 * min); // paused: nothing moves
    s = focus.resume(s, t0 + 40 * min);
    expect(focus.isOver(s, t0 + 54 * min)).toBe(false);
    expect(focus.isOver(s, t0 + 55 * min)).toBe(true);
    expect(focus.workedMinutes(s, t0 + 50 * min)).toBe(20); // 10 before the pause + 10 after
  });

  it('+5 min, breaks (long after the 4th) and the next session', () => {
    let s = focus.start(focus.idleFocus(), 'pomodoro', 25, undefined, t0);
    s = focus.addMinutes(s, 5);
    expect(s.minutes).toBe(30);
    expect(focus.shownMs(s, t0)).toBe(30 * min);
    s = focus.startBreak(focus.finish(s), t0 + 30 * min);
    expect(focus.shownMs(s, t0 + 31 * min)).toBe(4 * min);
    expect(focus.breakMinutes(4)).toBe(15);
    expect(focus.nextSession({ ...s, session: 4 }).session).toBe(1);
    expect(focus.nextSession(s)).toMatchObject({ phase: 'idle', session: 2 });
  });

  it('a stopwatch counts up and stops into its card', () => {
    let s = focus.start(focus.idleFocus(), 'stopwatch', 0, undefined, t0);
    expect(focus.shownMs(s, t0 + 12 * min + 5000)).toBe(12 * min + 5000);
    expect(focus.isOver(s, t0 + 999 * min)).toBe(false);
    expect(focus.workedMinutes(s, t0 + 12 * min)).toBe(12);
    s = focus.stop(s);
    expect(s.phase).toBe('stopped');
    expect(focus.clockText(12 * min + 5000)).toBe('12:05');
    expect(focus.clockText(65 * min)).toBe('1:05:00');
    expect(focus.logText(25, t0, t0 + 25 * min)).toBe('25 min focus 18.20–18.45');
  });
});

describe('focus.log', () => {
  it('writes the session under its task, after what is already there', async () => {
    const storage = memoryStorage({ [dayPath(TODAY)]: `${newDayText(TODAY)}- [ ] Glow Up phase 2 #fx ^t4glow\n  - an earlier note ^n00001\n- [ ] Buy vitamins #me ^v1tam1\n` });
    const registry = createRegistry({ files: storage, now: () => new Date(), today: () => TODAY, changed: () => {} });
    focusCommands.forEach((c) => registry.add(c));
    await registry.run('focus.log', { date: TODAY, under: 't4glow', text: '25 min focus 18.20–18.45', id: 'f00001' });
    await registry.run('focus.log', { date: TODAY, text: '12 min focus 20.00–20.12', id: 'f00002' });
    const lines = storage.files.get(dayPath(TODAY))!.split('\n');
    const at = lines.indexOf('- [ ] Glow Up phase 2 #fx ^t4glow');
    expect(lines[at + 2]).toBe('  - ◷ 25 min focus 18.20–18.45 ^f00001');
    expect(lines).toContain('- ◷ 12 min focus 20.00–20.12 ^f00002');
    await registry.run('focus.edit', { date: TODAY, id: 'f00001', text: '30 min focus 18.20–18.50' });
    expect(storage.files.get(dayPath(TODAY))).toContain('  - ◷ 30 min focus 18.20–18.50 ^f00001');
  });
});
