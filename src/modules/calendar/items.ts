// What the Calendar shows on a day: everything the date spine has (events,
// tasks planned for a day, the Journal's Close the day, and whatever other
// modules provide), and which days were closed. The Calendar only reads.

import type { ActionKind } from '../../core/activity';
import type { DateItem, PageContext } from '../../core/modules';
import { addDays, dateOf, isoDate } from '../../core/rules/time';

export type CalendarItem = DateItem;

export interface DayInfo {
  date: string;
  items: CalendarItem[];
  closed: boolean;
}

/** Timed things in time order first, then things without a time. */
const byTime = (a: CalendarItem, b: CalendarItem) => a.date.localeCompare(b.date) || (a.time ?? '99').localeCompare(b.time ?? '99');

export async function itemsBetween(ctx: PageContext, from: string, to: string): Promise<CalendarItem[]> {
  return (await ctx.between(from, to)).sort(byTime);
}

/** Every day from `from` to `to`, with its items and whether it was closed (asked from the Journal, if it is on). */
export async function daysBetween(ctx: PageContext, from: string, to: string): Promise<Record<string, DayInfo>> {
  const [items, closed] = await Promise.all([itemsBetween(ctx, from, to), ctx.ask('closedDays')?.(from, to) ?? Promise.resolve([])]);
  const days: Record<string, DayInfo> = {};
  for (let d = from; d <= to; d = addDays(d, 1)) days[d] = { date: d, items: [], closed: closed.includes(d) };
  for (const item of items) if (!item.nudge) days[item.date]?.items.push(item); // reminders' nudges stay on the clock
  return days;
}

/** Monday of the week a date is in. */
export function mondayOf(date: string): string {
  return addDays(date, -((dateOf(date).getDay() + 6) % 7));
}

/** The 6 × 7 dates a month table shows (Monday first). */
export function monthCells(month: string): string[] {
  const start = mondayOf(`${month}-01`);
  return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}

export const lastOfMonth = (month: string) => isoDate(new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0, 12));

/** "19.00 Kelas Jepang": the short form for table cells. */
export const shortLine = (item: CalendarItem) => (item.time ? `${item.time} ${item.title}` : item.title);

/** The Activity filter chips, and the kinds of action each covers. */
export const LOG_GROUPS: Record<string, ActionKind[]> = {
  Done: ['done', 'routine', 'cancelled'],
  Added: ['added'],
  Moved: ['moved', 'archived'],
  Focus: ['focus'],
  Rituals: ['closed', 'ritual'],
  Mood: ['mood', 'mind', 'top'],
};

/** "16 – 22 November", or "30 November – 6 December". */
export function weekTitle(a: string, b: string): string {
  const x = dateOf(a);
  const y = dateOf(b);
  const month = (d: Date) => d.toLocaleDateString('en-GB', { month: 'long' });
  return x.getMonth() === y.getMonth() ? `${x.getDate()} – ${y.getDate()} ${month(y)}` : `${x.getDate()} ${month(x)} – ${y.getDate()} ${month(y)}`;
}
