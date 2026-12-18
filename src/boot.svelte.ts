import { withoutCopies } from './core/rules/copies';
import { isTauri } from '@tauri-apps/api/core';
import { emitTo, listen } from '@tauri-apps/api/event';
import { entryCommands } from './core/commands/entry';
import { moveCommands } from './core/commands/move';
import { createRegistry, type Command, type Registry, type Result } from './core/commands/registry';
import { readActions, type LogNote } from './core/activity';
import { findEntry, getMeta } from './core/format/doc';
import { tagCommands } from './core/commands/tags';
import { createRoleBoard, withOutside } from './core/roles';
import { between, loggedDays } from './core/dates';
import { loadModules, type CaptureRoute, type LoadedModule, type PageContext } from './core/modules';
import { monthPlace, placeOfPath, readPlace } from './core/places';
import { addDays, journalDate } from './core/rules/time';
import { safetyName } from './core/rules/restore';
import { restoreBackup, undoRestore, usePreviewBackups } from './platform/backups';
import { isClosed } from './core/format/day';
import { queryOf } from './core/search';
import { MODULES } from './modules';
import { coreTools } from './features/tools/tools';
import { settingsJump } from './features/tools/settingsJump.svelte';
import Clock from './features/home/Clock.svelte';
import { getAutostart, notify, openFolder, setAlwaysOnTop, setAutostart } from './platform/native';
import { sampleFiles } from './platform/sample';
import type { Storage } from './platform/storage';
import { memoryStorage } from './platform/storage.memory';
import { tauriStorage } from './platform/storage.tauri';
import { deviceName, pickPlace, places, type Places } from './platform/vault';
import { clock, startClock } from './state/clock.svelte';
import { focusApi, startFocus } from './state/focus.svelte';
import { snoozedFor, startReminders } from './state/reminders.svelte';
import { startPlacement } from './state/placement.svelte';
import { backupFolder, backupToday, deleteEverything, guarded, retryable, retryUnsaved, safety } from './state/safety.svelte';
import { device, intentionFor, loadSettings, setDevice, settings, updateSettings } from './state/settings.svelte';
import { bothOpen, clearLanes, closeModule, dismissPress, noteResult, report, setLaneOf, setOverlayMode, showToast, showUndoable, ui } from './state/ui.svelte';
import { appVersion, undoReport } from './platform/reports';
import { flushUsage, startUsage } from './state/usage.svelte';
import { checkForUpdates, installUpdate, startUpdateChecks, updates } from './state/updates.svelte';
import { setHidden, toggleHidden } from './state/fade.svelte';
import { foldRow, onClickBehind, toggleCompact } from './state/view.svelte';
import { tick } from 'svelte';
import { loadDay, loadPage, vault, watchDays } from './state/vault.svelte';

let registry: Registry | undefined;
let storage: Storage;
/** The same storage without the "Not saved" guard (retries, the view log). */
let plain: Storage;

/** The saved journal folder when it can't be found at start-up (moved or renamed); "" otherwise. */
export const vaultCheck: { missing: string } = $state({ missing: '' });

/** The modules that are switched on, with their pages and rituals. Filled by `start`. */
export const loaded: { modules: LoadedModule[]; refused: string[] } = $state({ modules: [], refused: [] });

/** Where modules help each other: the roles (foundation B3, core/roles.ts). Asked each time, so it follows
 *  the modules that are on and the "Used for…" choices in Settings. */
const board = createRoleBoard(
  () => loaded.modules.map((m) => ({ id: m.def.id, name: m.def.name, colour: m.def.colour ?? 'var(--accent-sky)', fills: m.fills })),
  () => settings.roles,
);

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
 * The side of Home a panel covers (docs/foundation.md): a panel always sits
 * on one side and covers that column: its module's widget side (the Calendar
 * right), or the left. Centre tools (Search, Capture) cover nothing.
 */
export function panelSide(panel: { module: string; page: string } | null): 'left' | 'right' | null {
  if (!panel) return null;
  const found = findPage(panel.module, panel.page);
  if (!found) return null;
  if (found.page.place === 'centre') return null;
  if (found.page.frame !== 'own') return 'left';
  return found.module.widgets.length ? pageCtx.sideOf(found.module.def.id) : 'left';
}
// Home's lanes (state/ui.svelte.ts): a peek goes to its module's side, a panel to the side it covers.
setLaneOf((what) => ('quick' in what ? pageCtx.sideOf(what.quick.split(':')[0]) : (panelSide(what.panel) ?? 'left')));

