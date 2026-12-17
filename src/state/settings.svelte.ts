// Settings shared by every device: .dashboard/settings.json in the vault
// (name, modules, tags, journal times, reminders, intentions). Choices that
// belong to this PC only (overlay, always on top, reduce motion, backup
// folder) live in the app's own storage instead (`device`).

import { DEFAULT_TAGS, type DevicePrefs, type Settings, type Tag } from '../core/model';
import { DEFAULT_CLOCK } from '../core/rules/time';
import { isChangedOnDisk, type Storage } from '../platform/storage';
import { isThemeChoice } from '../core/rules/theme';

export type { Settings };

const DEFAULTS: Settings = {
  name: 'Chiesa',
  modules: { journal: true, calendar: true },
  tags: DEFAULT_TAGS,
  clock: DEFAULT_CLOCK,
  intentions: ["Be actionable with my tasks, so that I don't waste my life."],
  reminders: {
    before: 15,
    closeDay: true,
    nudges: ['Drink some water', 'Stretch your shoulders and neck', 'Look away from the screen for 20 seconds', 'Breathe out slowly, twice', 'Sit up straight'],
    nudgeEvery: 30,
  },
  focus: { goal: 4, breakNudges: true },
};

const PATH = '.dashboard/settings.json';

export const settings = $state<Settings>(structuredClone(DEFAULTS));
let saveTo: Storage | undefined;

/** Reads settings.json. Returns true when there was none: a brand-new journal (first launch). */
export async function loadSettings(storage: Storage): Promise<boolean> {
  saveTo = storage;
  const text = await storage.read(PATH);
  if (!text) {
    await storage.write(PATH, JSON.stringify(DEFAULTS, null, 2) + '\n');
    return true;
  }
  useText(text);
  return false;
}

function useText(text: string): void {
  try {
    const saved = JSON.parse(text);
    // Groups may list only what you changed; the rest keep their defaults.
    Object.assign(settings, DEFAULTS, saved, {
      clock: { ...DEFAULT_CLOCK, ...saved.clock },
      reminders: { ...DEFAULTS.reminders, ...saved.reminders },
      focus: { ...DEFAULTS.focus, ...saved.focus },
      roles: saved.roles, // "Used for…": a choice removed from the file is gone, not kept from before
    });
  } catch {
    // A broken settings file must not stop the app; the defaults stay in use.
    console.error('settings.json could not be read; using the defaults');
  }
}

/** Changes settings and writes settings.json (the whole file, nicely indented). */
export async function updateSettings(change: (s: Settings) => void): Promise<void> {
  change(settings);
  if (!saveTo) return;
  const write = () => saveTo!.write(PATH, JSON.stringify($state.snapshot(settings), null, 2) + '\n');
  try {
    await write();
  } catch (error) {
    if (!isChangedOnDisk(error)) throw error;
    // settings.json was edited by hand since: take that in, make the change again on top.
    const text = await saveTo.read(PATH);
    if (text) useText(text);
    change(settings);
    await write();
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

// ── This PC only ─────────────────────────────────────────────────────────

const DEVICE_KEY = 'device';

function loadDevice(): DevicePrefs {
  const fallback: DevicePrefs = { overlay: false, alwaysOnTop: true, reduceMotion: false, widgetSides: {}, fadeBehind: 5, theme: 'daynight' };
  try {
    // "overlay" was saved on its own before Phase 5.
    const old = localStorage.getItem('overlay') === 'on';
    const saved: DevicePrefs = { ...fallback, overlay: old, ...JSON.parse(localStorage.getItem(DEVICE_KEY) ?? '{}') };
    // 20 Nov: "until I come back" (600 s) became the Hidden toggle; stepping back is short now.
    if (![-1, 0, 3, 5, 10, 30].includes(saved.fadeBehind)) saved.fadeBehind = 5;
    if (!isThemeChoice(saved.theme)) saved.theme = 'daynight';
    return saved;
  } catch {
    return fallback;
  }
}

export const device = $state<DevicePrefs>(loadDevice());

export function setDevice(patch: Partial<DevicePrefs>): void {
  Object.assign(device, patch);
  try {
    localStorage.setItem(DEVICE_KEY, JSON.stringify($state.snapshot(device)));
  } catch {
    // Not remembered after a restart, but it works for now.
  }
}
