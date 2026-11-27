import { describe, expect, it } from 'vitest';
import { DEFAULT_CLOCK, journalDate } from '../src/core/rules/time';
import { dayPhase } from '../src/modules/journal/rules/day';

// 28 Nov: "if I close the day already, it goes to the next day right away, unless I'm late or didn't close".
describe('the day turns at midnight once it is closed', () => {
  const at = (h: number, m = 0) => new Date(2026, 10, 28, h, m);
  it('before 04.00 it is still yesterday while yesterday is open', () => {
    expect(journalDate(at(0, 40), DEFAULT_CLOCK, () => false)).toBe('2026-11-27');
    expect(journalDate(at(0, 40))).toBe('2026-11-27');
  });
  it('a closed yesterday hands over right away', () => {
    expect(journalDate(at(0, 40), DEFAULT_CLOCK, (d) => d === '2026-11-27')).toBe('2026-11-28');
  });
  it('from 04.00 it is the date, closed or not', () => {
    expect(journalDate(at(4, 0), DEFAULT_CLOCK, () => false)).toBe('2026-11-28');
  });
  it('the early new day is just open, not "close" or "late"', () => {
    expect(dayPhase(undefined, at(0, 40), DEFAULT_CLOCK, '2026-11-28')).toBe('open');
    expect(dayPhase(undefined, at(1, 30), DEFAULT_CLOCK, '2026-11-27')).toBe('late');
  });
});
