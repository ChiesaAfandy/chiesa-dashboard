// The day files the screen is showing, parsed. The files stay the truth:
// this is only a copy for drawing, refreshed after every command and
// whenever a file changes on disk (Obsidian, Syncthing).

import type { Doc } from '../core/format/doc';
import { dayPath } from '../core/format/day';
import { readDay } from '../core/files';
import type { Storage } from '../platform/storage';

export const journal = $state({
  /** The journal date of "today" (changes at 04:00, not at midnight). */
  today: '',
  days: {} as Record<string, Doc>,
  /** Evening state, worked out from earlier days (see refreshEvening in boot). */
  yesterdayLate: false,
  /** Quiet days before today, oldest first. */
  quiet: [] as string[],
});

const lastSeen = new Map<string, number | null>();

export async function loadDay(storage: Storage, date: string): Promise<void> {
  journal.days[date] = await readDay(storage, date);
  lastSeen.set(date, await storage.modified(dayPath(date)));
}

/** Looks for loaded days that changed on disk and reloads them. Returns a stop function. */
export function watchDays(storage: Storage, onChange: () => void, everyMs = 2000): () => void {
  const timer = setInterval(async () => {
    let changed = false;
    for (const date of Object.keys(journal.days)) {
      if ((await storage.modified(dayPath(date))) !== lastSeen.get(date)) {
        await loadDay(storage, date);
        changed = true;
      }
    }
    if (changed) onChange();
  }, everyMs);
  return () => clearInterval(timer);
}
