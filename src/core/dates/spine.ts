// The date spine: "what is on these dates?" Every module can answer through
// the "things on a date" role; the day files answer here, in core, because dated
// plans always live in their day file (Decision 4).
// Users: Month's "Coming up", Future's dated items, the Calendar panel,
// the clock ring and the Timeline.

import type { Storage } from '../../platform/storage';
import { LOG, TOP3, dayPath } from '../format/day';
import { parseDoc, sectionEntries, type Doc } from '../format/doc';
import type { DateItem, DateSource } from '../modules';

/** Day files that exist between two dates (inclusive), oldest first. */
export async function dayFilesBetween(files: Storage, from: string, to: string): Promise<string[]> {
  const dates: string[] = [];
  for (let year = Number(from.slice(0, 4)); year <= Number(to.slice(0, 4)); year++) {
    for (const name of await files.list(`Days/${year}`)) {
      const date = name.replace(/\.md$/, '');
      if (/^\d{4}-\d{2}-\d{2}$/.test(date) && date >= from && date <= to) dates.push(date);
    }
  }
  return dates.sort();
}

/** Read day files, remembering them by their modified time so repeated asks are cheap. */
const cache = new Map<string, { modified: number | null; doc: Doc }>();
export async function dayDoc(files: Storage, date: string): Promise<Doc | null> {
  const path = dayPath(date);
  const modified = await files.modified(path);
  if (modified === null) return null;
  const hit = cache.get(path);
  if (hit && hit.modified === modified) return hit.doc;
  const text = await files.read(path);
  if (text === null) return null;
  const doc = parseDoc(text);
  cache.set(path, { modified, doc });
  return doc;
}

/** The top-level lines of a day (Top 3 and the log). */
export function lines(doc: Doc) {
  return [...sectionEntries(doc, TOP3), ...sectionEntries(doc, LOG)].map(({ entry }) => entry).filter((e) => e.indent === 0);
}

/** The day files' part of the spine: events, and tasks still open. */
export function dayFileSource(files: Storage): DateSource {
  return async (from, to) => {
    const items: DateItem[] = [];
    for (const date of await dayFilesBetween(files, from, to)) {
      const doc = await dayDoc(files, date);
      if (!doc) continue;
      for (const entry of lines(doc)) {
        if (entry.mark === 'event') {
          items.push({ date, time: entry.time, end: entry.endTime, title: entry.text, kind: 'event', module: 'journal', tag: entry.tag, remind: entry.remind, id: entry.id });
        } else if (entry.mark === 'task' && entry.state === 'open') {
          items.push({ date, time: entry.time, end: entry.endTime, title: entry.text, kind: 'task', module: 'journal', tag: entry.tag, remind: entry.remind, id: entry.id });
        }
      }
    }
    return items;
  };
}

/** How many lines each day between two dates has (the dots on a calendar). */
export async function loggedDays(files: Storage, from: string, to: string): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const date of await dayFilesBetween(files, from, to)) {
    const doc = await dayDoc(files, date);
    const count = doc ? lines(doc).filter((e) => e.mark !== 'focus').length : 0;
    if (count) counts[date] = count;
  }
  return counts;
}

/** Asks every source and merges: by date, then all-day first, then by time. */
export async function between(sources: DateSource[], from: string, to: string): Promise<DateItem[]> {
  const all = (await Promise.all(sources.map((source) => source(from, to)))).flat();
  return all.sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '').localeCompare(b.time ?? ''));
}
