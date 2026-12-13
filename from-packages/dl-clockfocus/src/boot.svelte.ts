import { isTauri } from '@tauri-apps/api/core';
import { untrack } from 'svelte';
import { emitTo, listen } from '@tauri-apps/api/event';
import { entryCommands } from './core/commands/entry';
import { moveCommands } from './core/commands/move';
import { createRegistry, type Command, type Registry, type Result } from './core/commands/registry';
import { readActions, type LogNote } from './core/activity';
import { findEntry } from './core/format/doc';
import { tagCommands } from './core/commands/tags';
import { createBoard } from './core/connections';
import { between, loggedDays } from './core/dates';
import { loadModules, type CaptureRoute, type LoadedModule, type PageContext } from './core/modules';
import { placeOfPath, readPlace } from './core/places';
import { journalDate } from './core/rules/time';
import { queryOf, searchAll } from './core/search';
import { MODULES } from './modules';
import { coreTools } from './features/tools/tools';
import Clock from './features/home/Clock.svelte';
import { getAutostart, notify, openFolder, setAlwaysOnTop, setAutostart } from './platform/native';
import { sampleFiles } from './platform/sample';
import type { Storage } from './platform/storage';
import { memoryStorage } from './platform/storage.memory';
import { tauriStorage } from './platform/storage.tauri';
import { deviceName, pickVault, savedVault } from './platform/vault';
import { clock, startClock } from './state/clock.svelte';
import { focusApi, startFocus } from './state/focus.svelte';
import { snoozedFor, startReminders } from './state/reminders.svelte';
import { backupFolder, backupToday, guarded, retryUnsaved, safety } from './state/safety.svelte';
import { device, intentionFor, loadSettings, setDevice, settings, updateSettings } from './state/settings.svelte';
import { noteResult, report, setOverlayMode, showToast, ui } from './state/ui.svelte';
import { loadDay, loadPage, vault, watchDays } from './state/vault.svelte';

let registry: Registry | undefined;
let storage: Storage;
/** Where modules offer things to each other (core/connections.ts). */
const board = createBoard();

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

/**
 * Finds a page: in the module itself, or in a module that joins its shelf
 * (Focus joins "tools"). Undefined when it is not there (its module is off).
 */
export function findPage(moduleId: string, pageId: string) {
  for (const module of loaded.modules) {
    if (module.def.id !== moduleId && module.def.menu !== moduleId) continue;
    const page = module.pages.find((p) => p.id === pageId);
    if (page) return { module, page };
  }
  return undefined;
}

/**
 * The side of Home a panel covers: the Journal's panel the left column; a page
 * with its own frame covers its widget's side (the Calendar), or nothing when
 * its module has no widget (Focus sits under the Today card, covering nothing).
 */
export function panelSide(panel: { module: string; page: string } | null): 'left' | 'right' | null {
  if (!panel) return null;
  const found = findPage(panel.module, panel.page);
  if (!found) return null;
  if (found.page.frame !== 'own') return 'left';
  return found.module.widgets.length ? pageCtx.sideOf(found.module.def.id) : null;
}
const sideOfPeek = (quick: string) => pageCtx.sideOf(quick.split(':')[0]);
/** Where a panel takes the peek's place: its covered side, or (a small tool like Focus) the left peek spot under the Today card. */
const peekSlotOf = (panel: { module: string; page: string }) => panelSide(panel) ?? 'left';

/** Where the open page is (peek, panel or full page), as module + panel page id. */
function openPage(): { module: string; page: string; date?: string } | undefined {
  if (ui.book) {
    const module = loaded.modules.find((m) => m.def.id === ui.book!.module) ?? loaded.modules.find((m) => m.pages.some((p) => p.full && p.id === ui.book!.page));
    return module && { module: module.def.id, page: ui.book.page, date: ui.book.date };
  }
  if (ui.panel) return { module: ui.panel.module, page: ui.panel.page, date: ui.panel.date };
  if (ui.quick) {
    const [module, id] = ui.quick.split(':');
    const peek = loaded.modules.find((m) => m.def.id === module)?.peeks.find((p) => p.id === id);
    return peek && { module, page: peek.panel };
  }
  return undefined;
}

/** The same page at another level: its peek page, its panel, or its full page (or the one it points to). */
function levelTarget(level: 1 | 2 | 3): { level: 1 | 2 | 3; module: string; page: string; date?: string } | undefined {
  const at = openPage();
  if (!at) return undefined;
  const module = loaded.modules.find((m) => m.def.id === at.module);
  const page = module?.pages.find((p) => p.id === at.page);
  if (!module || !page) return undefined;
  if (level === 1) {
    const peek = module.peeks.find((p) => p.panel === page.id);
    return peek && { level, module: module.def.id, page: peek.id };
  }
  if (level === 2) return page.panel ? { level, module: module.def.id, page: page.id, date: at.date } : undefined;
  const full = page.full ? page : module.pages.find((p) => p.id === page.fullPage && p.full);
  return full && { level, module: module.def.id, page: full.id, date: at.date };
}

