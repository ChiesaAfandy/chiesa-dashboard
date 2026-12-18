// The dates front door (foundation B2.7, spec docs/specs/2026-12-19-dates-and-logs.md rule 1).
import { describe, expect, it } from 'vitest';
import { DEFAULT_CLOCK, journalDate, mondayOf, shortDate, weekdayIndex, writeDate } from '../src/core/dates';
import { parseDraft } from '../src/core/format/draft';

describe('core/dates', () => {
  it('today turns at the day clock, not at midnight', () => {
    expect(journalDate(new Date(2026, 11, 19, 3, 59), DEFAULT_CLOCK)).toBe('2026-12-18');
    expect(journalDate(new Date(2026, 11, 19, 4, 0), DEFAULT_CLOCK)).toBe('2026-12-19');
  });

  it('the week starts on Monday', () => {
    expect(weekdayIndex(new Date(2026, 11, 14, 12))).toBe(0); // Mon 14 Dec
    expect(weekdayIndex(new Date(2026, 11, 20, 12))).toBe(6); // Sun 20 Dec
    expect(mondayOf('2026-12-19')).toBe('2026-12-14');
    expect(mondayOf('2026-12-14')).toBe('2026-12-14');
    expect(mondayOf('2027-01-03')).toBe('2026-12-28');
  });

  it('writes dates as the screens did before G7', () => {
    const d = new Date(2026, 10, 21, 12); // Sat 21 Nov 2026
    expect(writeDate(d, 'weekday')).toBe('Sat');
    expect(writeDate(d, 'weekdayLong')).toBe('Saturday');
    expect(writeDate(d, 'weekdayDay')).toBe('Saturday 21');
    expect(writeDate(d, 'weekdayDayMonth')).toBe('Sat 21 Nov');
    expect(writeDate(d, 'weekdayDayMonthLong')).toBe('Saturday 21 November');
    expect(writeDate(d, 'dayMonth')).toBe('21 Nov');
    expect(writeDate('2026-11', 'month')).toBe('November');
    expect(writeDate('2026-11-21', 'monthShort')).toBe('Nov');
    expect(writeDate('2026-11', 'monthYear')).toBe('November 2026');
    expect(shortDate('2026-11-21')).toBe('Sat 21 Nov');
  });

  it('the Capture box reads "tomorrow" from the journal day (bug: it used the world date before 07:00 in Jakarta)', () => {
    const today = journalDate(new Date(2026, 11, 19, 5, 0));
    expect(today).toBe('2026-12-19');
    expect(parseDraft('task', 'call the venue tomorrow', today).date).toBe('2026-12-20');
  });
});
