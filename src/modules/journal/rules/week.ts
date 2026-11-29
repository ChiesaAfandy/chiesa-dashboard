// Weeks for Close the week (1.3.0, R9 §13). A week runs Monday → Sunday and is named the ISO way,
// "2026-W48" (23 – 29 Nov 2026). It can be closed from Sunday 18:00 until the end of Wednesday
// (the method: a short, pleasant look back at the end of the week; a late one still counts).

import { addDays, dateOf } from '../../../core/rules/time';

/** The Monday of the week a date is in. */
export function mondayOf(date: string): string {
  const day = dateOf(date).getDay();
  return addDays(date, day === 0 ? -6 : 1 - day);
}

/** "2026-11-25" → "2026-W48" (ISO week: the week of its Thursday). */
export function weekId(date: string): string {
  const thursday = dateOf(addDays(mondayOf(date), 3));
  const year = thursday.getFullYear();
  const jan4 = dateOf(`${year}-01-04`);
  const firstMonday = new Date(jan4);
  firstMonday.setDate(jan4.getDate() - ((jan4.getDay() + 6) % 7));
  const n = Math.round((thursday.getTime() - firstMonday.getTime()) / (7 * 864e5)) + 1;
  return `${year}-W${String(n).padStart(2, '0')}`;
}

/** The seven days of a week, Monday first, from any date in it. */
export function weekDays(date: string): string[] {
  const mon = mondayOf(date);
  return Array.from({ length: 7 }, (_, i) => addDays(mon, i));
}

/** "2026-W48" → its Monday. */
export function mondayOfWeek(id: string): string {
  const [year, n] = [Number(id.slice(0, 4)), Number(id.slice(6))];
  const jan4 = `${year}-01-04`;
  return addDays(mondayOf(jan4), (n - 1) * 7);
}

/**
 * The week that can be closed now: on Sunday from 18:00 that week, on Monday to Wednesday the one
 * before. Null on Thursday to Sunday afternoon. `today` is the journal day, `hour` the clock's hour.
 */
export function closableWeek(today: string, hour: number): string | null {
  const day = dateOf(today).getDay();
  if (day === 0) return hour >= 18 ? weekId(today) : null;
  if (day >= 1 && day <= 3) return weekId(addDays(today, -day));
  return null;
}

/** The days a week's actions can go on: the rest of the week ahead, today first. */
export function daysAhead(today: string, closing: string): string[] {
  const next = addDays(mondayOfWeek(closing), 7);
  const from = today > next ? today : next;
  return weekDays(next).filter((d) => d >= from);
}

/** "23 – 29 Nov" */
export function weekRange(id: string): string {
  const mon = mondayOfWeek(id);
  const sun = addDays(mon, 6);
  const m = (d: string) => dateOf(d).toLocaleDateString('en-GB', { month: 'short' });
  return m(mon) === m(sun) ? `${Number(mon.slice(8))} – ${Number(sun.slice(8))} ${m(sun)}` : `${Number(mon.slice(8))} ${m(mon)} – ${Number(sun.slice(8))} ${m(sun)}`;
}

/** "Week 48" */
export const weekName = (id: string) => `Week ${Number(id.slice(6))}`;
