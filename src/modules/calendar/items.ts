// What the Calendar shows on a day: everything the date spine has (events,
// tasks planned for a day, the Journal's Close the day, and whatever other
// modules provide), and which days were closed. The Calendar only reads.

import { actionDay, type ActionKind } from '../../core/activity';
import type { DateItem, PageContext } from '../../core/modules';
import { addDays, dateOf, isoDate, minutesOf } from '../../core/rules/time';
import { hiddenOnPages, shownOnHome } from './outside/feeds.svelte';
import { withoutCopies } from '../../core/rules/copies';

export type CalendarItem = DateItem;

export interface DayInfo {
  date: string;
  items: CalendarItem[];
  closed: boolean;
}

/** Timed things in the day's order (after midnight comes last, the journal's day runs to its start time), then things without a time. */
const byTime = (start: number) => (a: CalendarItem, b: CalendarItem) => {
  const inDay = (t?: string) => (t ? (minutesOf(t) - start + 1440) % 1440 : 9999);
  return a.date.localeCompare(b.date) || inDay(a.time) - inDay(b.time);
};

/** With outside calendars' events (R12 D11), except what the chips hide on the Calendar's pages (D14,
 *  1.9.0 D). `home`: for the Home card, which follows Show on Home and ignores the chips. */
export async function itemsBetween(ctx: PageContext, from: string, to: string, home = false): Promise<CalendarItem[]> {
  return withoutCopies(await ctx.between(from, to, { outside: true })).filter((i) => home || !hiddenOnPages(i)).sort(byTime(minutesOf(ctx.clock.dayStartsAt)));
}

/** Every day from `from` to `to`, with its items and whether it was closed (asked from the Journal, if it is on). */
export async function daysBetween(ctx: PageContext, from: string, to: string, home = false): Promise<Record<string, DayInfo>> {
  const [items, closed] = await Promise.all([itemsBetween(ctx, from, to, home), ctx.ask('closedDays')?.(from, to) ?? Promise.resolve([])]);
  const days: Record<string, DayInfo> = {};
  for (let d = from; d <= to; d = addDays(d, 1)) days[d] = { date: d, items: [], closed: closed.includes(d) };
  for (const item of items) if (!item.nudge) days[item.date]?.items.push(item); // reminders' nudges stay on the clock
  return days;
}

/** The journal's own things ("n planned" counts only these; outside calendars are reference, R12). */
export const mine = (items: CalendarItem[]) => items.filter((i) => !i.outside);

/**
 * What you did, per day of a month (R12 D20): the things you finished (done and routine ticks)
 * from the action log. Days with nothing are left out (no zeros, no failure state).
 */
export async function doneByDay(ctx: PageContext, month: string): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const a of await ctx.actions(month).catch(() => [])) {
    if (!a.matters || (a.kind !== 'done' && a.kind !== 'routine')) continue;
    const day = actionDay(a, ctx.clock.dayStartsAt);
    if (day.startsWith(month)) counts[day] = (counts[day] ?? 0) + 1;
  }
  return counts;
}

/** Monday of the week a date is in. */
export function mondayOf(date: string): string {
  return addDays(date, -((dateOf(date).getDay() + 6) % 7));
}

/** The 6 × 7 dates a month table shows (Monday first). */
export function monthCells(month: string, weeks = 6): string[] {
  const start = mondayOf(`${month}-01`);
  return Array.from({ length: weeks * 7 }, (_, i) => addDays(start, i));
}

/** How many week rows a month needs: 4–6 (1.9.0 H: no empty row of the next month). */
export function monthWeeks(month: string): number {
  const offset = (new Date(`${month}-01T12:00:00`).getDay() + 6) % 7;
  return Math.ceil((offset + Number(lastOfMonth(month).slice(8))) / 7);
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

export type Next = { date: string; time: string; title: string; from?: string } | null;
/** The next timed thing from now on, up to two weeks out (the This week card's "Next", and the foot of
 *  the full page's day since 1.9.0 E). Follows Show on Home, like the card. */
export async function nextTimed(ctx: PageContext): Promise<Next> {
  const now = `${String(ctx.now.getHours()).padStart(2, '0')}.${String(ctx.now.getMinutes()).padStart(2, '0')}`;
  const all = await ctx.between(ctx.today, addDays(ctx.today, 13), { outside: true });
  const timed = withoutCopies(all as CalendarItem[]).filter((i) => i.time && !i.ritual && !i.nudge && shownOnHome(i, ctx.now) && !i.outside?.free && (i.date > ctx.today || i.time >= now)).sort((a, b) => a.date.localeCompare(b.date) || a.time!.localeCompare(b.time!));
  return timed[0] ? { date: timed[0].date, time: timed[0].time!, title: timed[0].title, from: timed[0].outside?.name } : null;
}
