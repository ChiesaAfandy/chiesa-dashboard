// Starts the app: picks where files live, builds the command registry,
// loads the modules, and keeps "today" loaded.

import { isTauri } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';
import { dayCommands } from './core/commands/day';
import { entryCommands } from './core/commands/entry';
import { moveCommands } from './core/commands/move';
import { createRegistry, type Registry } from './core/commands/registry';
import { top3Commands } from './core/commands/top3';
import { readDoc } from './core/files';
import { dateOfPath, dayPath, newDayText } from './core/format/day';
import { loadModules, type LoadedModule, type PageContext } from './core/modules';
import { needsClosing, quietDays } from './core/rules/day';
import { addDays, journalDate } from './core/rules/time';
import { MODULES } from './modules';
import { sampleDay, sampleYesterday } from './platform/sample';
import type { Storage } from './platform/storage';
import { memoryStorage } from './platform/storage.memory';
import { tauriStorage } from './platform/storage.tauri';
import { deviceName, pickVault, savedVault } from './platform/vault';
import { clock, startClock } from './state/clock.svelte';
import { journal, loadDay, watchDays } from './state/journal.svelte';
import { intentionFor, loadSettings, settings } from './state/settings.svelte';
import { noteResult, setOverlayMode, showToast, ui } from './state/ui.svelte';

let registry: Registry | undefined;
let storage: Storage;

/** The modules that are switched on, with their pages and rituals. Filled by `start`. */
export const loaded: { modules: LoadedModule[] } = $state({ modules: [] });

/** Runs a command by name. This is what every button and key calls. */
export async function run(name: string, params?: unknown): Promise<void> {
  if (!registry) return;
  try {
    await registry.run(name, params);
  } catch (error) {
    console.error(error);
    showToast(error instanceof Error ? error.message : String(error));
  }
}

/** What pages and rituals get (see PageContext in core/modules.ts). */
export const pageCtx: PageContext = {
  get today() {
    return journal.today;
  },
  get now() {
    return clock.now;
  },
  get tags() {
    return settings.tags;
  },
  get clock() {
    return settings.clock;
  },
  day: (date) => journal.days[date],
  async ensureDay(date) {
    if (!journal.days[date]) await loadDay(storage, date);
  },
  run,
  open(module, page, date) {
    ui.panel = { module, page, date: date && date !== journal.today ? date : undefined };
    ui.ritual = null;
    ui.menuOpen = false;
    ui.shelf = null;
  },
  close() {
    ui.panel = null;
    ui.ritual = null;
  },
  intentionFor,
};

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
    const yesterday = addDays(today, -1);
    await start(memoryStorage({ [dayPath(today)]: sampleDay(today), [dayPath(yesterday)]: sampleYesterday(yesterday) }));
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

  registry = createRegistry(
    { files: storage, now: () => new Date(), today: () => journal.today || journalDate(new Date(), settings.clock), changed },
    (command, params, result) => {
      noteResult(result);
      if (result.undo) void writeHistory(command.name, params);
    },
  );
  [...entryCommands, ...moveCommands, ...top3Commands, ...dayCommands].forEach((command) => registry!.add(command));
  loaded.modules = loadModules(MODULES, settings.modules, { storage, registry });

  await openToday();
  startClock();
  watchDays(storage, () => void refreshEvening());
  ui.stage = 'ready';
}

/** After a command: reload the days it touched that are on screen. */
async function changed(paths: string[]): Promise<void> {
  let days = false;
  for (const path of paths) {
    const date = dateOfPath(path);
    if (!date) continue;
    days = true;
    if (journal.days[date] || date === journal.today) await loadDay(storage, date);
  }
  if (days) await refreshEvening();
}

/** Makes sure today's file exists and is loaded. Runs again when the day turns (04:00). */
export async function openToday(): Promise<void> {
  const today = journalDate(clock.now, settings.clock);
  if (today === journal.today) return;
  if ((await storage.read(dayPath(today))) === null) {
    await storage.write(dayPath(today), newDayText(today, intentionFor(today)));
  }
  await loadDay(storage, today);
  journal.today = today;
  await refreshEvening();
}

/** Yesterday not closed? Quiet days before today? */
async function refreshEvening(): Promise<void> {
  const today = journal.today;
  if (!today) return;
  const read = async (date: string) => {
    const text = await storage.read(dayPath(date));
    return text === null ? null : readDoc(storage, dayPath(date));
  };
  journal.yesterdayLate = needsClosing(await read(addDays(today, -1)));
  journal.quiet = journal.yesterdayLate ? [] : await quietDays(read, today);
}

/** The edit trail: one line per change, one file per device and month. */
async function writeHistory(command: string, params: unknown): Promise<void> {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const line = JSON.stringify({ at: now.toISOString(), by: 'user', command, params });
  await storage.append(`.dashboard/history/${month}.${deviceName()}.jsonl`, line + '\n');
}
