import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { addToSection, findEntry, getMeta, parseDoc, serializeDoc, setMeta, updateEntry } from '../src/core/format/doc';
import { blankEntry, counts, ensureIds, log, newDayText, top3 } from '../src/core/format/day';
import { parseDraft } from '../src/core/format/draft';
import { findDate } from '../src/core/format/dates';
import { formatEntry, parseEntry } from '../src/core/format/entry';

const dir = new URL('./fixtures/', import.meta.url);
const fixture = (name: string) => readFileSync(new URL(name, dir), 'utf8');

describe('round trip: read a file and write it back = the identical file', () => {
  for (const name of readdirSync(dir)) {
    it(name, () => {
      const text = fixture(name);
      expect(serializeDoc(parseDoc(text))).toBe(text);
    });
  }
  it('a brand-new day', () => {
    const text = newDayText('2026-11-17', 'An intention');
    expect(serializeDoc(parseDoc(text))).toBe(text);
  });
});

describe('reading lines', () => {
  it('reads every kind of mark', () => {
    const doc = parseDoc(fixture('day-normal.md'));
    expect(top3(doc).map((e) => e.entry.text)).toEqual([
      'Prepare MoE interactive meeting',
      'WO closing and planning',
      'Room cleanup',
    ]);
    const byId = (id: string) => findEntry(doc, id)!.entry;
    expect(byId('e19abc')).toMatchObject({ mark: 'event', time: '19.00', remind: 15, tag: 'me' });
    expect(byId('t5c0ra')).toMatchObject({ mark: 'task', state: 'moved', moved: 3, link: '2026-11-18' });
    expect(byId('n4kq0z')).toMatchObject({ mark: 'note', loggedAt: '14.05', tag: 'fx' });
    expect(byId('p81mzq')).toMatchObject({ state: 'done', loggedAt: '16.10' });
    expect(byId('d0m3w1').mark).toBe('mood');
    expect(byId('d0m3w1').tag).toBeUndefined();
    expect(log(doc).find((e) => e.entry.mark === 'focus')!.entry.indent).toBe(2);
    expect(getMeta(doc, 'mood')).toBe('okay');
    expect(getMeta(doc, 'closed')).toBeUndefined();
    expect(counts(doc)).toEqual({ open: 5, logged: 10 });
  });

  it('copes with messy hand-written lines', () => {
    const doc = parseDoc(fixture('day-messy.md'));
    expect(top3(doc)[0].entry).toMatchObject({ mark: 'task', text: 'spaced   oddly', tag: 'fx' });
    expect(top3(doc)[1].entry.state).toBe('done');
    const texts = log(doc).map((e) => e.entry.text);
    expect(texts).toContain('colon time');
    expect(texts).toContain('hand note with a #tag in the middle of it');
    expect(texts).not.toContain('not a list item');
    expect(log(doc)[0].entry.time).toBe('9.30');
  });

  it('a line survives parse → format', () => {
    for (const line of [
      '- [ ] Buy vitamins #me ^k3f9x2',
      '- [x] Pay the venue deposit #wo @16.10 ^p81mzq',
      '- (o) 19.00 Kelas bahasa Jepang #me remind:15m ^e19abc',
      '- (o) 19.00–20.30 Long class #me ^e2',
      '- [<] Year review #me → [[2026-12]] ^m2x9ab',
      '- = Tired after the meeting, but okay @17.40 ^d0m3w1',
      '  - ◷ 25 min focus 18.20–18.45',
      '- A plain note',
    ]) {
      expect(formatEntry(parseEntry(line)!)).toBe(line);
    }
  });
});

