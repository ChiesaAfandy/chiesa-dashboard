// Phase 3: Month, Future, Someday, Routines, Month start and the date spine.
import { describe, expect, it } from 'vitest';
import { dayCommands } from '../src/modules/journal/commands/day';
import { entryCommands } from '../src/core/commands/entry';
import { monthCommands, previousMonth } from '../src/modules/journal/commands/month';
import { moveCommands } from '../src/core/commands/move';
import { createRegistry } from '../src/core/commands/registry';
import { routineCommands } from '../src/modules/journal/commands/routine';
import { top3Commands } from '../src/modules/journal/commands/top3';
import { somedayCommands } from '../src/modules/journal/commands/someday';
import { staleIdeas, tickState } from '../src/modules/journal/lists';
import { missedDays, slotId, splitRhythm } from '../src/modules/journal/rules/routines';
import { parseDoc } from '../src/core/format/doc';
import { dayFileSource, loggedDays } from '../src/core/dates';
import { findMonth } from '../src/core/format/dates';
import { dayPath } from '../src/core/format/day';
import { newPlaceText } from '../src/core/places';
import { isDue, isOnTrack, parseRhythm, formatRhythm, strip, weekCount } from '../src/modules/journal/rules/routines';
import { memoryStorage } from '../src/platform/storage.memory';

const TODAY = '2026-11-17'; // a Tuesday
const MONTH = 'Journal/Months/2026-11.md';
const FUTURE = 'Journal/Future.md';
const SOMEDAY = 'Journal/Someday.md';
const ROUTINES = 'Journal/Routines.md';

function setup(files: Record<string, string> = {}, today = TODAY) {
  const storage = memoryStorage(files);
  const registry = createRegistry({ files: storage, now: () => new Date(`${today}T18:45:00`), today: () => today, changed: () => {} });
  [...entryCommands, ...moveCommands, ...top3Commands, ...dayCommands, ...routineCommands, ...monthCommands, ...somedayCommands].forEach((c) => registry.add(c));
  const read = (path: string) => storage.files.get(path) ?? '';
  return { storage, registry, read };
}

describe('month words', () => {
  it('a month on its own is its next time, this month included', () => {
    expect(findMonth('gifts dec', TODAY)?.month).toBe('2026-12');
    expect(findMonth('tax report march', TODAY)?.month).toBe('2027-03');
    expect(findMonth('nov', TODAY)?.month).toBe('2026-11');
    expect(findMonth('next month', TODAY)?.month).toBe('2026-12');
    expect(findMonth('decorations', TODAY)).toBeNull();
  });
  it('the month before', () => {
    expect(previousMonth('2027-01')).toBe('2026-12');
  });
});

