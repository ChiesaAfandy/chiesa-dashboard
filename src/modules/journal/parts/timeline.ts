// The day on a time line (Figma "Timeline" tab and the quick view's "Rest of
// today"): every line with a time — events at their time, notes, moods and
// done tasks at the time they were written (@hh.mm) — plus "now", the evening
// ritual and lights out. Times after midnight sort after the evening, because
// the journal day runs until 04:00.

import { LOG, TOP3 } from '../../../core/format/day';
import { sectionEntries, type Doc } from '../../../core/format/doc';
import type { Entry } from '../../../core/model';
import { minutesOf, type DayClock } from '../../../core/rules/time';

export type TimelineKind = 'event' | 'note' | 'mood' | 'done' | 'moved' | 'now' | 'ritual' | 'lights';

export interface TimelineItem {
  time: string;
  kind: TimelineKind;
  text: string;
  entry?: Entry;
  /** "in 15 min" on the next event. */
  soon?: string;
  past: boolean;
}

/** Minutes on the journal day's own scale (01.30 comes after 23.30). */
export function dayMinutes(time: string, clock: DayClock): number {
  const minutes = minutesOf(time);
  return minutes < minutesOf(clock.dayStartsAt) ? minutes + 24 * 60 : minutes;
}

const dotted = (time: string) => time.replace(':', '.');

export function buildTimeline(doc: Doc | undefined, now: Date, clock: DayClock, options: { from?: 'now'; closed?: boolean } = {}): TimelineItem[] {
  const nowTime = `${String(now.getHours()).padStart(2, '0')}.${String(now.getMinutes()).padStart(2, '0')}`;
  const nowMinutes = dayMinutes(nowTime, clock);
  const items: TimelineItem[] = [];
  const entries = doc ? [...sectionEntries(doc, TOP3), ...sectionEntries(doc, LOG)].map((e) => e.entry).filter((e) => e.indent === 0) : [];

  for (const entry of entries) {
    if ((entry.mark === 'event' || (entry.mark === 'task' && entry.state === 'open')) && entry.time) items.push({ time: entry.time, kind: 'event', text: entry.text, entry, past: false });
    else if (entry.loggedAt) {
      const kind: TimelineKind | null =
        entry.mark === 'note' ? 'note' : entry.mark === 'mood' ? 'mood' : entry.mark === 'task' && entry.state === 'done' ? 'done' : entry.mark === 'task' && entry.state === 'moved' ? 'moved' : null;
      if (kind) items.push({ time: entry.loggedAt, kind, text: entry.text, entry, past: false });
    }
  }
  items.push({ time: nowTime, kind: 'now', text: 'now', past: false });
  if (!options.closed) items.push({ time: dotted(clock.closeFrom), kind: 'ritual', text: 'Close the day', past: false });
  items.push({ time: dotted(clock.lightsOut), kind: 'lights', text: 'Lights out', past: false });

  const order: Record<TimelineKind, number> = { now: 0, event: 1, ritual: 2, done: 3, note: 3, mood: 3, moved: 3, lights: 4 };
  items.sort((a, b) => dayMinutes(a.time, clock) - dayMinutes(b.time, clock) || order[a.kind] - order[b.kind]);
  for (const item of items) item.past = item.kind !== 'now' && dayMinutes(item.time, clock) < nowMinutes;

  const next = items.find((i) => i.kind === 'event' && !i.past);
  if (next) {
    const wait = dayMinutes(next.time, clock) - nowMinutes;
    next.soon = wait === 0 ? 'now' : wait < 60 ? `in ${wait} min` : `in ${Math.floor(wait / 60)} h${wait % 60 ? ` ${wait % 60} min` : ''}`;
  }
  return options.from === 'now' ? items.filter((i) => !i.past) : items;
}
