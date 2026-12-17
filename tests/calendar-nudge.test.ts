import { describe, expect, it } from 'vitest';
import type { PageContext } from '../src/core/modules';
import { daysBetween } from '../src/modules/calendar/items';
import { DEFAULT_CLOCK } from '../src/core/rules/time';

// Report 30 Nov 23.57: a reminder's moment ("Drink my medicine" at 09.00) is a nudge on the clock, not a Calendar item.
describe('Calendar days', () => {
  it('leave reminders out and keep everything else', async () => {
    const ctx = {
      between: async () => [
        { date: '2026-12-02', time: '09.00', title: 'Drink my medicine', nudge: true },
        { date: '2026-12-02', time: '11.30', title: 'Client call' },
      ],
      roles: () => async () => ['2026-12-01'],
      clock: DEFAULT_CLOCK, // the Calendar sorts by the journal's day (1.7.1)
    } as unknown as PageContext;
    const days = await daysBetween(ctx, '2026-12-01', '2026-12-02');
    expect(days['2026-12-02'].items.map((i) => i.title)).toEqual(['Client call']);
    expect(days['2026-12-01'].closed).toBe(true);
  });
});
