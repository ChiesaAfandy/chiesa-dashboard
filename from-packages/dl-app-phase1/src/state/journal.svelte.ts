// The day files the screen is showing, parsed. The files stay the truth:
// this is only a copy for drawing, refreshed after every save and whenever
// a file changes on disk (Obsidian, Syncthing).

import type { Days } from '../core/days';
import type { Doc } from '../core/format/doc';
import { dayPath } from '../core/format/day';
import type { Storage } from '../platform/storage';

export const journal = $state({
  /** The journal date of "today" (changes at 04:00, not at midnight). */
  today: '',
  days: {} as Record<string, Doc>,
});

const lastSeen = new Map<string, number | null>();

export async function loadDay(days: Days, storage: Storage, date: string): Promise<void> {
  journal.days[date] = await days.read(date);
  lastSeen.set(date, await storage.modified(dayPath(date)));
}

/** Called by the day access after each save. */
export function daySaved(date: string, doc: Doc): void {
  journal.days[date] = doc;
}

/** Looks for files that changed on disk and reloads them. Returns a stop function. */
export function watchDays(days: Days, storage: Storage, everyMs = 2000): () => void {
  const timer = setInterval(async () => {
    for (const date of Object.keys(journal.days)) {
      const modified = await storage.modified(dayPath(date));
      if (modified !== lastSeen.get(date)) await loadDay(days, storage, date);
    }
  }, everyMs);
  return () => clearInterval(timer);
}
