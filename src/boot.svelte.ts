// Starts the app: picks where files live, builds the command registry,
// loads the modules, and keeps "today" loaded.

import { isTauri } from '@tauri-apps/api/core';
import { emitTo, listen } from '@tauri-apps/api/event';
import { dayCommands } from './core/commands/day';
import { monthCommands, previousMonth } from './core/commands/month';
import { focusCommands } from './core/commands/focus';
import { routineCommands } from './core/commands/routine';
import { tagCommands } from './core/commands/tags';
import { between, dayFileSource, loggedDays } from './core/dates';
import { getMeta, sectionEntries } from './core/format/doc';
import { monthPlace, placeOfPath, placePath, readPlace } from './core/places';
import { entryCommands } from './core/commands/entry';
import { moveCommands } from './core/commands/move';
import { createRegistry, type Registry } from './core/commands/registry';
import { top3Commands } from './core/commands/top3';
import { readDoc } from './core/files';
import { dayPath, newDayText } from './core/format/day';
import { loadModules, type LoadedModule, type PageContext } from './core/modules';
import { needsClosing, quietDays } from './core/rules/day';
import { daySearchSource, queryOf, searchAll } from './core/search';
import { addDays, journalDate } from './core/rules/time';
import { MODULES } from './modules';
import { sampleFiles } from './platform/sample';
import type { Storage } from './platform/storage';
import { memoryStorage } from './platform/storage.memory';
import { tauriStorage } from './platform/storage.tauri';
import { deviceName, pickVault, savedVault } from './platform/vault';
import { clock, startClock } from './state/clock.svelte';
import { focusApi, startFocus } from './state/focus.svelte';
import { startReminders } from './state/reminders.svelte';
import { backupFolder, backupToday, guarded, retryUnsaved, safety } from './state/safety.svelte';
import { getAutostart, openFolder, setAlwaysOnTop, setAutostart } from './platform/native';
import { journal, loadDay, loadPage, watchDays } from './state/journal.svelte';
import { device, intentionFor, loadSettings, setDevice, settings, updateSettings } from './state/settings.svelte';
import { noteResult, report, setOverlayMode, showToast, ui } from './state/ui.svelte';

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
    ui.book = null;
    ui.panel = { module, page, date: date && date !== journal.today ? date : undefined };
    ui.ritual = null;
    ui.quick = null;
    ui.menuOpen = false;
    ui.shelf = null;
  },
  close() {
    if (ui.book?.ritual) ui.book = { ...ui.book, ritual: undefined }; // back to the Book's own page
    ui.panel = null;
    ui.ritual = null;
  },
  intentionFor,
  get version() {
    return journal.version;
  },
  page: (place) => journal.pages[place],
  async ensurePage(place) {
    if (!journal.pages[place]) await loadPage(storage, place);
  },
  between: (from, to) => between([dayFileSource(storage), ...loaded.modules.flatMap((m) => m.dateSources)], from, to),
  loggedDays: (from, to) => loggedDays(storage, from, to),
  openFull(page, date, ritual) {
    ui.book = { page, date: date && date !== journal.today ? date : undefined, ritual };
    ui.panel = null;
    ui.ritual = null;
    ui.quick = null;
    ui.menuOpen = false;
    ui.shelf = null;
  },
  ritual(id, options = {}) {
    ui.ritual = { id, ...options };
    ui.panel = null;
    ui.quick = null;
    ui.menuOpen = false;
    ui.shelf = null;
  },
  search(text, options = {}) {
    const sources = [daySearchSource(storage), ...loaded.modules.flatMap((m) => m.searchSources)];
    return searchAll(sources, queryOf(text, journal.today, options.archived));
  },
  openHit(hit) {
    const kind = hit.place.startsWith('month:') ? 'month' : /^\d{4}-\d{2}-\d{2}$/.test(hit.place) ? 'day' : hit.place;
    const date = kind === 'day' ? hit.place : kind === 'month' ? `${hit.place.slice(6)}-01` : undefined;
    pageCtx.openFull(kind, date);
    if (ui.book && hit.entry.id && !hit.archived) ui.book = { ...ui.book, highlight: hit.entry.id };
  },
  toggleOverlay() {
    setOverlayMode(!ui.overlay);
  },
  focus: focusApi,
  prefs: {
    get shared() {
      return settings;
    },
    update: updateSettings,
    get device() {
      return device;
    },
    setDevice(patch) {
      setDevice(patch);
      if (patch.overlay !== undefined) setOverlayMode(patch.overlay);
      if (patch.alwaysOnTop !== undefined) void setAlwaysOnTop(patch.alwaysOnTop);
    },
    get vault() {
      return safety.vault;
    },
    get backup() {
      return { ...safety.backup, folder: backupFolder() };
    },
    backupNow: () => backupToday(journal.today),
    openFolder(which) {
      void openFolder(which === 'logs' ? 'logs' : which === 'vault' ? safety.vault : backupFolder()).catch((error) => showToast(String(error)));
    },
    getAutostart,
    async setAutostart(on) {
      await setAutostart(on);
    },
  },
};