/**
 * Where the open page is (peek, panel or full page), as module + panel page id.
 * With two lanes open, `of` says which module's (the level control asking).
 */
function openPage(of?: string): { module: string; page: string; date?: string } | undefined {
  if (ui.book) {
    const module = loaded.modules.find((m) => m.def.id === ui.book!.module) ?? loaded.modules.find((m) => m.pages.some((p) => p.full && p.id === ui.book!.page));
    return module && { module: module.def.id, page: ui.book.page, date: ui.book.date };
  }
  const lanes = [ui.lanes[ui.recent], ui.lanes[ui.recent === 'left' ? 'right' : 'left']];
  const lane = (of && lanes.find((l) => l.panel?.module === of || l.quick?.split(':')[0] === of)) || lanes[0];
  if (lane.panel) return { module: lane.panel.module, page: lane.panel.page, date: lane.panel.date };
  if (lane.quick) {
    const [module, id] = lane.quick.split(':');
    const peek = loaded.modules.find((m) => m.def.id === module)?.peeks.find((p) => p.id === id);
    return peek && { module, page: peek.panel };
  }
  return undefined;
}

/** The same page at another level: its peek page, its panel, or its full page (or the one it points to). */
function levelTarget(level: 1 | 2 | 3, of?: string): { level: 1 | 2 | 3; module: string; page: string; date?: string } | undefined {
  const at = openPage(of);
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

/** Opens a module page straight on its full page (Compact on the main monitor: the menu goes to
 *  full pages, Chiesa 2 Dec). False when the page has none (it then opens as usual). */
export function openFullPage(moduleId: string, pageId: string): boolean {
  const module = loaded.modules.find((m) => m.pages.some((p) => p.id === pageId) && (m.def.id === moduleId || m.def.menu === moduleId));
  const page = module?.pages.find((p) => p.id === pageId);
  if (!module || !page) return false;
  const full = page.full ? page : module.pages.find((p) => p.id === page.fullPage && p.full);
  if (!full) return false;
  pageCtx.openFull(full.id, undefined, undefined, module.def.id);
  return true;
}

/** Compact (Chiesa 2 Dec 22.49): a sheet that opens (from the pill, Search, a card) shows as
 *  its full page instead, and closing that comes back to Compact (no sheet to step back to).
 *  False when the sheet's page has no full page. */
export function sheetToFull(): boolean {
  for (const side of [ui.recent, ui.recent === 'left' ? 'right' : 'left'] as const) {
    const lane = ui.lanes[side];
    const module = lane.panel?.module ?? lane.quick?.split(':')[0];
    if (!module || module === 'focus') continue; // Focus keeps its sheet and panel in Compact
    const target = levelTarget(3, module);
    if (!target) return false;
    pageCtx.openFull(target.page, target.date, undefined, target.module);
    if (ui.book) ui.book = { ...ui.book, back: undefined };
    return true;
  }
  return false;
}

/**
 * Moving between levels (peek ⇄ panel ⇄ full page): the open frame grows or
 * shrinks into the next one (a view transition; frames of one module share the
 * name `level-<module>`). Off with Reduce motion, or where the browser has none.
 */
let morphRunning: { skipTransition(): void } | null = null;
/** A press while a level is still growing or shrinking lands on the page itself (the browser lays the
 *  animation's picture over everything), not on what you see. It finishes the animation at once and
 *  says so, so the press is not taken as a press on empty space (3 Dec: quick clicks closed the
 *  Focus card). */
export function pressDuringMorph(): boolean {
  if (!morphRunning) return false;
  morphRunning.skipTransition();
  morphRunning = null;
  return true;
}

export function morph(change: () => void): void {
  type Transition = { ready: Promise<void>; finished: Promise<void>; skipTransition(): void };
  const doc = document as Document & { startViewTransition?: (update: () => Promise<void>) => Transition };
  if (device.reduceMotion || !doc.startViewTransition) return change();
  const t = doc.startViewTransition(async () => {
    change();
    await tick();
  });
  // A skipped animation (another one running, two frames briefly sharing a name) is not an
  // error: the change itself has happened, only the morph is left out.
  t.ready.catch(() => {});
  morphRunning = t;
  t.finished.catch(() => {}).finally(() => { if (morphRunning === t) morphRunning = null; });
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
  openSettings(section) {
    settingsJump.to = section;
    pageCtx.open('tools', 'settings');
  },
  open(module, page, date) {
    const found = findPage(module, page);
    if (!found) return; // its module is switched off
    if (found.page.place === 'centre') {
      ui.tool = { module: found.module.def.id, page }; // over the middle, the lanes stay
      ui.menuOpen = false;
      ui.shelf = null;
      return;
    }
    ui.tool = null;
    ui.book = null;
    // Always the page's own module (Focus, not the "tools" shelf it joins), so the level control finds it.
    ui.panel = { module: found.module.def.id, page, date: date && date !== vault.today ? date : undefined };
    ui.ritual = null; // (the panel took its lane; the other lane stays open)
    ui.menuOpen = false;
    ui.shelf = null;
  },
  close(module) {
    if (ui.book?.ritual) ui.book = { ...ui.book, ritual: undefined }; // back to the Book's own page
    if (module) closeModule(module);
    else if (ui.tool) ui.tool = null;
    else ui.panel = null;
    ui.ritual = null;
  },
  /** The month's focus (Month page, Start the month) shows two days in three; the other intentions take the third. */
  intentionFor(date) {
    const month = vault.pages[monthPlace(date.slice(0, 7))];
    const focus = month ? getMeta(month, 'focus') : '';
    const day = Math.floor(new Date(`${date}T12:00:00`).getTime() / 86_400_000);
    return focus && (day % 3 !== 0 || settings.intentions.length <= 1) ? focus : intentionFor(date);
  },
  get version() {
    return vault.version;
  },
  page: (place) => vault.pages[place],
  async ensurePage(place) {
    if (!vault.pages[place]) await loadPage(storage, place);
  },
  between: (from, to, options = {}) => between([board.roles('things-on-date')], from, to).then((all) => withOutside(all, options.outside)),
  loggedDays: (from, to) => loggedDays(storage, from, to),
  openDay(date) {
    if (pageCtx.linked.pick(date)) return;
    const day = board.role('day-page');
    if (day) day.open(date);
    else board.role('calendar-view')?.open(date);
  },
  openFull(page, date, ritual, module) {
    ui.tool = null;
    const back = ui.book?.back ?? clearLanes(); // Esc on the full page brings these back
    ui.book = { page, date: date && date !== vault.today ? date : undefined, ritual, module, back };
    ui.ritual = null;
    ui.menuOpen = false;
    ui.shelf = null;
  },
  level: {
    get current() {
      return ui.book ? 3 : ui.panel ? 2 : ui.quick ? 1 : 0;
    },
    // Compact opens pages full only (sheets would turn straight back into the full page), so no ‹ Smaller there.
    can: (level, of) => { const t = levelTarget(level, of); return !!t && !(ui.view === 'compact' && level < 3 && t.module !== 'focus'); }, // Focus keeps its smaller levels
    go(level, of) {
      const target = levelTarget(level, of);
      if (!target) return;
      morph(() => {
        if (target.level === 1) {
          ui.book = null;
          ui.quick = `${target.module}:${target.page}`; // takes its panel's lane
        } else if (target.level === 2) pageCtx.open(target.module, target.page, target.date);
        else pageCtx.openFull(target.page, target.date, undefined, target.module);
      });
    },
  },
  MainClock: Clock,
  sideOf(module) {
    const widget = loaded.modules.find((m) => m.def.id === module)?.widgets[0];
    return widget ? (device.widgetSides[widget.id] ?? widget.side) : 'left';
  },
  ritual(id, options = {}) {
    ui.ritual = { id, ...options };
    clearLanes();
    ui.tool = null;
    ui.menuOpen = false;
    ui.shelf = null;
  },
  search(text, options = {}) {
    return board.roles('search-results').find(queryOf(text, vault.today, options.archived));
  },
  openHit(hit, full = false) {
    if (hit.open) {
      ui.tool = null;
      hit.open();
      return;
    }
    // Its own module opens it (the Journal: its small sheet with the line marked, or the full page).
    const before = ui.book;
    ui.tool = null;
    if (!board.roles('search-results').open(hit, full)) return;
    // A full page it opened marks the line too.
    if (ui.book && ui.book !== before && hit.entry.id && !hit.archived) ui.book = { ...ui.book, highlight: hit.entry.id };
  },
  toggleOverlay() {
    setOverlayMode(!ui.overlay);
  },
  focus: focusApi,
  get view() {
    return ui;
  },
  addLine(open) {
    ui.adding = open;
  },
  alert(on) {
    if (ui.alert !== on) ui.alert = on;
  },
  peek(module, page, date, highlight) {
    const m = loaded.modules.find((x) => x.def.id === module);
    const first = m?.peeks[0];
    if (!first) return;
    const last = ui.lastPeek[module];
    const key = page ? `${module}:${page}` : last && m.peeks.some((p) => `${module}:${p.id}` === last) ? last : `${module}:${first.id}`;
    ui.sheetDay = { ...ui.sheetDay, [module]: date && date !== vault.today ? date : undefined };
    ui.sheetHighlight = highlight ?? null;
    morph(() => (ui.quick = key));
  },
  linked: {
    get day() {
      return ui.linked && bothOpen() ? ui.day : null;
    },
    get on() {
      return ui.linked;
    },
    get applies() {
      return bothOpen();
    },
    pick(date) {
      if (!ui.linked || !bothOpen()) return false;
      ui.day = date === vault.today ? null : date;
      // A panel open on either side follows too (the Journal's Day panel, the Calendar's month).
      for (const side of ['left', 'right'] as const) {
        const panel = ui.lanes[side].panel;
        if (panel) ui.lanes[side].panel = { ...panel, date: ui.day ?? undefined };
      }
      return true;
    },
    toggle() {
      ui.linked = !ui.linked;
      ui.day = null;
    },
  },
  role: (role) => board.role(role),
  roles: (role) => board.roles(role),
  fillers: (role) => board.fillers(role),
  routeCapture: (text, options = {}) => board.roles('capture-into')(text, { ...options, today: vault.today }),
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
    backupNow: async () => {
      // Today's zip is made again from the journal as it is now, and says so (08 step 33, 14 Dec).
      if (await backupToday(vault.today, true)) showToast('Backup saved');
    },
    // Restore from a backup (spec 2026-12-14): Rust makes the copy of now, checks, replaces,
    // and changes nothing if a step fails. Undo restores from that copy the same way.
    updates,
    checkForUpdates,
    restartToUpdate,
    restoreBackup: async (name, day, label) => {
      let done;
      try {
        done = await restoreBackup(name, day, safetyName(new Date()));
      } catch (error) {
        return String(error).replace(/^Error: /, '');
      }
      if (!done) {
        showToast('Same as now.'); // nothing differed: no copy, no Undo
        return '';
      }
      await reloadVault();
      dispatchEvent(new Event('journal-restored')); // the Restore page compares again
      const restored = done;
      // Undo puts back only what the restore changed, and refuses if any of it changed since.
      showUndoable(`Restored · ${label}`, async () => {
        await undoRestore(restored, safetyName(new Date()));
        await reloadVault();
        dispatchEvent(new Event('journal-restored'));
      });
      return '';
    },
    // Another journal folder (Settings → Files and safety): remembered, then the app restarts with it.
    async changeVault() {
      await flushUsage(); // into the folder it happened in, before Rust switches to the new one
      if (await pickPlace('vault')) location.reload();
    },
    deleteAll: async () => {
      await flushUsage();
      await deleteEverything(new Date());
    },
    openFolder(which) {
      void openFolder(which).catch((error) => showToast(String(error)));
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

/** What the dashboard shows right now, in words (for reports). */
function onScreen(): string {
  const side = (s: 'left' | 'right') => ui.lanes[s].panel ? `${ui.lanes[s].panel!.module}:${ui.lanes[s].panel!.page} panel` : ui.lanes[s].quick ? `${ui.lanes[s].quick} peek` : null;
  const parts = [
    ui.book ? `full page ${ui.book.module ?? 'journal'}:${ui.book.page}${ui.book.ritual ? ` (${ui.book.ritual})` : ''}` : 'Home',
    side('left') && `left: ${side('left')}`,
    side('right') && `right: ${side('right')}`,
    ui.tool && `tool: ${ui.tool.module}:${ui.tool.page}`,
    ui.ritual && `ritual: ${ui.ritual.id}`,
    focusApi.state.phase !== 'idle' && `focus: ${focusApi.state.phase}`,
    ui.menuOpen && 'menu open',
    ui.view === 'compact' && (ui.autoCompact ? 'compact (from clicks behind)' : 'compact'),
    ui.overlay && 'overlay on',
  ];
  return parts.filter(Boolean).join(', ');
}

async function bootSteps(): Promise<void> {
  void startPlacement(); // the Monitor key (Ctrl+Alt+M)
  if (isTauri()) {
    const found = await places();
    const folder = found.vault;
    void listen('toggle-overlay', () => setOverlayMode(!ui.overlay)); // from the tray menu
    // Hidden (foundation B5.8): Rust owns the toggle (Hide key, tray, Ctrl+Alt+H, closing the window).
    void listen<boolean>('hidden-changed', ({ payload }) => setHidden(payload));
    void listen('open-settings', () => pageCtx.open('tools', 'settings')); // tray → Settings…
    // Ctrl+Alt+C from any app: Compact ⇄ Full. Hidden: it shows the dashboard first, as it was.
    void listen('toggle-compact', () => (ui.hidden ? void toggleHidden() : toggleCompact()));
    // Overlay: a click went to the app behind (core/rules/view.ts): two of them step into Compact for a moment.
    void listen('clicked-through', () => {
      // Fold Compact's row and close what's open first: a click that closed something never counts.
      const closed = foldRow() || dismissPress(undefined, undefined, undefined, true) > 0; // the app behind: the Focus card closes too
      onClickBehind(closed);
    });
    // The small Capture window (Ctrl+Alt+.) only draws the box. It asks here
    // where a line would go (the modules decide), and sends it here to be
    // written (with Undo in the toast).
    void listen('capture-hello', () => void emitTo('capture', 'capture-context', { today: vault.today || journalDate(new Date(), settings.clock), tags: settings.tags }));
    // The Report box (Ctrl+Alt+/) asks what is on screen, so each report says where it happened.
    void listen('report-hello', () => void emitTo('report', 'report-context', { screen: onScreen() }));
    void listen<{ open: number; list: string; head: string }>('report-saved', ({ payload }) =>
      showUndoable(
        `Report saved · ${payload.open} open`,
        async () => void (await undoReport(payload.head)),
        // Open shows the report list in the app (report 27 Nov), not the Markdown file.
        { label: 'Open', run: () => pageCtx.open('tools', 'reports') },
        'Report saved', // "2 open" is out of date once it's undone (08, 14 Dec)
      ),
    );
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
    // Moved or renamed while the app was closed: ask where it is now. Starting anyway would quietly
    // make a new, empty journal at the old path (write_text creates missing folders).
    if (!found.vaultExists) {
      vaultCheck.missing = folder;
      ui.stage = 'vault';
      return;
    }
    use(found);
    await start(tauriStorage());
  } else {
    // Plain browser: pretend files, with a sample day.
    const memory = memoryStorage(sampleFiles(journalDate(new Date())));
    // The browser preview only: lets the visual checks read what the app wrote.
    if (import.meta.env.DEV) (window as unknown as { __files: Map<string, string> }).__files = memory.files;
    // …and set up the red "Not saved" chip (scenes not-saved, not-saved-changed).
    if (import.meta.env.DEV) (window as unknown as { __safety: typeof safety }).__safety = safety;
    const today = journalDate(new Date());
    usePreviewBackups(memory, today, addDays(today, -1)); // Settings → Restore… has something to show
    await start(memory);
  }
}

function use(found: Places): void {
  safety.vault = found.vault ?? '';
  safety.backupFolder = found.backups ?? '';
}

/** First launch: called by the "Choose folder" button. */
let choosing = false;
export async function chooseVault(): Promise<void> {
  if (choosing) return; // a double click opens one picker and starts once
  choosing = true;
  const found = await pickPlace('vault').finally(() => (choosing = false));
  if (!found?.vault) return;
  use(found);
  try {
    await start(tauriStorage());
  } catch (error) {
    report(error);
    ui.stage = 'failed';
  }
}

async function start(chosen: Storage): Promise<void> {
  // Failed writes are kept and tried again every 30 s (the red "Not saved" chip).
  storage = guarded(chosen);
  plain = chosen;
  setInterval(() => {
    if (retryable()) void retryUnsaved(chosen);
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
  const modules = loadModules(MODULES, settings.modules, {
    storage, registry, ctx: pageCtx,
    // Written for a newer roles contract (B3.4): not loaded, noted in the action log.
    refused: (def) => {
      loaded.refused.push(def.id);
      pageCtx.log('module.refused', { kind: 'other', item: def.name, detail: `contract ${def.contract}`, matters: false });
    },
  });
  // The core's Tools entry (Capture, Search, Settings) sits among them, after the first two.
  loaded.modules = [...modules.slice(0, 2), coreTools(pageCtx), ...modules.slice(2)];

  ui.starting = "opening today's page";
  await openToday();
  startClock();
  startReminders();
  void setAlwaysOnTop(device.alwaysOnTop);
  startFocus({
    // Asked each time: the Journal may be off (then only the action log keeps it).
    // A session with a task: its line goes under the task, in the module the task came from ("today's tasks");
    // without one, at the end of the day ("the day page"). Neither there: only the action log keeps it.
    get note() {
      const tasks = board.fillers('todays-tasks');
      const day = board.role('day-page');
      if (!tasks.length && !day) return undefined;
      return {
        async under(item: { date: string; id?: string; module?: string }, text: string, id: string) {
          const owner = item.id ? tasks.find((t) => t.module === item.module) ?? (item.module ? undefined : tasks[0]) : undefined;
          if (owner && item.id) {
            await owner.impl.noteUnder({ date: item.date, id: item.id }, text, id);
            return { module: owner.module, under: true };
          }
          if (!day) return undefined;
          await day.addLine(item.date, text, id);
          return { module: day.module, under: false };
        },
        async edit(item: { date: string; id: string; module?: string; under?: boolean }, text: string) {
          if (item.under) {
            const owner = tasks.find((t) => t.module === item.module) ?? (item.module ? undefined : tasks[0]);
            if (owner) return void (await owner.impl.editNote(item, text));
          } else if (day && (!item.module || day.module === item.module)) return void (await day.editLine(item.date, item.id, text));
          return 'missing' as const;
        },
      };
    },
    log: (action, note) => pageCtx.log(action, note),
    today: () => vault.today,
    // Time is up: show Focus (its done card), unless the Book or a ritual is on screen.
    onFinished: () => {
      if (!ui.book && !ui.ritual) board.role('timer')?.show();
    },
  });
  watchDays(storage, () => void runBackground());
  setInterval(() => void runBackground(), 15_000);
  ui.stage = 'ready';
  // The view log (what was on screen; spec 2026-12-13): the plain storage, so a failed write never shows.
  startUsage(chosen, await appVersion().catch(() => 'unknown'));
  // Auto-update: a newer version waits downloaded; Restart makes a backup first (spec 2026-12-14).
  startUpdateChecks((version) => showToast(`Version ${version} is ready`, undefined, { label: 'Restart', run: () => void restartToUpdate() }));
}

/**
 * The modules' background jobs (Journal: today's file, the evening state,
 * the close-the-day pop-up), then today's dated items for the clock ring,
 * next-up and reminders.
 */
/** Restart to update: today's backup made again from the journal as it is now, the logs written, then the installer. */
async function restartToUpdate(): Promise<void> {
  await installUpdate(async () => {
    // The installer ends the app: nothing waiting to be saved may be lost, and the backup must be fresh.
    if (safety.unsaved.length) await retryUnsaved(plain);
    if (safety.unsaved.length) throw new Error("some changes aren't saved yet (see the Not saved chip)");
    for (let i = 0; i < 20 && safety.backup.busy; i++) await new Promise((r) => setTimeout(r, 250)); // a daily backup still running
    if (!(await backupToday(vault.today, true))) throw new Error(safety.backup.error || "the backup didn't finish");
    await flushUsage();
  });
}

/** Reads every day and page on screen again (after a restore), then refreshes like any change. */
async function reloadVault(): Promise<void> {
  for (const date of Object.keys(vault.days)) await loadDay(storage, date);
  for (const place of Object.keys(vault.pages)) await loadPage(storage, place);
  vault.version++;
  await runBackground();
}

async function runBackground(): Promise<void> {
  for (const job of loaded.modules.flatMap((m) => m.background)) {
    try {
      await job(pageCtx);
    } catch (error) {
      report(error); // an extra: say so, keep the app running
    }
  }
  // Outside calendars' events too (the clock ring draws those shown on Home); reminders skip them unless
  // Settings → Calendar → Remind me is on (1.8.0); a journal copy of one shows once (core/rules/copies).
  if (vault.today) vault.items = withoutCopies(await pageCtx.between(vault.today, vault.today, { outside: true }).catch(() => []));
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
  const today = journalDate(clock.now, settings.clock, (date) => Boolean(vault.days[date] && isClosed(vault.days[date])));
  if (today === vault.today) return;
  await loadDay(storage, today);
  await loadPage(storage, monthPlace(today.slice(0, 7))).catch(() => {});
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

// The app wires itself together at start (boot sets the lane rule in ui, modules
// register once). Swapping one of these in place while running would leave the
// halves pointing at different copies, so a change here reloads the page instead.
import.meta.hot?.accept(() => location.reload());
