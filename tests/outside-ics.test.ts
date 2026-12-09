// The outside calendar reader (R12 D3, D7): Outlook's Windows zone names, repeats with a
// skipped and a moved day, cancelled and free events, UTC times, all-day spans.
process.env.TZ = 'Asia/Jakarta';
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { readIcs } from '../src/modules/calendar/outside/ics';
import { ianaOf } from '../src/modules/calendar/outside/zones';

const outlook = readFileSync('tests/calendars/outlook.ics', 'utf8');
const google = readFileSync('tests/calendars/google.ics', 'utf8');

describe('outside calendars: reading .ics', () => {
  it('maps Outlook zone names', () => {
    expect(ianaOf('SE Asia Standard Time')).toBe('Asia/Bangkok');
    expect(ianaOf('"Singapore Standard Time"')).toBe('Asia/Singapore');
    expect(ianaOf('Europe/Paris')).toBe('Europe/Paris');
    expect(ianaOf('Custom Time Zone')).toBeNull();
  });

  it('unfolds a weekly repeat, skips the EXDATE, moves the exception', () => {
    const week = readIcs(outlook, '2026-11-16', '2026-11-22').filter((e) => e.uid === 'weekly-standup');
    expect(week.map((e) => [e.date, e.time, e.end, e.title])).toEqual([
      ['2026-11-16', '09.00', '09.30', 'Team standup'],
      ['2026-11-20', '14.00', '14.30', 'Team standup (moved)'],
    ]);
    expect(week[0].place).toBe('Room 3');
    expect(JSON.stringify(week)).not.toContain('Never kept');
  });

  it('turns another zone into this PC time, leaves out cancelled, marks free', () => {
    const day = readIcs(outlook, '2026-11-19', '2026-11-19');
    expect(day.map((e) => [e.time, e.title, !!e.free])).toEqual([
      ['09.00', 'Call with Singapore office', false],
      ['13.00', 'Focus time', true],
    ]);
  });

  it('reads UTC times, all-day spans and an end after midnight', () => {
    const days = readIcs(google, '2026-11-21', '2026-11-30');
    expect(days.map((e) => [e.date, e.time ?? 'all day', e.end, e.title])).toEqual([
      ['2026-11-21', '19.00', '20.30', 'Dinner with Rina'],
      ['2026-11-21', '23.30', '23.59', 'Late call'],
      ['2026-11-22', '00.00', '00.30', 'Late call'],
      ['2026-11-27', 'all day', undefined, 'Bandung trip'],
      ['2026-11-28', 'all day', undefined, 'Bandung trip'],
      ['2026-11-29', 'all day', undefined, 'Bandung trip'],
    ]);
  });

  it('a timed event over several days is on each day; one that started before the range still shows', () => {
    const ics = ['BEGIN:VCALENDAR', 'BEGIN:VEVENT', 'UID:conf', 'SUMMARY:Expo', 'DTSTART:20261110T020000Z', 'DTEND:20261112T100000Z', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    expect(readIcs(ics, '2026-11-11', '2026-11-30').map((e) => [e.date, e.time, e.end])).toEqual([
      ['2026-11-11', '00.00', '23.59'],
      ['2026-11-12', '00.00', '17.00'],
    ]);
  });

  it('a repeat moved into the range from a later week still shows', () => {
    const ics = ['BEGIN:VCALENDAR',
      'BEGIN:VEVENT', 'UID:w', 'SUMMARY:Weekly', 'DTSTART:20261102T020000Z', 'DTEND:20261102T030000Z', 'RRULE:FREQ=WEEKLY;COUNT=6', 'END:VEVENT',
      'BEGIN:VEVENT', 'UID:w', 'RECURRENCE-ID:20261130T020000Z', 'SUMMARY:Weekly (moved early)', 'DTSTART:20261111T020000Z', 'DTEND:20261111T030000Z', 'END:VEVENT',
      'END:VCALENDAR'].join('\r\n');
    expect(readIcs(ics, '2026-11-09', '2026-11-15').map((e) => [e.date, e.title])).toEqual([
      ['2026-11-09', 'Weekly'],
      ['2026-11-11', 'Weekly (moved early)'],
    ]);
  });

  it('with the journal day starting at 04.00, after midnight belongs to the evening before (item 5)', () => {
    const days = readIcs(google, '2026-11-21', '2026-11-22', 240).filter((e) => e.title === 'Late call');
    expect(days.map((e) => [e.date, e.time, e.end])).toEqual([['2026-11-21', '23.30', '00.30']]);
    const ics = ['BEGIN:VCALENDAR', 'BEGIN:VEVENT', 'UID:n', 'SUMMARY:Night flight', 'DTSTART:20261121T190000Z', 'DTEND:20261121T200000Z', 'END:VEVENT',
      'BEGIN:VEVENT', 'UID:e', 'SUMMARY:Dinner', 'DTSTART:20261121T130000Z', 'DTEND:20261121T140000Z', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    expect(readIcs(ics, '2026-11-21', '2026-11-21', 240).map((e) => [e.date, e.time, e.title])).toEqual([
      ['2026-11-21', '20.00', 'Dinner'],
      ['2026-11-21', '02.00', 'Night flight'], // 02.00 on the 22nd, still the 21st's evening, after dinner
    ]);
  });

  it('a broken file is nothing, not a crash', () => {
    expect(readIcs('not a calendar', '2026-11-01', '2026-11-30')).toEqual([]);
  });
});
