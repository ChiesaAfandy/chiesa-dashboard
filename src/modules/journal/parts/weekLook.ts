// What Close the week shows of a week (1.3.0): each day (its mood, done count, whether it was closed,
// its lines to read back), what is still open on those days, and what moved most.

import { getMeta, sectionEntries, type Doc } from '../../../core/format/doc';
import { dayLines, isClosed } from '../../../core/format/day';
import { MOODS, type Entry, type Mood } from '../../../core/model';
import { AWAY, NEXT_WEEK, TARGETS, TOWARD } from '../../../core/places';
import { dateOf } from '../../../core/rules/time';
import { mondayOfWeek, weekDays } from '../rules/week';

export interface WeekDay {
  date: string;
  /** "Mon" */
  name: string;
  mood?: Mood;
  closed: boolean;
  done: number;
  /** The day's lines (top level, not cancelled), to read back and pick from. */
  lines: Entry[];
  ahead: boolean;
}
export interface WeekLook {
  days: WeekDay[];
  done: number;
  /** Open tasks still on the week's days (days not closed keep theirs). */
  open: Array<{ date: string; entry: Entry }>;
  /** Tasks moved twice or more this week, most first (at most 3). */
  movedMost: Entry[];
  closedDays: number;
}

export function weekLook(week: string, today: string, day: (date: string) => Doc | undefined): WeekLook {
  const days: WeekDay[] = [];
  const open: WeekLook['open'] = [];
  const moved = new Map<string, Entry>();
  for (const date of weekDays(mondayOfWeek(week))) {
    const doc = day(date);
    const lines = doc ? dayLines(doc).map(({ entry }) => entry).filter((e) => e.indent === 0 && e.state !== 'cancelled' && e.text) : [];
    const mood = doc ? (getMeta(doc, 'mood') as Mood | undefined) : undefined;
    days.push({
      date,
      name: dateOf(date).toLocaleDateString('en-GB', { weekday: 'short' }),
      mood: mood && (MOODS as readonly string[]).includes(mood) ? mood : undefined,
      closed: !!doc && isClosed(doc),
      done: lines.filter((e) => e.mark === 'task' && e.state === 'done').length,
      lines,
      ahead: date > today,
    });
    for (const e of lines) {
      if (e.mark !== 'task') continue;
      if (e.state === 'open' && e.id && date < today) open.push({ date, entry: e });
      if ((e.moved ?? 0) >= 2) {
        const key = e.text.toLowerCase();
        if ((moved.get(key)?.moved ?? 0) < e.moved!) moved.set(key, e);
      }
    }
  }
  return {
    days,
    done: days.reduce((n, d) => n + d.done, 0),
    open,
    movedMost: [...moved.values()].sort((a, b) => (b.moved ?? 0) - (a.moved ?? 0)).slice(0, 3),
    closedDays: days.filter((d) => d.closed).length,
  };
}

export interface WeekReview { closed?: string; toward: string[]; away: string[]; targets: string[]; next: string[] }

/** A week file read back (the review shown from the Month page). */
export function weekReview(doc?: Doc): WeekReview {
  const texts = (section: string) => (doc ? sectionEntries(doc, section).map(({ entry }) => entry.text).filter(Boolean) : []);
  return { closed: (doc && getMeta(doc, 'closed')) || undefined, toward: texts(TOWARD), away: texts(AWAY), targets: texts(TARGETS), next: texts(NEXT_WEEK) };
}