describe('adding on each page', () => {
  it('Month: no day → Also this month; a picked or typed day → that day file', async () => {
    const { registry, read } = setup();
    await registry.run('entry.add', { date: 'month:2026-11', mark: 'task', text: 'Renew the domain #fx' });
    expect(read(MONTH)).toMatch(/## Also this month\n- \[ \] Renew the domain #fx \^\w{6}/);
    await registry.run('entry.add', { date: 'month:2026-11', mark: 'event', text: "15.00 Rina's fitting", day: '2026-11-21' });
    expect(read(dayPath('2026-11-21'))).toContain("- (o) 15.00 Rina's fitting #me");
    const result = await registry.run('entry.add', { date: 'month:2026-11', mark: 'task', text: 'Order flowers fri' });
    expect(read(dayPath('2026-11-20'))).toContain('- [ ] Order flowers #me');
    expect(result.toast).toContain('Added to Fri 20 Nov');
  });
  it('Future: the chosen month, a typed month, or a day', async () => {
    const { registry, read } = setup();
    await registry.run('entry.add', { date: 'future', mark: 'task', text: 'Christmas gifts' });
    await registry.run('entry.add', { date: 'future', mark: 'task', text: 'Tax report march #fnb' });
    await registry.run('entry.add', { date: 'future', mark: 'task', text: 'Year review', month: '2027-01' });
    await registry.run('entry.add', { date: 'future', mark: 'event', text: '10.00 Client call 4 dec' });
    const future = read(FUTURE);
    expect(future).toMatch(/## 2026-12\n- \[ \] Christmas gifts #me/);
    expect(future).toMatch(/## 2027-03\n- \[ \] Tax report #fnb/);
    expect(future).toMatch(/## 2027-01\n- \[ \] Year review #me/);
    expect(read(dayPath('2026-12-04'))).toContain('- (o) 10.00 Client call #me');
  });
  it('Future: this month typed goes to the month plan', async () => {
    const { registry, read } = setup();
    await registry.run('entry.add', { date: 'future', mark: 'task', text: 'Clean the desk nov' });
    expect(read(MONTH)).toContain('- [ ] Clean the desk #me');
  });
  it('Someday ignores day words', async () => {
    const { registry, read } = setup();
    await registry.run('entry.add', { date: 'someday', mark: 'task', text: 'Visit Kyoto in spring sat' });
    expect(read(SOMEDAY)).toMatch(/## Ideas\n- \[ \] Visit Kyoto in spring sat #me/);
  });
  it('undo of a new file leaves an empty page of its kind', async () => {
    const { registry, read } = setup();
    const result = await registry.run('entry.add', { date: 'someday', mark: 'task', text: 'Pottery class' });
    await result.undo!();
    expect(read(SOMEDAY)).toBe(newPlaceText('someday'));
  });
});

describe('moving between pages', () => {
  const files = () => ({
    [FUTURE]: '# Future\n\n## 2026-12\n- [ ] Christmas gifts #me ^g1ft55\n',
    [SOMEDAY]: '# Someday\n\n## Ideas\n- [ ] Learn pixel art #me ^p1xel5\n',
  });
  it('Future month → another month only changes section', async () => {
    const { registry, read } = setup(files());
    await registry.run('entry.move', { date: 'future', id: 'g1ft55', to: '2027-01' });
    expect(read(FUTURE)).toMatch(/## 2026-12\n\n## 2027-01\n- \[ \] Christmas gifts #me \^g1ft55/);
    expect(read(FUTURE)).not.toContain('[<]');
  });
  it('Someday → plan it: stays as planned, the copy lands in the month', async () => {
    const { registry, read } = setup(files());
    await registry.run('entry.move', { date: 'someday', id: 'p1xel5', to: '2026-11' });
    expect(read(SOMEDAY)).toContain('- [<] Learn pixel art #me → [[2026-11]] ^p1xel5');
    expect(read(MONTH)).toContain('- [ ] Learn pixel art #me moved:1 ^p1xel5');
  });
  it('a day task → next month goes to the Future log', async () => {
    const { registry, read } = setup({ [dayPath(TODAY)]: '## Top 3\n\n## Log\n- [ ] Book a trip #me ^b00k1t\n' });
    await registry.run('entry.move', { date: TODAY, id: 'b00k1t', to: '2026-12' });
    expect(read(FUTURE)).toMatch(/## 2026-12\n- \[ \] Book a trip #me moved:1 \^b00k1t/);
  });
  it('archive from the Future log says which month it came from', async () => {
    const { registry, read } = setup(files());
    await registry.run('entry.archive', { date: 'future', id: 'g1ft55' });
    expect(read('Journal/Archive/2026-11.md')).toContain('from:[[Future#2026-12]]');
  });
});

describe('Top 3 of the month', () => {
  it('works like the day: marked where they are', async () => {
    const lines = ['a1', 'b2', 'c3', 'd4'].map((id) => `- [ ] Task ${id} #me ^${id}xxxx`).join('\n');
    const { registry, read } = setup({ [MONTH]: `${newPlaceText('month:2026-11')}`.replace('## Also this month\n', `## Also this month\n${lines}\n`) });
    for (const id of ['a1', 'b2', 'c3']) await registry.run('top3.add', { date: 'month:2026-11', id: `${id}xxxx` });
    await registry.run('top3.remove', { date: 'month:2026-11', id: 'a1xxxx' });
    expect(read(MONTH)).toMatch(/## Also this month\n- \[ \] Task a1 #me \^a1xxxx\n- \[ \] \*1 Task b2 #me \^b2xxxx\n- \[ \] \*2 Task c3/);
  });
});

describe('ranked priorities (R6 finding 1, 1.2.0)', () => {
  it('a rank you set: put at 1, the others shift; None takes it out and closes the gap', async () => {
    const { registry, read } = setup({ [dayPath(TODAY)]: `---\ndate: ${TODAY}\n---\n## Log\n- [ ] *1 A #me ^aaaaaa\n- [ ] *2 B #me ^bbbbbb\n- [ ] C #me ^cccccc\n` });
    await registry.run('top3.rank', { date: TODAY, id: 'cccccc', rank: 1 });
    expect(read(dayPath(TODAY))).toContain('- [ ] *2 A #me ^aaaaaa\n- [ ] *3 B #me ^bbbbbb\n- [ ] *1 C #me ^cccccc');
    await registry.run('top3.rank', { date: TODAY, id: 'aaaaaa', rank: 0 });
    expect(read(dayPath(TODAY))).toContain('- [ ] A #me ^aaaaaa\n- [ ] *2 B #me ^bbbbbb\n- [ ] *1 C #me ^cccccc');
  });
});

describe('Line rows (report 26 Nov)', () => {
  const day = (body: string) => `---\ndate: ${TODAY}\n---\n## Top 3\n- [ ] Old top #me ^t0p001\n\n## Log\n${body}`;
  const LOG = ['- [ ] One #me ^one001', '- [ ] Two #me ^two002', '- Note on two #me ^n0te02', '- [ ] Three #me ^thr003'].join('\n') + '\n';

  it('Top 3 is a mark: the line keeps its place; an old Top 3 heading is lifted into the log', async () => {
    const { registry, read } = setup({ [dayPath(TODAY)]: day(LOG) });
    await registry.run('top3.add', { date: TODAY, id: 'two002' });
    expect(read(dayPath(TODAY))).toMatch(/## Log\n- \[ \] \*1 Old top #me \^t0p001\n- \[ \] One #me \^one001\n- \[ \] \*2 Two/);
    await registry.run('top3.remove', { date: TODAY, id: 'two002' });
    expect(read(dayPath(TODAY))).toContain('- [ ] Two #me ^two002');
  });

  it('moves a line up and down with what is under it, and nests notes', async () => {
    const { registry, read } = setup({ [dayPath(TODAY)]: day(LOG) });
    await registry.run('entry.nest', { date: TODAY, id: 'n0te02', by: 1 });
    expect(read(dayPath(TODAY))).toContain('- [ ] Two #me ^two002\n  - Note on two #me ^n0te02');
    await registry.run('entry.shift', { date: TODAY, id: 'two002', by: -1 });
    expect(read(dayPath(TODAY))).toMatch(/- \[ \] Two #me \^two002\n  - Note on two #me \^n0te02\n- \[ \] One/);
    await registry.run('entry.place', { date: TODAY, id: 'thr003', target: 'two002', after: false });
    expect(read(dayPath(TODAY))).toMatch(/## Log\n- \[ \] Three #me \^thr003\n- \[ \] Two/);
    // A task dropped onto a note lands beside the note's line, not under it.
    await registry.run('entry.place', { date: TODAY, id: 'one001', target: 'n0te02', after: true });
    expect(read(dayPath(TODAY))).toMatch(/  - Note on two #me \^n0te02\n- \[ \] One #me \^one001/);
  });
});

describe('routines', () => {
  it('rhythms read and write', () => {
    for (const text of ['daily', '4w', 'mon,wed,fri', 'whenever']) expect(formatRhythm(parseRhythm(text))).toBe(text);
    expect(parseRhythm('nonsense').kind).toBe('daily');
  });

  const ticks = (...dates: string[]) => (date: string) => dates.includes(date);
  it('4× a week is offered until four in the last 7 days', () => {
    const four = parseRhythm('4w');
    expect(isDue(four, TODAY, ticks('2026-11-12', '2026-11-13', '2026-11-14'))).toBe(true);
    expect(isDue(four, TODAY, ticks('2026-11-12', '2026-11-13', '2026-11-14', '2026-11-16'))).toBe(false);
    expect(weekCount(four, TODAY, ticks('2026-11-09', '2026-11-10'))).toEqual({ done: 0, target: 4 }); // older than the week
  });
  it('set days are due on those days only', () => {
    expect(isDue(parseRhythm('mon,wed,fri'), TODAY, ticks())).toBe(false);
    expect(isDue(parseRhythm('mon,wed,fri'), '2026-11-18', ticks())).toBe(true);
  });
  it('on track: one missed day of "every day" is fine, two is behind', () => {
    const daily = parseRhythm('daily');
    const week = ['2026-11-11', '2026-11-12', '2026-11-13', '2026-11-14', '2026-11-15', '2026-11-16'];
    expect(isOnTrack(daily, TODAY, ticks(...week))).toBe(true);
    expect(isOnTrack(daily, TODAY, ticks(...week.slice(1)))).toBe(true);
    expect(isOnTrack(daily, TODAY, ticks(...week.slice(2)))).toBe(false);
  });
  it('the strip is 14 days, today last', () => {
    const days = strip(parseRhythm('daily'), TODAY, ticks(TODAY));
    expect(days).toHaveLength(14);
    expect(days.at(-1)).toEqual({ date: TODAY, done: true, due: true });
  });

  it('add, tick, untick, pause, change rhythm', async () => {
    const { registry, read } = setup();
    await registry.run('routine.add', { text: 'Japanese practice #me', rhythm: '4w' });
    const id = /\^(r-japanese-\w{4})/.exec(read(ROUTINES))![1];
    expect(read(ROUTINES)).toMatch(/## Routines\n- Japanese practice rhythm:4w #me \^r-japanese-\w{4}/);
    await registry.run('routine.tick', { date: TODAY, id, text: 'Japanese practice' });
    expect(read(dayPath(TODAY))).toMatch(new RegExp(`## Routines\\n- \\[x\\] Japanese practice @18.45 \\^${id}`));
    await registry.run('routine.tick', { date: TODAY, id, text: 'Japanese practice' });
    expect(read(dayPath(TODAY))).not.toContain(id);
    await registry.run('routine.setRhythm', { id, rhythm: 'daily' });
    await registry.run('routine.pause', { id });
    expect(read(ROUTINES)).toMatch(new RegExp(`## Paused\\n- Japanese practice rhythm:daily #me \\^${id}`));
    await registry.run('routine.pause', { id });
    expect(read(ROUTINES)).toMatch(new RegExp(`## Routines\\n- Japanese practice rhythm:daily #me \\^${id}`));
  });
});

describe('Month start', () => {
  it('carries last month, places Future items, pauses routines, starts the month; one undo', async () => {
    const files = {
      'Journal/Months/2026-10.md': '---\nmonth: 2026-10\nstarted: 2026-10-01T08.00\n---\n## Top 3\n- [ ] Ship phase 2 #fx ^sh1p02\n\n## Also this month\n- [ ] Old idea #me ^0ld1de\n',
      [FUTURE]: '# Future\n\n## 2026-11\n- [ ] Dentist #me ^d3nt1s\n- [ ] Year plan #me ^y3arpl\n- [ ] Gifts #me ^g1ft55\n',
      [ROUTINES]: '# Routines\n\n## Routines\n- Walk rhythm:daily #me ^r-walk\n\n## Paused\n',
    };
    const { registry, read } = setup(files, '2026-11-01');
    const result = await registry.run('month.start', {
      month: '2026-11',
      carry: { sh1p02: 'carry', '0ld1de': 'someday' },
      future: { d3nt1s: '2026-11-12', y3arpl: 'month', g1ft55: 'next' },
      pause: ['r-walk'],
      intention: 'Finish what I start.',
    });
    expect(read('Journal/Months/2026-10.md')).toContain('- [<] Ship phase 2 #fx → [[2026-11]] ^sh1p02');
    expect(read(MONTH)).toMatch(/started: 2026-11-01T18\.45/);
    expect(read(MONTH)).toContain('focus: Finish what I start.');
    expect(read(MONTH)).toContain('- [ ] Ship phase 2 #fx moved:1 ^sh1p02');
    expect(read(MONTH)).toContain('- [ ] Year plan #me moved:1 ^y3arpl');
    expect(read(SOMEDAY)).toContain('Old idea');
    expect(read(dayPath('2026-11-12'))).toContain('- [ ] Dentist #me moved:1 ^d3nt1s');
    expect(read(FUTURE)).toMatch(/## 2026-12\n- \[ \] Gifts #me \^g1ft55/);
    expect(read(ROUTINES)).toMatch(/## Paused\n- Walk/);
    await result.undo!();
    for (const [path, text] of Object.entries(files)) expect(read(path)).toBe(text);
  });
});

describe('Start the month (1.2.6)', () => {
  it('early, from the last days of the month before: targets, carries, Future → target, focus, new targets; one undo', async () => {
    const files = {
      'Journal/Months/2026-11.md': '---\nmonth: 2026-11\nfocus: Be actionable\nstarted: 2026-11-01T08.00\n---\n## Targets\n- [ ] Fix my sleep #me ^t4rg01\n- [ ] Ship 1.3 #me ^t4rg02\n\n## Top 3\n\n## Also this month\n- [ ] Clean room #me ^cl3an1\n- [ ] Renew domain #fx ^d0ma1n\n',
      [FUTURE]: '# Future\n\n## 2026-12\n- [ ] Settle the debt #me ^d3bt01\n- [ ] Gifts #me ^g1ft55\n',
    };
    const { registry, read } = setup(files, '2026-11-29');
    const result = await registry.run('month.start', {
      month: '2026-12',
      targets: { t4rg01: 'carry', t4rg02: 'reached' },
      carry: { cl3an1: 'carry', d0ma1n: '2027-01' },
      future: { d3bt01: 'target', g1ft55: 'month' },
      pause: [],
      focus: 'Be actionable',
      newTargets: ['Year review'],
    });
    const dec = read('Journal/Months/2026-12.md');
    expect(dec).toMatch(/focus: Be actionable/);
    expect(dec).toMatch(/## Targets\n- \[ \] Fix my sleep #me moved:1 \^t4rg01\n- \[ \] Settle the debt #me \^d3bt01\n- \[ \] Year review #me \^\w+/);
    expect(dec).toContain('- [ ] Clean room #me moved:1 ^cl3an1');
    expect(dec).toContain('- [ ] Gifts #me moved:1 ^g1ft55');
    expect(read('Journal/Months/2026-11.md')).toContain('- [x] Ship 1.3 #me ^t4rg02');
    expect(read(FUTURE)).toMatch(/## 2027-01\n- \[ \] Renew domain #fx moved:1 \^d0ma1n/);
    await result.undo!();
    for (const [path, text] of Object.entries(files)) expect(read(path)).toBe(text);
  });
  it('a target for a month ahead lives in that month\'s file', async () => {
    const { registry, read } = setup({}, '2026-11-29');
    await registry.run('month.target', { month: '2027-01', text: 'Finish the N5 vocabulary' });
    await registry.run('month.focus', { month: '2027-01', text: 'Be curious' });
    expect(read('Journal/Months/2027-01.md')).toMatch(/focus: Be curious[\s\S]*## Targets\n- \[ \] Finish the N5 vocabulary #me \^\w+/);
  });
});

describe('Someday (1.2.7)', () => {
  it('an idea remembers the day it was written or came from; let go keeps it with the day; bring back', async () => {
    const { registry, read } = setup({ [dayPath('2026-11-21')]: '## Log\n- [ ] Portfolio refresh #fx ^p0rtf1\n' }, '2026-11-29');
    await registry.run('entry.add', { date: 'someday', mark: 'task', text: 'Try a local model' });
    await registry.run('entry.move', { date: '2026-11-21', id: 'p0rtf1', to: 'someday' });
    const text = read(SOMEDAY);
    expect(text).toMatch(/- \[ \] Try a local model #me from:\[\[2026-11-29\]\] \^\w+/);
    expect(text).toContain(`- [ ] Portfolio refresh #fx moved:1 from:[[2026-11-21]] ^p0rtf1`);
    await registry.run('someday.letGo', { id: 'p0rtf1' });
    expect(read(SOMEDAY)).toMatch(/- \[-\] Portfolio refresh #fx moved:1 from:\[\[\S+\]\] archived:2026-11-29T\S+ \^p0rtf1/);
    await registry.run('someday.bringBack', { id: 'p0rtf1' });
    expect(read(SOMEDAY)).toContain('- [ ] Portfolio refresh #fx moved:1 from:[[2026-11-29]] ^p0rtf1');
  });
  it('"Still wanted?" in Start the month: ideas waiting 3+ months, oldest first; keep · plan · let go', async () => {
    const files = { [SOMEDAY]: '# Someday\n\n## Ideas\n- [ ] Old one #me from:[[2026-07-02]] ^0ld001\n- [ ] Older #me from:[[2026-05-01]] ^0ld002\n- [ ] Plan me #me from:[[2026-08-01]] ^0ld003\n- [ ] New #me from:[[2026-11-01]] ^n3w001\n- [ ] No day #me ^n0day1\n' };
    expect(staleIdeas(parseDoc(files[SOMEDAY]), '2026-11-29').map((e) => e.text)).toEqual(['Older', 'Old one', 'Plan me']);
    const { registry, read } = setup(files, '2026-11-29');
    await registry.run('month.start', { month: '2026-12', carry: {}, future: {}, pause: [], someday: { '0ld001': 'keep', '0ld002': 'letgo', '0ld003': 'plan' } });
    const text = read(SOMEDAY);
    expect(text).toContain('- [ ] Old one #me from:[[2026-11-29]] ^0ld001');
    expect(text).toMatch(/- \[-\] Older #me from:\[\[2026-05-01\]\] archived:\S+ \^0ld002/);
    expect(read('Journal/Months/2026-12.md')).toContain('- [ ] Plan me #me moved:1 ^0ld003');
  });
});

describe('Reminders and habits (1.2.8)', () => {
  it('a reminder carries its times after @; one tick per time; pausing and resuming keeps it a reminder', async () => {
    expect(splitRhythm('daily@13.00,8.00')).toMatchObject({ base: 'daily', times: ['08.00', '13.00'], reminder: true });
    expect(splitRhythm('3w')).toMatchObject({ base: '3w', times: [], reminder: false });
    const { registry, read } = setup({}, '2026-11-29');
    await registry.run('routine.add', { text: 'Vitamins', rhythm: 'daily', kind: 'reminder', times: ['20.00', '08.00', '13.00'] });
    const id = /Vitamins rhythm:daily@08\.00,13\.00,20\.00 #me \^(r-[\w-]+)/.exec(read(ROUTINES))![1];
    expect(read(ROUTINES)).toMatch(/## Reminders\n- Vitamins/);
    await registry.run('routine.tick', { date: '2026-11-29', id: slotId(id, '13.00'), text: 'Vitamins 13.00' });
    expect(read(dayPath('2026-11-29'))).toMatch(new RegExp(`- \\[x\\] Vitamins 13\\.00 (@\\S+ )?\\^${id}-1300`));
    await registry.run('routine.pause', { id });
    await registry.run('routine.pause', { id });
    expect(read(ROUTINES)).toMatch(/## Reminders\n- Vitamins/);
  });
  it('a habit missed on a planned day: another day (planned there, ticked in place) or skip', async () => {
    const { registry, read } = setup({ [ROUTINES]: '# Routines\n\n## Reminders\n\n## Routines\n- Workout rhythm:mon,wed,fri ^r-work-ab12\n\n## Paused\n' }, '2026-11-29');
    const state = (d: string) => tickState(parseDoc(read(dayPath(d)) ?? ''), 'r-work-ab12');
    expect(missedDays(parseRhythm('mon,wed,fri'), '2026-11-29', () => undefined)).toEqual(['2026-11-27', '2026-11-25', '2026-11-23']);
    await registry.run('routine.replace', { id: 'r-work-ab12', text: 'Workout', missed: '2026-11-27', to: '2026-11-30' });
    expect(state('2026-11-27')).toBe('moved');
    expect(read(dayPath('2026-11-30'))).toContain('- [ ] Workout from:[[2026-11-27]] ^r-work-ab12');
    await registry.run('routine.tick', { date: '2026-11-30', id: 'r-work-ab12', text: 'Workout' });
    expect(state('2026-11-30')).toBe('done');
    await registry.run('routine.tick', { date: '2026-11-30', id: 'r-work-ab12', text: 'Workout' });
    expect(state('2026-11-30')).toBe('planned');
    await registry.run('routine.replace', { id: 'r-work-ab12', text: 'Workout', missed: '2026-11-25', to: 'skip' });
    expect(state('2026-11-25')).toBe('skipped');
    expect(missedDays(parseRhythm('mon,wed,fri'), '2026-11-29', (d) => state(d))).toEqual(['2026-11-23']);
  });
});

describe('the date spine (day files)', () => {
  it('events and open tasks between two dates, and lines per day', async () => {
    const { storage } = setup({
      [dayPath('2026-11-21')]: '## Top 3\n\n## Log\n- (o) 15.00 Fitting #wo ^f1t7ng\n- [x] Done thing ^d0n3xx\n- [ ] Flowers #wo ^fl0w3r\n',
      [dayPath('2026-12-04')]: '## Log\n- (o) 10.00 Call #fx ^c4ll01\n',
    });
    const items = await dayFileSource(storage)('2026-11-18', '2026-11-30');
    expect(items.map((i) => [i.date, i.kind, i.time, i.title])).toEqual([
      ['2026-11-21', 'event', '15.00', 'Fitting'],
      ['2026-11-21', 'task', undefined, 'Flowers'],
    ]);
    expect(await loggedDays(storage, '2026-11-01', '2026-12-31')).toEqual({ '2026-11-21': 3, '2026-12-04': 1 });
  });
});

describe('Month start changes a rhythm', () => {
  it('keeps the routine and writes the new rhythm', async () => {
    const { registry, read } = setup({ [ROUTINES]: '# Routines\n\n## Routines\n- Walk rhythm:daily #me ^r-walk\n\n## Paused\n' }, '2026-11-01');
    await registry.run('month.start', { month: '2026-11', carry: {}, future: {}, pause: [], rhythms: { 'r-walk': 'mon,wed,fri' } });
    expect(read(ROUTINES)).toContain('- Walk rhythm:mon,wed,fri #me ^r-walk');
  });
});

describe('taking a move back (report 26 Nov)', () => {
  const OCT3 = '2026-10-03';
  const day = `---\ndate: ${OCT3}\n---\n## Log\n- [ ] Bikin Homeserver #me ^b1k1n0\n`;
  it('brings it back: the copy goes, the line opens again', async () => {
    const { registry, read } = setup({ [dayPath(OCT3)]: day });
    await registry.run('entry.move', { date: OCT3, id: 'b1k1n0', to: '2026-10-04' });
    expect(read(dayPath('2026-10-04'))).toContain('Bikin Homeserver');
    await registry.run('entry.unmove', { date: OCT3, id: 'b1k1n0' });
    expect(read(dayPath(OCT3))).toContain('- [ ] Bikin Homeserver #me ^b1k1n0');
    expect(read(dayPath('2026-10-04'))).not.toContain('Bikin Homeserver');
  });
  it('changes the date in one step', async () => {
    const { registry, read } = setup({ [dayPath(OCT3)]: day });
    await registry.run('entry.move', { date: OCT3, id: 'b1k1n0', to: '2027-10-04' });
    await registry.run('entry.redate', { date: OCT3, id: 'b1k1n0', to: '2026-10-04' });
    expect(read(dayPath('2027-10-04'))).not.toContain('Bikin Homeserver');
    expect(read(dayPath('2026-10-04'))).toContain('Bikin Homeserver');
    expect(read(dayPath(OCT3))).toContain('- [>] Bikin Homeserver #me → [[2026-10-04]]');
  });
});
