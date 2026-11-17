// Modules: every item in the Home menu is one. A module lives in
// src/modules/<id>/ and may only use the `api` object it is handed
// (12-architecture.md §13 and §15). It never imports another module.

import type { Component } from 'svelte';
import type { Storage } from '../platform/storage';
import type { Doc } from './format/doc';
import type { DevicePrefs, Settings, Tag } from './model';
import type { DayClock } from './rules/time';
import { safePath } from '../platform/storage';
import type { Command, Registry } from './commands/registry';
import type { SearchHit, SearchSource } from './search';
import type { FocusMode, FocusState, FocusTask } from './rules/focus';

/**
 * What a page or ritual on screen gets from the app. Reading through it is
 * live: the page redraws when a day file changes.
 */
export interface PageContext {
  /** The journal date of today. */
  readonly today: string;
  readonly now: Date;
  readonly tags: Tag[];
  readonly clock: DayClock;
  /** A day as currently on disk (after `ensureDay`). */
  day(date: string): Doc | undefined;
  /** Loads a day so `day(date)` has it. Does not create the file. */
  ensureDay(date: string): Promise<void>;
  run(name: string, params?: unknown): Promise<void>;
  /** Opens a page (of any module) in the Panel. */
  open(module: string, page: string, date?: string): void;
  /** Closes the Panel or ritual. */
  close(): void;
  /** The intention shown on a date (they take turns). */
  intentionFor(date: string): string;
  /** Goes up by one whenever a journal file changes: read it in an $effect to refetch. */
  readonly version: number;
  /** Any journal page by place ("month:2026-11", "future", …; see core/places.ts), after `ensurePage`. */
  page(place: string): Doc | undefined;
  ensurePage(place: string): Promise<void>;
  /** The date spine: everything every module has on these dates. */
  between(from: string, to: string): Promise<DateItem[]>;
  /** Lines written per day (calendar dots). */
  loggedDays(from: string, to: string): Promise<Record<string, number>>;
  /** Opens a page of the Journal as the Full page (the Book). */
  openFull(page: string, date?: string, ritual?: string): void;
  /** Opens a ritual (Close the day, Month start…). */
  ritual(id: string, options?: { date?: string; dates?: string[] }): void;
  /** Search every module's lines ("vitamin"). Empty text = no hits. */
  search(text: string, options?: { archived?: boolean }): Promise<SearchHit[]>;
  /** Opens where a hit lives as the Full page, with its line highlighted. */
  openHit(hit: SearchHit): void;
  /** Overlay mode on or off (transparent, clicks pass through). */
  toggleOverlay(): void;
  /** The Focus timer (state/focus.svelte.ts): read it, or act on it. */
  readonly focus: FocusApi;
  /** Settings: the shared file, this PC's choices, backups and folders. */
  readonly prefs: PrefsApi;
}

export interface PrefsApi {
  /** .dashboard/settings.json (every device). */
  readonly shared: Settings;
  update(change: (settings: Settings) => void): Promise<void>;
  /** This PC only. */
  readonly device: DevicePrefs;
  setDevice(patch: Partial<DevicePrefs>): void;
  /** The journal folder ("" in a plain browser). */
  readonly vault: string;
  readonly backup: { folder: string; last: string | null; busy: boolean; error: string };
  backupNow(): Promise<void>;
  openFolder(which: 'vault' | 'backups' | 'logs'): void;
  /** Start with Windows (read from Windows itself). */
  getAutostart(): Promise<boolean>;
  setAutostart(on: boolean): Promise<void>;
}

/** What pages see of the Focus timer. Times are milliseconds since 1970. */
export interface FocusApi {
  readonly state: FocusState;
  /** Milliseconds left (Pomodoro, Timer, break) or gone (Stopwatch), right now. */
  readonly shown: number;
  start(options: { mode: FocusMode; minutes: number; task?: FocusTask }): void;
  pause(): void;
  resume(): void;
  /** Stops now; a Stopwatch (or a session that ran at least a minute) is written to the log. */
  stop(): void;
  addMinutes(minutes: number): void;
  startBreak(): void;
  /** One more session on the same task. */
  again(): void;
  /** Closes the done card. */
  dismiss(): void;
  /** Changes the minutes written for a stopped stopwatch. */
  editLogged(minutes: number): void;
}

