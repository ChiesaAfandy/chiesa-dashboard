// Settings shared by every device: .dashboard/settings.json in the vault.
// Phase 1 only reads them (and writes the defaults on first run);
// the Settings screen arrives in Phase 5.

import { DEFAULT_TAGS, type Tag } from '../core/model';
import { DEFAULT_CLOCK, type DayClock } from '../core/rules/time';
import type { Storage } from '../platform/storage';

export interface Settings {
  name: string;
  /** Module id → switched on? A module that is not listed is on. */
  modules: Record<string, boolean>;
  tags: Tag[];
  clock: DayClock;
  /** One of these is shown each day, in turn. */
  intentions: string[];
}

const DEFAULTS: Settings = {
  name: 'Chiesa',
  modules: { journal: true, calendar: true },
  tags: DEFAULT_TAGS,
  clock: DEFAULT_CLOCK,
  intentions: ["Be actionable with my tasks, so that I don't waste my life."],
};

const PATH = '.dashboard/settings.json';

export const settings = $state<Settings>(structuredClone(DEFAULTS));

export async function loadSettings(storage: Storage): Promise<void> {
  const text = await storage.read(PATH);
  if (!text) {
    await storage.write(PATH, JSON.stringify(DEFAULTS, null, 2) + '\n');
    return;
  }
  try {
    const saved = JSON.parse(text);
    // The clock may list only the times you changed; the rest keep their defaults.
    Object.assign(settings, DEFAULTS, saved, { clock: { ...DEFAULT_CLOCK, ...saved.clock } });
  } catch {
    // A broken settings file must not stop the app; the defaults stay in use.
    console.error('settings.json could not be read; using the defaults');
  }
}

export function tagOf(key: string | undefined): Tag | undefined {
  return settings.tags.find((tag) => tag.key === key);
}

/** The intention for a date: the lines take turns, one per day. */
export function intentionFor(date: string): string {
  if (settings.intentions.length === 0) return '';
  const dayNumber = Math.floor(new Date(`${date}T12:00:00`).getTime() / 86_400_000);
  return settings.intentions[dayNumber % settings.intentions.length];
}
