// When a reminder fires. A timed event reminds `remind` minutes before it
// (its own "remind:15m", else the default from Settings; 0 = never). Each
// reminder fires once; Snooze makes it fire again later.

import type { Entry } from '../model';
import { addDays, minutesOf, type DayClock } from './time';

export interface Due {
  /** "2026-11-17:e19abc:19.00": a moved event (new time) reminds again. */
  key: string;
  entry: Entry;
  /** When the event starts (ms). */
  starts: number;
}

/** The moment an event of the journal day `date` starts. After midnight belongs to the next calendar day. */
export function startOf(date: string, time: string, clock: DayClock): number {
  const after = minutesOf(time) < minutesOf(clock.dayStartsAt);
  const day = after ? addDays(date, 1) : date;
  const [h, m] = time.split('.').map(Number);
  const [y, mo, d] = day.split('-').map(Number);
  return new Date(y, mo - 1, d, h, m).getTime();
}

/**
 * Events whose reminder is due now and has not fired yet.
 * @param fired keys already shown (and not snoozed)
 */
export function dueNow(date: string, entries: Entry[], now: number, before: number, clock: DayClock, fired: Set<string>): Due[] {
  return entries
    .filter((e) => e.mark === 'event' && e.time && e.state === 'open' && e.indent === 0)
    .map((entry) => {
      const lead = entry.remind ?? before;
      const starts = startOf(date, entry.time!, clock);
      return { key: `${date}:${entry.id ?? entry.text}:${entry.time}`, entry, starts, lead };
    })
    .filter(({ key, starts, lead }) => lead > 0 && !fired.has(key) && now >= starts - lead * 60_000 && now < starts)
    .map(({ key, entry, starts }) => ({ key, entry, starts }));
}

/** "in 15 min", "in 1 h 5 min", "now". */
export function inWords(ms: number): string {
  const minutes = Math.max(0, Math.round(ms / 60_000));
  if (minutes === 0) return 'now';
  if (minutes < 60) return `in ${minutes} min`;
  return `in ${Math.floor(minutes / 60)} h${minutes % 60 ? ` ${minutes % 60} min` : ''}`;
}
