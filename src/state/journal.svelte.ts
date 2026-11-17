// The day files the screen is showing, parsed. The files stay the truth:
// this is only a copy for drawing, refreshed after every command and
// whenever a file changes on disk (Obsidian, Syncthing).

import type { Doc } from '../core/format/doc';
import { dayPath } from '../core/format/day';
import { readDay } from '../core/files';
import { placePath, readPlace } from '../core/places';
import type { Storage } from '../platform/storage';

export const journal = $state({
  /** The journal date of "today" (changes at 04:00, not at midnight). */
  today: '',
  days: {} as Record<string, Doc>,
  /** Evening state, worked out from earlier days (see refreshEvening in boot). */
  yesterdayLate: false,
  /** Quiet days before today, oldest first. */
  quiet: [] as string[],
  /** The month whose Month start is due (not started yet, something to plan), or null. */
  monthDue: null as string | null,
  /** The other journal pages on screen, by place ("month:2026-11", "future", …). */
  pages: {} as Record<string, Doc>,
  /** Goes up on every change, so pages that ask the spine can ask again. */
  version: 0,
});

const lastSeen = new Map<string, number | null>();

export async function loadDay(storage: Storage, date: string): Promise<void> {
  journal.days[date] = await readDay(storage, date);
  lastSeen.set(dayPath(date), await storage.modified(dayPath(date)));
}

export async function loadPage(storage: Storage, place: string): Promise<void> {
  journal.pages[place] = await readPlace(storage, place);
  lastSeen.set(placePath(place), await storage.modified(placePath(place)));
}

/** Looks for loaded days that changed on disk and reloads them. Returns a stop function. */
export function watchDays(storage: Storage, onChange: () => void, everyMs = 2000): () => void {
  const timer = setInterval(async () => {
    let changed = false;
    for (const date of Object.keys(journal.days)) {
      if ((await storage.modified(dayPath(date))) !== lastSeen.get(dayPath(date))) {
        await loadDay(storage, date);
        changed = true;
      }
    }
    for (const place of Object.keys(journal.pages)) {
      if ((await storage.modified(placePath(place))) !== lastSeen.get(placePath(place))) {
        await loadPage(storage, place);
        changed = true;
      }
    }
    if (changed) {
      journal.version++;
      onChange();
    }
  }, everyMs);
  return () => clearInterval(timer);
}
