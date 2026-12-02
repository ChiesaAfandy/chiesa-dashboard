// Settings shared by every device: .dashboard/settings.json in the vault
// (name, modules, tags, journal times, reminders, intentions). Choices that
// belong to this PC only (overlay, always on top, reduce motion, backup
// folder) live in the app's own storage instead (`device`).

import { DEFAULT_TAGS, type DevicePrefs, type Settings, type Tag } from '../core/model';
import { DEFAULT_CLOCK } from '../core/rules/time';
import type { Storage } from '../platform/storage';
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
  try {
    const saved = JSON.parse(text);
    // Groups may list only what you changed; the rest keep their defaults.
    Object.assign(settings, DEFAULTS, saved, {
      clock: { ...DEFAULT_CLOCK, ...saved.clock },
      reminders: { ...DEFAULTS.reminders, ...saved.reminders },
      focus: { ...DEFAULTS.focus, ...saved.focus },
    });
  } catch {
    // A broken settings file must not stop the app; the defaults stay in use.
    console.error('settings.json could not be read; using the defaults');
  }
  return false;
}

/** Changes settings and writes settings.json (the whole file, nicely indented). */
export async function updateSettings(change: (s: Settings) => void): Promise<void> {
  change(settings);
  if (saveTo) await saveTo.write(PATH, JSON.stringify($state.snapshot(settings), null, 2) + '\n');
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
  const fallback: DevicePrefs = { overlay: false, alwaysOnTop: true, reduceMotion: false, backupFolder: '', widgetSides: {}, reportsFolder: '', fadeBehind: 5, theme: 'daynight' };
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

/** "D:\Dashboard data" → "D:\Dashboard backups" (next to the vault, outside it). */
export function defaultBackupFolder(vault: string): string {
  const parent = vault.replace(/[\\/]+$/, '').replace(/[\\/][^\\/]*$/, '');
  return `${parent}${vault.includes('\\') ? '\\' : '/'}Dashboard backups`;
}