export async function boot(): Promise<void> {
  try {
    await bootSteps();
  } catch (error) {
    report(error);
    ui.stage = 'failed';
  }
}

async function bootSteps(): Promise<void> {
  if (isTauri()) {
    void listen('toggle-overlay', () => setOverlayMode(!ui.overlay)); // from the tray menu
    // The small Capture window (Ctrl+Alt+.): it asks for today and the tags,
    // and sends the line here to be written (with Undo in the toast).
    void listen('capture-hello', () => void emitTo('capture', 'capture-context', { today: journal.today || journalDate(new Date(), settings.clock), tags: settings.tags }));
    void listen<{ name: string; params: unknown }>('capture', ({ payload }) => {
      if (ui.stage === 'ready') void run(payload.name, payload.params);
    });
    const vault = savedVault();
    if (!vault) {
      ui.stage = 'vault';
      return;
    }
    safety.vault = vault;
    await start(tauriStorage(vault));
  } else {
    // Plain browser: pretend files, with a sample day.
    await start(memoryStorage(sampleFiles(journalDate(new Date()))));
  }
}

/** First launch: called by the "Choose folder" button. */
export async function chooseVault(): Promise<void> {
  const vault = await pickVault();
  if (!vault) return;
  safety.vault = vault;
  try {
    await start(tauriStorage(vault));
  } catch (error) {
    report(error);
    ui.stage = 'failed';
  }
}

async function start(chosen: Storage): Promise<void> {
  // Failed writes are kept and tried again every 30 s (the red "Not saved" chip).
  storage = guarded(chosen);
  setInterval(() => {
    if (safety.unsaved.length) void retryUnsaved(chosen);
  }, 30_000);
  ui.starting = 'reading settings.json';
  ui.welcome = await loadSettings(storage);

  registry = createRegistry(
    { files: storage, now: () => new Date(), today: () => journal.today || journalDate(new Date(), settings.clock), changed },
    (command, params, result) => {
      noteResult(result);
      if (result.undo) void writeHistory(command.name, params);
    },
  );
  [...entryCommands, ...moveCommands, ...top3Commands, ...dayCommands, ...routineCommands, ...monthCommands, ...focusCommands, ...tagCommands].forEach((command) => registry!.add(command));
  ui.starting = 'loading modules';
  loaded.modules = loadModules(MODULES, settings.modules, { storage, registry });

  ui.starting = "opening today's page";
  await openToday();
  startClock();
  startReminders();
  void setAlwaysOnTop(device.alwaysOnTop);
  startFocus({
    run,
    today: () => journal.today,
    // Time is up: show Focus (its done card), unless the Book or a ritual is on screen.
    onFinished: () => {
      if (!ui.book && !ui.ritual) pageCtx.open('tools', 'focus');
    },
  });
  watchDays(storage, () => void refreshEvening());
  ui.stage = 'ready';
}

/** After a command: reload the journal files it touched that are on screen. */
async function changed(paths: string[]): Promise<void> {
  let any = false;
  for (const path of paths) {
    const place = placeOfPath(path);
    if (!place) continue;
    any = true;
    if (journal.days[place] || place === journal.today) await loadDay(storage, place);
    else if (journal.pages[place]) await loadPage(storage, place);
  }
  if (any) {
    journal.version++;
    await refreshEvening();
  }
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
  void backupToday(today); // once a day: does nothing when today's zip exists
}

/** Yesterday not closed? Quiet days before today? */
async function refreshEvening(): Promise<void> {
  // The reminders are extras: if reading them fails, say so but keep the app running.
  try {
    await readReminders();
  } catch (error) {
    report(error);
  }
}

async function readReminders(): Promise<void> {
  const today = journal.today;
  if (!today) return;
  const read = async (date: string) => {
    const text = await storage.read(dayPath(date));
    return text === null ? null : readDoc(storage, dayPath(date));
  };
  journal.yesterdayLate = needsClosing(await read(addDays(today, -1)));
  journal.quiet = journal.yesterdayLate ? [] : await quietDays(read, today);
  journal.monthDue = await monthStartDue(today.slice(0, 7));
}

/**
 * Month start is due when this month has not started yet and the journal was
 * used for planning before: last month had a plan, or Future holds something
 * for this month. (A routine added mid-month does not start it.)
 */
async function monthStartDue(month: string): Promise<string | null> {
  if (getMeta(await readPlace(storage, monthPlace(month)), 'started')) return null;
  const lastMonthUsed = (await storage.read(placePath(monthPlace(previousMonth(month))))) !== null;
  const future = await readPlace(storage, 'future');
  const forThisMonth = sectionEntries(future, month).some(({ entry }) => entry.mark !== 'task' || entry.state === 'open');
  return lastMonthUsed || forThisMonth ? month : null;
}

/** The edit trail: one line per change, one file per device and month. */
async function writeHistory(command: string, params: unknown): Promise<void> {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const line = JSON.stringify({ at: now.toISOString(), by: 'user', command, params });
  await storage.append(`.dashboard/history/${month}.${deviceName()}.jsonl`, line + '\n');
}
