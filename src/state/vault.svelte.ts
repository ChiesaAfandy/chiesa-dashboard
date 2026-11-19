// The vault files the screen is showing, parsed: day files and pages by
// place. The files stay the truth: this is only a copy for drawing,
// refreshed after every command and whenever a file changes on disk
// (Obsidian, Syncthing). It belongs to the core; modules read it through
// the page context (ctx.day, ctx.page).

import type { Doc } from '../core/format/doc';
import type { DateItem } from '../core/modules';
import { dayPath } from '../core/format/day';
import { readDay } from '../core/files';
import { placePath, readPlace } from '../core/places';
import type { Storage } from '../platform/storage';

export const vault = $state({
  /** The journal date of "today" (changes at 04:00, not at midnight). */
  today: '',
  days: {} as Record<string, Doc>,
  /** The other journal pages on screen, by place ("month:2026-11", "future", …). */
  pages: {} as Record<string, Doc>,
  /** Goes up on every change, so pages that ask the spine can ask again. */
  version: 0,
  /** Today's dated items from every module (events with a time, Close the day…): the clock ring, next-up, reminders. */
  items: [] as DateItem[],
});

const lastSeen = new Map<string, number | null>();

export async function loadDay(storage: Storage, date: string): Promise<void> {
  vault.days[date] = await readDay(storage, date);
  lastSeen.set(dayPath(date), await storage.modified(dayPath(date)));
}

export async function loadPage(storage: Storage, place: string): Promise<void> {
  vault.pages[place] = await readPlace(storage, place);
  lastSeen.set(placePath(place), await storage.modified(placePath(place)));
}

/** Looks for loaded days that changed on disk and reloads them. Returns a stop function. */
export function watchDays(storage: Storage, onChange: () => void, everyMs = 2000): () => void {
  const timer = setInterval(async () => {
    let changed = false;
    for (const date of Object.keys(vault.days)) {
      if ((await storage.modified(dayPath(date))) !== lastSeen.get(dayPath(date))) {
        await loadDay(storage, date);
        changed = true;
      }
    }
    for (const place of Object.keys(vault.pages)) {
      if ((await storage.modified(placePath(place))) !== lastSeen.get(placePath(place))) {
        await loadPage(storage, place);
        changed = true;
      }
    }
    if (changed) {
      vault.version++;
      onChange();
    }
  }, everyMs);
  return () => clearInterval(timer);
}
