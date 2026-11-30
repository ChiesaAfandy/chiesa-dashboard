// The Month page's left side, the month as a record (decided with Chiesa 29 Nov, R9 §8):
// one row per day, 1 → last, a label per week (Monday to Sunday), the lines you put "on the
// month" under their day (in the day file's order), and how many routines were done that day.
// Days with nothing chosen stay blank, as on paper.

import { findEntry, getMeta, type Doc } from '../../../core/format/doc';
import { MOODS, type Entry, type Mood } from '../../../core/model';
import { addDays, dateOf } from '../../../core/rules/time';
import type { Pick } from '../../../core/format/onMonth';
import { isDue, parseRhythm } from '../rules/routines';
import { tickedIn } from '../lists';
import { weekId } from '../rules/week';

export interface MonthDay {
  date: string;
  /** "29 Sun" */
  label: string;
  lines: Entry[];
  /** Routines done that day, and how many were asked for (only up to today, only when some were done). */
  routines?: { done: number; due: number };
  /** The day's mood from Close the day (1.4.0: the month shows how it felt). */
  mood?: Mood;
  today: boolean;
  /** After today. */
  ahead: boolean;
}
/** `id`: the ISO week ("2026-W48"), for its review (Close the week). */
export interface MonthWeek { label: string; id: string; days: MonthDay[] }

const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function monthStory(month: string, today: string, picks: Pick[], day: (date: string) => Doc | undefined, routines: Entry[] = []): MonthWeek[] {
  const first = `${month}-01`;
  const days: MonthDay[] = [];
  for (let d = first; d.startsWith(month); d = addDays(d, 1)) {
    const doc = day(d);
    const lines = picks
      .filter((p) => p.date === d)
      .map((p) => (doc ? findEntry(doc, p.id) : null))
      .filter((f): f is NonNullable<typeof f> => !!f)
      .sort((a, b) => a.line - b.line)
      .map((f) => f.entry);
    let counted: MonthDay['routines'];
    if (d <= today && routines.length) {
      const ticked = (id: string) => (date: string) => tickedIn(day(date), id);
      const done = routines.filter((r) => r.id && ticked(r.id)(d)).length;
      const due = routines.filter((r) => r.id && r.rhythm !== 'whenever' && isDue(parseRhythm(r.rhythm), d, ticked(r.id))).length;
      if (done) counted = { done, due: Math.max(done, due) };
    }
    const mood = doc ? (getMeta(doc, 'mood') as Mood | undefined) : undefined;
    days.push({ date: d, label: `${Number(d.slice(8))} ${DAY[dateOf(d).getDay()]}`, lines, routines: counted, mood: mood && (MOODS as readonly string[]).includes(mood) ? mood : undefined, today: d === today, ahead: d > today });
  }
  const weeks: MonthWeek[] = [];
  for (const d of days) {
    if (!weeks.length || dateOf(d.date).getDay() === 1) weeks.push({ label: '', id: weekId(d.date), days: [] });
    weeks.at(-1)!.days.push(d);
  }
  for (const w of weeks) {
    const a = Number(w.days[0].date.slice(8));
    const b = Number(w.days.at(-1)!.date.slice(8));
    const m = MON[Number(month.slice(5, 7)) - 1];
    w.label = a === b ? `${a} ${m}` : `${a} – ${b} ${m}`;
  }
  return weeks;
}

/** The month's moods counted, worst to best (for the Month page's "Mood" line). */
export function moodCounts(weeks: MonthWeek[]): Array<{ mood: Mood; n: number }> {
  const all = weeks.flatMap((w) => w.days).map((d) => d.mood).filter((m): m is Mood => !!m);
  return MOODS.map((mood) => ({ mood, n: all.filter((m) => m === mood).length }));
}
