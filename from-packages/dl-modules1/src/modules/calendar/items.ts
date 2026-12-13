// What the Calendar shows on a day: everything the date spine has (events,
// tasks planned for a later day, the Journal's Close the day, and whatever
// other modules provide). The Calendar only reads: it never writes.

import type { DateItem, PageContext } from '../../core/modules';
import { addDays, dateOf } from '../../core/rules/time';

export type CalendarItem = DateItem;

export async function itemsBetween(ctx: PageContext, from: string, to: string): Promise<CalendarItem[]> {
  const today = ctx.today;
  // Open tasks of today and earlier live on the Day page; the Calendar shows planned ones.
  const items: CalendarItem[] = (await ctx.between(from, to)).filter((i) => i.kind !== 'task' || i.date > today);
  // By date, then timed things in time order, then things without a time.
  return items.sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '99').localeCompare(b.time ?? '99'));
}

/** Monday of the week a date is in. */
export function mondayOf(date: string): string {
  return addDays(date, -((dateOf(date).getDay() + 6) % 7));
}
