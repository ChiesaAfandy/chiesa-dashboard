// Starts the app: picks where files live, builds the command registry,
// loads the modules, and keeps "today" loaded.

import { isTauri } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { entryCommands } from './core/commands/entry';
import { createRegistry, type Registry } from './core/commands/registry';
import { createDays, type Days } from './core/days';
import { dayPath, newDayText } from './core/format/day';
import { loadModules, type LoadedModule } from './core/modules';
import { journalDate } from './core/rules/time';
import { MODULES } from './modules';
import { sampleDay } from './platform/sample';
import type { Storage } from './platform/storage';
import { memoryStorage } from './platform/storage.memory';
import { tauriStorage } from './platform/storage.tauri';
import { deviceName, pickVault, savedVault } from './platform/vault';
import { clock, startClock } from './state/clock.svelte';
import { daySaved, journal, loadDay, watchDays } from './state/journal.svelte';
import { intentionFor, loadSettings, settings } from './state/settings.svelte';
import { noteResult, setOverlayMode, ui } from './state/ui.svelte';

let registry: Registry | undefined;
let storage: Storage;
let days: Days;

/** The modules that are switched on, with their pages. Filled by `start`. */
export const loaded: { modules: LoadedModule[] } = $state({ modules: [] });

/** Runs a command by name. This is what every button and key calls. */
export async function run(name: string, params?: unknown): Promise<void> {
  if (!registry) return;
  try {
    await registry.run(name, params);
  } catch (error) {
    console.error(error);
    ui.toast = { text: `That didn't work: ${error instanceof Error ? error.message : error}` };
  }
}

export async function boot(): Promise<void> {
  if (isTauri()) {
    void listen('toggle-overlay', () => setOverlayMode(!ui.overlay)); // from the tray menu
    const vault = savedVault();
    if (!vault) {
      ui.stage = 'vault';
      return;
    }
    await start(tauriStorage(vault));
  } else {
    // Plain browser: pretend files, with a sample day.
    const today = journalDate(new Date());
    await start(memoryStorage({ [dayPath(today)]: sampleDay(today) }));
  }
}

/** First launch: called by the "Choose folder" button. */
export async function chooseVault(): Promise<void> {
  const vault = await pickVault();
  if (vault) await start(tauriStorage(vault));
}

async function start(chosen: Storage): Promise<void> {
  storage = chosen;
  await loadSettings(storage);

  days = createDays(storage, daySaved);
  registry = createRegistry({ days, now: () => new Date() }, (command, params, result) => {
    noteResult(result);
    void writeHistory(command.name, params);
  });
  entryCommands.forEach((command) => registry!.add(command));
  loaded.modules = loadModules(MODULES, settings.modules, { storage, registry });

  await openToday();
  startClock();
  watchDays(days, storage);
  ui.stage = 'ready';
}

/** Makes sure today's file exists and is loaded. Runs again when the day turns. */
export async function openToday(): Promise<void> {
  const today = journalDate(clock.now, settings.clock);
  if (today === journal.today) return;
  if ((await storage.read(dayPath(today))) === null) {
    await storage.write(dayPath(today), newDayText(today, intentionFor(today)));
  }
  await loadDay(days, storage, today);
  journal.today = today;
}

/** The edit trail: one line per change, one file per device and month. */
async function writeHistory(command: string, params: unknown): Promise<void> {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const line = JSON.stringify({ at: now.toISOString(), by: 'user', command, params });
  await storage.append(`.dashboard/history/${month}.${deviceName()}.jsonl`, line + '\n');
}
