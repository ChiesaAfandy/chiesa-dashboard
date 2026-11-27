// Where a day stands in the evening. Colour ladder: sky = the day,
// purple = rituals, red = late. Red is only for a day that was used and not
// closed; days with nothing written are "quiet" and stay calm purple.

import type { Doc } from '../../../core/format/doc';
import { isBlank, isClosed } from '../../../core/format/day';
import { addDays, isoDate, minutesOf, type DayClock } from '../../../core/rules/time';

export type DayPhase = 'open' | 'close' | 'late' | 'closed';

/** Today's phase: open by day, "close" from 21:00, "late" after 01:00, or closed. */
export function dayPhase(doc: Doc | undefined, now: Date, clock: DayClock, date?: string): DayPhase {
  if (doc && isClosed(doc)) return 'closed';
  const minutes = now.getHours() * 60 + now.getMinutes();
  // A day that started early because yesterday was closed (00.40 on its own date) is just open.
  if (date === isoDate(now) && minutes < minutesOf(clock.dayStartsAt)) return 'open';
  if (minutes >= minutesOf(clock.lateAfter) && minutes < minutesOf(clock.dayStartsAt)) return 'late';
  if (minutes >= minutesOf(clock.closeFrom) || minutes < minutesOf(clock.lateAfter)) return 'close';
  return 'open';
}

/** A day that was used (something written) and not closed. */
export function needsClosing(doc: Doc | null): boolean {
  return Boolean(doc && !isBlank(doc) && !isClosed(doc));
}

/**
 * The quiet days right before today, oldest first: days with nothing written
 * that were not looked at yet. Stops at the first day that was used. A brand
 * new journal (no earlier day at all) has no quiet days.
 */
export async function quietDays(
  read: (date: string) => Promise<Doc | null>,
  today: string,
  limit = 30,
): Promise<string[]> {
  const quiet: string[] = [];
  for (let back = 1; back <= limit; back++) {
    const date = addDays(today, -back);
    const doc = await read(date);
    if (doc && (!isBlank(doc) || isClosed(doc))) return quiet.reverse();
    quiet.push(date);
  }
  return [];
}