export interface PageProps {
  ctx: PageContext;
  /** The date the page shows; missing = today. */
  date?: string;
}

/** One entry of a module's sub-menu. */
export interface Page {
  id: string;
  name: string;
  /** Name of an icon in ui/Icon.svelte. */
  icon: string;
  /** What the Panel shows for this page. Missing = not built yet. */
  panel?: Component<PageProps>;
  /**
   * "panel" (default): shown inside the 680 × 770 Panel with its tabs.
   * "own": the page draws its own container (the Calendar's small glass panel).
   */
  frame?: 'panel' | 'own';
  /**
   * The Full page (the Book, level 3): the left and right page. Its root
   * element uses `display: contents` with two children, `.left` and `.right`.
   */
  full?: Component<PageProps>;
  /** The widget in the Book's right column while this page is open. */
  widget?: Component<PageProps>;
}

export interface RitualProps {
  ctx: PageContext;
  date?: string;
  dates?: string[];
}

/** Something that opens by itself at a moment (Close the day, Month start). */
export interface Ritual {
  id: string;
  name: string;
  panel: Component<RitualProps>;
}

/** Something a module has on a date; this is how modules meet (the date spine). */
export interface DateItem {
  date: string;
  /** "15.00"; none = all day. */
  time?: string;
  end?: string;
  title: string;
  kind: 'event' | 'task' | 'due' | 'info';
  /** Which module it comes from ("journal" for day files). */
  module: string;
  tag?: string;
  /** Minutes before, for reminders. */
  remind?: number;
  /** The line's id, when it is a journal line. */
  id?: string;
}
export type DateSource = (from: string, to: string) => Promise<DateItem[]>;

export interface ModuleApi {
  pages: { add(page: Page): void };
  commands: { add(command: Command): void; run(name: string, params?: unknown): Promise<unknown> };
  /** Files inside the module's own vault folder only. */
  files: Storage;
  dates: { provide(source: DateSource): void };
  rituals: { add(ritual: Ritual): void };
  search: { provide(source: SearchSource): void };
}

export interface ModuleDef {
  id: string;
  name: string;
  icon: string;
  /** The module's folder in the vault, e.g. "Journal". */
  folder: string;
  /** Which side of Home its diamond sits on in the menu. Missing = they take turns. */
  side?: 'left' | 'right';
  setup(api: ModuleApi): void;
}

/** Only here so a module file reads nicely and gets type checking. */
export function defineModule(def: ModuleDef): ModuleDef {
  return def;
}

export interface LoadedModule {
  def: ModuleDef;
  pages: Page[];
  dateSources: DateSource[];
  rituals: Ritual[];
  searchSources: SearchSource[];
}

/** A view of the vault that can only see one folder. */
function folderStorage(storage: Storage, folder: string): Storage {
  const inside = (path: string) => `${folder}/${safePath(path)}`;
  return {
    read: (path) => storage.read(inside(path)),
    write: (path, text) => storage.write(inside(path), text),
    append: (path, text) => storage.append(inside(path), text),
    modified: (path) => storage.modified(inside(path)),
    list: (path) => storage.list(inside(path)),
  };
}

/** Runs `setup` for every module that is switched on. */
export function loadModules(
  defs: ModuleDef[],
  enabled: Record<string, boolean>,
  services: { storage: Storage; registry: Registry },
): LoadedModule[] {
  return defs
    .filter((def) => enabled[def.id] !== false)
    .map((def) => {
      const loaded: LoadedModule = { def, pages: [], dateSources: [], rituals: [], searchSources: [] };
      def.setup({
        pages: { add: (page) => loaded.pages.push(page) },
        commands: {
          add: (command) => services.registry.add(command),
          run: (name, params) => services.registry.run(name, params),
        },
        files: folderStorage(services.storage, def.folder),
        dates: { provide: (source) => loaded.dateSources.push(source) },
        rituals: { add: (ritual) => loaded.rituals.push(ritual) },
        search: { provide: (source) => loaded.searchSources.push(source) },
      });
      return loaded;
    });
}