describe('changing a file', () => {
  it('one change = exactly one line differs', () => {
    const text = fixture('day-normal.md');
    const doc = parseDoc(text);
    updateEntry(doc, 'v1tam1', (e) => {
      e.state = 'done';
      e.loggedAt = '18.00';
    });
    const before = text.split('\n');
    const after = serializeDoc(doc).split('\n');
    const changed = after.filter((line, i) => line !== before[i]);
    expect(changed).toEqual(['- [x] Buy vitamins #me @18.00 ^v1tam1']);
  });

  it('adds at the end of the Log, before the next section', () => {
    const doc = parseDoc(fixture('day-normal.md'));
    addToSection(doc, 'Log', { ...blankEntry('note'), text: 'New line', id: 'new001' });
    const lines = serializeDoc(doc).split('\n');
    const at = lines.indexOf('- New line ^new001');
    expect(lines[at - 1]).toContain('Tired after the meeting');
    expect(lines[at + 1]).toBe('');
    expect(lines[at + 2]).toBe('## Routines');
  });

  it('creates the Log section in a file that has none', () => {
    const doc = parseDoc('just some text\n');
    addToSection(doc, 'Log', { ...blankEntry('task'), text: 'First', id: 'f1' });
    expect(serializeDoc(doc)).toBe('just some text\n\n## Log\n- [ ] First ^f1\n');
  });

  it('gives hand-written lines an id and repairs a copied id', () => {
    const text = fixture('day-messy.md');
    const doc = parseDoc(text);
    expect(ensureIds(doc)).toBe(true);
    const ids = [...top3(doc), ...log(doc)].map((e) => e.entry.id);
    expect(ids.every(Boolean)).toBe(true);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.filter((id) => id === 'dup111')).toHaveLength(1);
    // Lines outside Top 3 and Log are never touched.
    const out = serializeDoc(doc);
    expect(out).toContain('- a list in my own section\r\nfree text 🙂');
    expect(out).toContain('| 1 | 2 |');
    expect(ensureIds(parseDoc(out))).toBe(false);
  });

  it('sets a frontmatter value and keeps unknown keys', () => {
    const doc = parseDoc(fixture('day-messy.md'));
    setMeta(doc, 'mood', 'good');
    const out = serializeDoc(doc);
    expect(out).toContain('weather: rain\r\nmood: good\r\n---');
  });
});

describe('the open line', () => {
  const draft = (mark: Parameters<typeof parseDraft>[0], text: string) => parseDraft(mark, text, '2026-11-17').entry;
  it('reads the tag and defaults to me', () => {
    expect(draft('task', 'Call Rina  about playlist #wo')).toMatchObject({ text: 'Call Rina about playlist', tag: 'wo' });
    expect(draft('task', 'Buy vitamins').tag).toBe('me');
    expect(draft('mood', 'tired').tag).toBeUndefined();
  });
  it('reads times: an event anywhere, a task only at the front (and it stays a task, 28 Nov)', () => {
    expect(draft('event', '9.30 Dentist')).toMatchObject({ mark: 'event', time: '09.30', text: 'Dentist' });
    expect(draft('event', 'Dentist').time).toBeUndefined();
    expect(draft('task', 'Buy 2.50 kg rice')).toMatchObject({ mark: 'task', text: 'Buy 2.50 kg rice' });
    expect(draft('task', '15.00 Call the florist')).toMatchObject({ mark: 'task', time: '15.00', text: 'Call the florist' });
  });
  it('a timed task round-trips through the file: "- [ ] * 07.00–09.00 Japanese class"', () => {
    const e = parseEntry('- [ ] * 07.00–09.00 Japanese class #me ^j4p');
    expect(e).toMatchObject({ mark: 'task', top: true, time: '07.00', endTime: '09.00', text: 'Japanese class', tag: 'me', id: 'j4p' });
    expect(formatEntry(e!)).toBe('- [ ] * 07.00–09.00 Japanese class #me ^j4p');
  });
  it('cuts a day word out and says where the line lands', () => {
    expect(parseDraft('task', 'Send invoice fri #fx', '2026-11-17')).toMatchObject({ date: '2026-11-20', entry: { text: 'Send invoice', tag: 'fx' } });
    expect(parseDraft('task', 'Send invoice fri', '2026-11-17', { ignoreDate: true })).toMatchObject({ entry: { text: 'Send invoice fri' } });
    expect(parseDraft('task', 'Send invoice fri', '2026-11-17', { ignoreDate: true }).date).toBeUndefined();
  });
});

describe('day words', () => {
  const T = '2026-11-17'; // a Tuesday
  const at = (text: string) => findDate(text, T)?.date;
  it('reads today, tomorrow and weekdays', () => {
    expect(at('today')).toBe(T);
    expect(at('tmr')).toBe('2026-11-18');
    expect(at('besok')).toBe('2026-11-18');
    expect(at('fri')).toBe('2026-11-20');
    expect(at('tue')).toBe(T);
    expect(at('next week')).toBe('2026-11-23'); // the Monday after
  });
  it('reads day and month both ways; a past date means next year', () => {
    expect(at('21 nov')).toBe('2026-11-21');
    expect(at('nov 21')).toBe('2026-11-21');
    expect(at('3 jan')).toBe('2027-01-03');
    expect(at('10 nov')).toBe('2027-11-10');
  });
  it('leaves ordinary words alone', () => {
    expect(at('Monday-ish planning')).toBeUndefined();
    expect(at('frisbee')).toBeUndefined();
  });
});