/** What pages and rituals get (see PageContext in core/modules.ts). */
export const pageCtx: PageContext = {
  get today() {
    return vault.today;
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
  day: (date) => vault.days[date],
  async ensureDay(date) {
    if (!vault.days[date]) await loadDay(storage, date);
  },
  run,
  has: (module, page) => !!findPage(module, page),
  open(module, page, date) {
    const found = findPage(module, page);
    if (!found) return; // its module is switched off
    ui.book = null;
    // Always the page's own module (Focus, not the "tools" shelf it joins), so the level control finds it.
    ui.panel = { module: found.module.def.id, page, date: date && date !== vault.today ? date : undefined };
    ui.ritual = null;
    // A peek on the other side of Home stays open (Journal panel + Calendar peek); one under the panel closes.
    if (ui.quick && sideOfPeek(ui.quick) === peekSlotOf(ui.panel)) ui.quick = null;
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
    return vault.version;
  },
  page: (place) => vault.pages[place],
  async ensurePage(place) {
    if (!vault.pages[place]) await loadPage(storage, place);
  },
  between: (from, to) => between(loaded.modules.flatMap((m) => m.dateSources), from, to),
  loggedDays: (from, to) => loggedDays(storage, from, to),
  openFull(page, date, ritual, module) {
    ui.book = { page, date: date && date !== vault.today ? date : undefined, ritual, module };
    ui.panel = null;
    ui.ritual = null;
    ui.quick = null;
    ui.menuOpen = false;
    ui.shelf = null;
  },
  level: {
    get current() {
      return ui.book ? 3 : ui.panel ? 2 : ui.quick ? 1 : 0;
    },
    can: (level) => !!levelTarget(level),
    go(level) {
      const target = levelTarget(level);
      if (!target) return;
      if (target.level === 1) {
        ui.book = null;
        ui.panel = null;
        ui.quick = `${target.module}:${target.page}`;
      } else if (target.level === 2) pageCtx.open(target.module, target.page, target.date);
      else pageCtx.openFull(target.page, target.date, undefined, target.module);
    },
  },
  MainClock: Clock,
  sideOf(module) {
    const widget = loaded.modules.find((m) => m.def.id === module)?.widgets[0];
    return widget ? (device.widgetSides[widget.id] ?? widget.side) : 'left';
  },
  ritual(id, options = {}) {
    ui.ritual = { id, ...options };
    ui.panel = null;
    ui.quick = null;
    ui.menuOpen = false;
    ui.shelf = null;
  },
  search(text, options = {}) {
    return searchAll(loaded.modules.flatMap((m) => m.searchSources), queryOf(text, vault.today, options.archived));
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
  get view() {
    return ui;
  },
  ask: (name) => board.ask(name),
  routeCapture(text, options = {}) {
    for (const router of loaded.modules.flatMap((m) => m.captureRouters)) {
      const route = router(text, { ...options, today: vault.today });
      if (route) return route;
    }
    return null;
  },
  snoozedUntil: (title) => snoozedFor(title),
  notify(title, body) {
    void notify(title, body);
  },
  log(action, note) {
    void appendHistory(action, undefined, note).catch(report);
  },
  actions: (month) => readActions(storage, month, Object.fromEntries((registry?.list() ?? []).map((c) => [c.name, c.title]))),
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
    backupNow: () => backupToday(vault.today),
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
    const folder = savedVault();
    void listen('toggle-overlay', () => setOverlayMode(!ui.overlay)); // from the tray menu
    // The small Capture window (Ctrl+Alt+.) only draws the box. It asks here
    // where a line would go (the modules decide), and sends it here to be
    // written (with Undo in the toast).
    void listen('capture-hello', () => void emitTo('capture', 'capture-context', { today: vault.today || journalDate(new Date(), settings.clock), tags: settings.tags }));
    void listen<{ text: string; mark: string; ask: number }>('capture-route', ({ payload }) => {
      const route = ui.stage === 'ready' ? pageCtx.routeCapture(payload.text, { mark: payload.mark as never }) : null;
      void emitTo('capture', 'capture-routed', { ask: payload.ask, route });
    });
    void listen<{ text: string; mark: string }>('capture', ({ payload }) => {
      const route: CaptureRoute | null = ui.stage === 'ready' ? pageCtx.routeCapture(payload.text, { mark: payload.mark as never }) : null;
      if (route?.body) void run(route.name, route.params);
    });
    if (!folder) {
      ui.stage = 'vault';
      return;
    }
    safety.vault = folder;
    await start(tauriStorage(folder));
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
  // Browser only, for trying things: ?off=journal starts with that module switched off.
  if (!isTauri()) for (const id of new URLSearchParams(location.search).getAll('off')) settings.modules[id] = false;

  registry = createRegistry(
    { files: storage, now: () => new Date(), today: () => vault.today || journalDate(new Date(), settings.clock), changed },
    (command, params, result) => {
      noteResult(result);
      if (result.undo || result.log) void writeHistory(command, params, result).catch(report);
    },
  );
  // The core's own commands: lines in any page, moving, tags. Modules add theirs in setup.
  [...entryCommands, ...moveCommands, ...tagCommands].forEach((command) => registry!.add(command));
  ui.starting = 'loading modules';
  const modules = loadModules(MODULES, settings.modules, { storage, registry, board, ctx: pageCtx });
  // The core's Tools entry (Capture, Search, Settings) sits among them, after the first two.
  loaded.modules = [...modules.slice(0, 2), coreTools(), ...modules.slice(2)];

  ui.starting = "opening today's page";
  await openToday();
  startClock();
  startReminders();
  void setAlwaysOnTop(device.alwaysOnTop);
  startFocus({
    // Asked each time: the Journal may be off (then only the action log keeps it).
    get note() {
      const under = board.ask('noteUnder');
      const edit = board.ask('editNote');
      return under && edit ? { under, edit } : undefined;
    },
    log: (action, note) => pageCtx.log(action, note),
    today: () => vault.today,
    // Time is up: show Focus (its done card), unless the Book or a ritual is on screen.
    onFinished: () => {
      if (!ui.book && !ui.ritual) board.ask('focusCard')?.show();
    },
  });
  // A peek opened on the side a panel covers takes its place (the panel closes).
  $effect.root(() => {
    $effect(() => {
      const quick = ui.quick;
      untrack(() => {
        if (quick && ui.panel && sideOfPeek(quick) === peekSlotOf(ui.panel)) ui.panel = null;
      });
    });
  });
  watchDays(storage, () => void runBackground());
  setInterval(() => void runBackground(), 15_000);
  ui.stage = 'ready';
}

/**
 * The modules' background jobs (Journal: today's file, the evening state,
 * the close-the-day pop-up), then today's dated items for the clock ring,
 * next-up and reminders.
 */
async function runBackground(): Promise<void> {
  for (const job of loaded.modules.flatMap((m) => m.background)) {
    try {
      await job(pageCtx);
    } catch (error) {
      report(error); // an extra: say so, keep the app running
    }
  }
  if (vault.today) vault.items = await pageCtx.between(vault.today, vault.today).catch(() => []);
}

/** After a command: reload the journal files it touched that are on screen. */
async function changed(paths: string[]): Promise<void> {
  let any = false;
  for (const path of paths) {
    const place = placeOfPath(path);
    if (!place) continue;
    any = true;
    if (vault.days[place] || place === vault.today) await loadDay(storage, place);
    else if (vault.pages[place]) await loadPage(storage, place);
  }
  if (any) {
    vault.version++;
    await runBackground();
  }
}

/** Turns to the new day and loads it. Runs again when the day turns (04:00). (The Journal writes the day file.) */
export async function openToday(): Promise<void> {
  const today = journalDate(clock.now, settings.clock);
  if (today === vault.today) return;
  await loadDay(storage, today);
  vault.today = today;
  await runBackground();
  void backupToday(today); // once a day: does nothing when today's zip exists
}

/**
 * The action log: one line per change, one file per device and month
 * (.dashboard/history/2026-11.pc-voqk.jsonl). Every command that changed
 * something lands here; modules add their own actions with ctx.log.
 */
async function writeHistory(command: Command, params: unknown, result: Result): Promise<void> {
  const find = async (place: string, id: string) => findEntry(await readPlace(storage, place), id)?.entry;
  const note = result.log ?? (await command.log?.(params, { result, today: vault.today, find })) ?? { kind: 'other', item: command.title, matters: false };
  await appendHistory(command.name, params, note);
}

async function appendHistory(command: string, params: unknown, log: LogNote): Promise<void> {
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  const line = JSON.stringify({ at: now.toISOString(), by: 'user', command, params, log });
  await storage.append(`.dashboard/history/${month}.${deviceName()}.jsonl`, line + '\n');
}
