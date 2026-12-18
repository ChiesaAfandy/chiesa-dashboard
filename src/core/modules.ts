// Modules: every item in the Home menu is one. A module lives in
// src/modules/<id>/ and may only use the `api` object it is handed
// (12-architecture.md §13 and §15). It never imports another module.

import type { Action, LogNote } from './activity';
import type { Component } from 'svelte';
import type { Storage } from '../platform/storage';
import type { Doc } from './format/doc';
import type { DevicePrefs, Settings, Tag } from './model';
import type { DayClock } from './rules/time';
import { safePath } from '../platform/storage';
import type { Command, Registry } from './commands/registry';
import type { ActionDef } from './commandList';
import type { SearchHit, SearchSource } from './search';
import type { FocusMode, FocusState, FocusTask } from './rules/focus';
import type { Mark } from './model';
import { CONTRACT, type Combined, type Fill, type Filled, type Filler, type ManyRole, type OneRole, type RoleName, type Roles, type Source } from './roles';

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
  /** Is this page there (its module switched on)? */
  has(module: string, page: string): boolean;
  /** Opens Settings at one section (its card's title: "Calendar"). Optional (contract 2): a module checks it's there. */
  openSettings?(section: string): void;
  /** Opens a page (of any module) in the Panel. Does nothing when its module is off. */
  open(module: string, page: string, date?: string): void;
  /**
   * "Open a day" (foundation B1.0, A4: one way everywhere): the other side follows it when both are
   * open and linked; otherwise the Journal's Day panel on that date; with the Journal off,
   * the Calendar's Month on that date.
   */
  openDay(date: string): void;
  /** Closes the Panel or ritual. */
  /** Closes the panel (that module's, when named: with two open, the right one), or the ritual. */
  close(module?: string): void;
  /** The intention shown on a date (they take turns). */
  intentionFor(date: string): string;
  /** Goes up by one whenever a journal file changes: read it in an $effect to refetch. */
  readonly version: number;
  /** Any journal page by place ("month:2026-11", "future", …; see core/places.ts), after `ensurePage`. */
  page(place: string): Doc | undefined;
  ensurePage(place: string): Promise<void>;
  /** The date spine: everything every module has on these dates. Outside calendars' events only with `{ outside: true }` (the Calendar, the clock ring). */
  between(from: string, to: string, options?: { outside?: boolean }): Promise<DateItem[]>;
  /** Lines written per day (calendar dots). */
  loggedDays(from: string, to: string): Promise<Record<string, number>>;
  /** Opens a page of the Journal as the Full page (the Book). */
  openFull(page: string, date?: string, ritual?: string, module?: string): void;
  /**
   * The level control (Figma 128): what is open now (peek 1, panel 2, full
   * page 3), whether a level exists for it, and going there with the same page.
   */
  level: { readonly current: 0 | 1 | 2 | 3; can(level: 1 | 2 | 3, module?: string): boolean; go(level: 1 | 2 | 3, module?: string): void };
  /** The main clock (core), for a module's full page to show it big. */
  MainClock: Component<{ size?: number }>;
  /** Which side of Home a module's widget is on (Settings → Home layout). */
  sideOf(module: string): 'left' | 'right';
  /** Opens a ritual (Close the day, Month start…). */
  ritual(id: string, options?: { date?: string; dates?: string[] }): void;
  /** Search every module's lines ("vitamin"). Empty text = no hits. */
  search(text: string, options?: { archived?: boolean }): Promise<SearchHit[]>;
  /** Opens where a hit lives as the Full page, with its line highlighted. */
  /** Opens a Search result: in the small sheet (default), or the full page (`full`, Shift+Enter). */
  openHit(hit: SearchHit, full?: boolean): void;
  /** Overlay mode on or off (transparent, clicks pass through). */
  toggleOverlay(): void;
  /** The Focus timer (state/focus.svelte.ts): read it, or act on it. */
  readonly focus: FocusApi;
  /** Settings: the shared file, this PC's choices, backups and folders. */
  readonly prefs: PrefsApi;
  /** What is open on screen (the core's view state). Pages may read it and change it. */
  readonly view: ViewState;
  /** Opens a module's small sheet on the page it showed last (its card's "Open ›"); `page` picks one,
   *  `date` the day it shows (not today), `highlight` a line to mark (from Search). */
  peek(module: string, page?: string, date?: string, highlight?: string): void;
  /** Opens or closes the add line under the Today card (a light surface: a press outside closes it). */
  addLine(open: boolean): void;
  /** Something is overdue (or not any more): the Home diamond turns red. */
  alert(on: boolean): void;
  /** The day the two Home sides share (Calendar picks Thu 19, the Journal follows). */
  readonly linked: LinkedDay;
  /** A one-at-a-time role (B3): who does this job now, or undefined when nobody does (core/roles.ts). */
  role<K extends OneRole>(role: K): Filled<Roles[K]> | undefined;
  /** A many-at-once role: every module's part, combined by the role's one rule; empty when nobody fills it. */
  roles<K extends ManyRole>(role: K): Combined[K];
  /** Every module filling a role, labelled, in module order (Settings' "Used for…", the timer's note). */
  fillers<K extends RoleName>(role: K): Filler<Roles[K]>[];
  /** Where a captured line goes (asks the modules that take captures); null = nowhere. */
  routeCapture(text: string, options?: { page?: string; date?: string; mark?: Mark }): CaptureRoute | null;
  /** A Windows notification. */
  notify(title: string, body: string): void;
  /** A snoozed reminder for this title: when it comes back (ms), else undefined. */
  snoozedUntil(title: string): number | undefined;
  /** Adds an action to the action log (commands are logged by themselves). */
  log(action: string, note: LogNote): void;
  /** One month of the action log, every device, oldest first (core/activity.ts). */
  actions(month: string): Promise<Action[]>;
}

/** What is open on screen, for modules to READ. Changing it goes through the verbs
 *  (peek, open, openFull, ritual, close, addLine, alert): docs/00-compass.md §4. */
export interface ViewState {
  /** The add line under the Home widget is open. */
  readonly adding: boolean;
  /** The peek (quick view) page that is open, "module:page", or null. */
  readonly quick: string | null;
  readonly panel: null | { module: string; page: string; date?: string };
  /** Each Home side holds one peek or one panel; the two sides are independent (state/ui.svelte.ts).
   *  `quick`/`panel` above read the most recent side, and setting them fills the module's side. */
  readonly lanes: Record<'left' | 'right', { quick: string | null; panel: null | { module: string; page: string; date?: string } }>;
  readonly ritual: null | { id: string; date?: string; dates?: string[] };
  readonly book: null | { page: string; date?: string; ritual?: string; highlight?: string; module?: string };
  readonly menuOpen: boolean;
  /** Full or Compact (core/rules/view.ts). */
  readonly view: 'full' | 'compact';
  readonly shelf: string | null;
  /** Something is overdue: the Home diamond turns red. */
  readonly alert: boolean;
  /** The module Esc closes next: only its Close button shows the Esc key. */
  readonly esc: string | null;
  /** The day each module's small sheet shows when it isn't today (ctx.peek with a date). */
  readonly sheetDay: Record<string, string | undefined>;
  /** A line to mark in the small sheet (opened from Search). */
  readonly sheetHighlight: string | null;
}

/** The day picked on one Home side, followed by the other (the ⇄ mark on the peeks). */
export interface LinkedDay {
  /** The picked day while both sides are open and linked; null = follow today. */
  readonly day: string | null;
  readonly on: boolean;
  /** Both sides are open, so linking means something (the ⇄ mark shows). */
  readonly applies: boolean;
  /** Picks a day for the other side to follow. False when it can't (one side, or unlinked): open the day yourself. */
  pick(date: string): boolean;
  toggle(): void;
}

/** A captured line, routed: what to run, and how to say where it lands. */
export interface CaptureRoute {
  /** The text without its prefix. Empty = nothing to add. */
  body: string;
  /** Where it lands, said like the preview chip: "Today's log · task · Wo". */
  where: string;
  /** The command that adds it, and its params. */
  name: string;
  params: Record<string, unknown>;
}

/** A module's capture router. `page` and `date` are the module's own (the open Book page); null = not mine. */
export type CaptureRouter = (text: string, options: { today: string; page?: string; date?: string; mark?: Mark }) => CaptureRoute | null;

/** A page of the peek (level 1): the small pager under a widget. */
export interface PeekPage {
  id: string;
  name: string;
  /** The Panel page "Open panel ›" goes to. */
  panel: string;
  /** Draws the page's body; `id` is this page's id (one component may draw several). */
  component: Component<{ ctx: PageContext; id: string }>;
  /** The pager's height (default 330). */
  height?: number;
}

/** A module's card on Home (level 0). */
export interface Widget {
  /** "calendar.week": unique, for Settings → Home layout. */
  id: string;
  name: string;
  /** Where it sits unless the user moved it. */
  side: 'left' | 'right';
  component: Component<SlotProps>;
  /** On demand: only on Home while this says so (the Focus card). Missing = always. */
  shown?: () => boolean;
  /** 'clock': sits just above the main clock instead of in its column (the Focus card);
   *  its peek opens above it, so both grow up from the clock. */
  dock?: 'clock';
}

/** Things a module puts on Home or in Settings get only the context. */
export interface SlotProps {
  ctx: PageContext;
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
  /** Restores one day (`day`) or the whole journal from a backup, after a copy of now; the toast has Undo.
   *  `label` names it in the toast ("Sat 13 Dec"). Returns why it failed, or "". */
  restoreBackup(name: string, day: string | null, label: string): Promise<string>;
  /** Auto-update (state/updates.svelte.ts): where it stands, Check now, Restart to update. */
  readonly updates: { status: 'idle' | 'checking' | 'current' | 'ready' | 'failed' | 'installing' | 'notInstalled'; version: string; error: string };
  checkForUpdates(): Promise<void>;
  restartToUpdate(): Promise<void>;
  /** Picks another journal folder; the app restarts with it (nothing is moved or copied). */
  changeVault(): Promise<void>;
  /** "Delete all data": a zip first, then the journal and this PC's settings go; the app restarts. */
  deleteAll(): Promise<void>;
  openFolder(which: 'vault' | 'backups' | 'reports' | 'logs'): void;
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
  /** Idle: makes this the task Focus offers to work on. */
  pick(task: FocusTask): void;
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
  /** "What got done", added to the session's line (empty takes it off). */
  noteLogged(note: string): void;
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
   * Where its panel goes (docs/foundation.md). "side" (default): a lane, on
   * its widget's side (left without one), covering that column. "centre": a
   * tool between the columns (Search, Capture); it takes no lane, so the peeks
   * and panels on both sides stay as they are.
   */
  place?: 'side' | 'centre';
  /**
   * The Full page (the Book, level 3): the left and right page. Its root
   * element uses `display: contents` with two children, `.left` and `.right`.
   */
  full?: Component<PageProps>;
  /**
   * "book" (default): the Full page is the Journal's Book spread.
   * "own": the page draws the whole screen under the top bar (the Calendar's board).
   */
  fullFrame?: 'book' | 'own';
  /** A page without its own full page opens this one instead (the Journal's Timeline → Day). */
  fullPage?: string;
  /** Not on the menu shelf; opened another way (Shortcuts: ?, the right-click menu). */
  offShelf?: boolean;
  /** The widget in the Book's right column while this page is open. */
  widget?: Component<PageProps>;
  /** The big outlined letters behind the Book's left page ("17" on Day). */
  watermark?: (date: string | undefined, today: string) => string;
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
  /** The ritual as one Book spread (Close the day on the Full page). */
  full?: Component<RitualProps>;
  /** Beside the book while the ritual is open (Close the day: "When you close", 1.2.0). */
  side?: Component<RitualProps>;
}

/** Something a module has on a date; this is how modules meet (the date spine). */
/**
 * One suggestion for the chip beside the clock (Home). Read inside a
 * $derived, so it follows the clock and the files.
 */
export interface NextUp {
  /** Lower wins: 10 an event within the hour, 20 a ritual due, 25 a later event, 30 a task, 80 the coming week, 90 "nothing else" (little reminders take its place). */
  rank: number;
  kind: 'event' | 'ritual' | 'task' | 'upcoming' | 'quiet';
  /** "16.00", shown bold first. */
  time?: string;
  /** When it ends (an event): two suggestions whose times overlap are one clash (R12 D16). */
  end?: string;
  text: string;
  /** How many more of the module's own things happen at the same time: the pill says "+1". */
  also?: number;
  /** The small coloured words on the right: "in 3 h 51 min". */
  side?: string;
  /** Faint side words (snoozed). */
  muted?: boolean;
  /** What a click opens. */
  open(): void;
  /** A second click closes what the first opened (3 Dec): is it open now, and how to close it. */
  isOpen?(): boolean;
  close?(): void;
  /** The module whose sheet it opens: a press on the pill keeps that sheet, so its click can close it. */
  module?: string;
  /** From an outside calendar (read-only): left out when it matches one you wrote yourself. */
  outside?: boolean;
  /** Who suggested it (the role board adds it, B3.2). */
  from?: Source;
}
export type NextSource = (ctx: PageContext) => NextUp | null;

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
  /** A ritual moment (Close the day): drawn in ritual purple. */
  ritual?: boolean;
  /** A reminder's nudge (vitamins at 13.00): a moment, not an hour; for the clock and its chip only, never on the Calendar (decided 30 Nov, report 30 Nov 23.57). */
  nudge?: boolean;
  /**
   * From an outside calendar (R12, 1.7.0): read-only, never a journal line. Drawn outlined in
   * its calendar's colour with its mark. `home`: shown on Home right now (Settings → Calendar →
   * Show on Home). `between` leaves these out unless asked ({ outside: true }), so the Journal stays pure.
   */
  outside?: { id: string; name: string; colour: string; mark: string; home: boolean; free?: boolean };
  /** Where (an outside event's LOCATION). */
  place?: string;
  /** Who has it on that date (the role board adds it, B3.2). */
  from?: Source;
}
export type DateSource = (from: string, to: string) => Promise<DateItem[]>;

export interface ModuleApi {
  pages: { add(page: Page): void };
  commands: { add(command: Command): void; run(name: string, params?: unknown): Promise<unknown> };
  /** Its actions for Ctrl+K, right-click and Help (foundation B4.3): anywhere, while it's open, or on an item kind (`ITEM_KINDS`). */
  actions: { add(action: ActionDef): void };
  /** Files inside the module's own vault folder only. */
  files: Storage;
  rituals: { add(ritual: Ritual): void };
  /** The module's card(s) on Home, under the date (level 0: the widget). */
  home: {
    widget(component: Component<SlotProps>, options?: { id?: string; name?: string; side?: 'left' | 'right'; shown?: () => boolean; dock?: 'clock' }): void;
  };
  /** Pages of the peek (level 1). */
  peek: { add(page: PeekPage): void };
  /** The diamond left of Home in the dock (Close the day, Month start…). */
  dock: { reminder(component: Component<SlotProps>): void };
  /** The module's part of Settings. */
  settings: { section(component: Component<SlotProps>): void };
  /** The roles it fills (B3, core/roles.ts): things on a date, what's next, search results, capture,
   *  the calendar view, the day page, the timer… Other modules ask for the role, never for this module. */
  roles: { fill<K extends RoleName>(role: K, impl: Roles[K]): void };
  /** Runs now and then (every 15 s and after every change): background checks. */
  background(job: (ctx: PageContext) => void | Promise<void>): void;
  /** Files outside the module's folder that it owns too (the Journal: "Days"). Full vault paths. */
  vault: Storage;
  /** The page context, for roles and sources that run later (after start). */
  readonly ctx: PageContext;
}

export interface ModuleDef {
  id: string;
  name: string;
  icon: string;
  /** The module's folder in the vault, e.g. "Journal". */
  folder: string;
  /** More top-level folders it owns ("Days"); reached through `api.vault` with full paths. */
  owns?: string[];
  /** Which side of Home its diamond sits on in the menu. Missing = they take turns. */
  side?: 'left' | 'right';
  /** Joins another menu entry's shelf instead of having its own diamond ("tools"). */
  menu?: string;
  /** The roles contract it was written for (B3.4, `CONTRACT` in core/roles.ts); a newer one isn't loaded. */
  contract: number;
  /** Its colour, marking what it adds to a many-at-once role (B3.2): its skin's accent (C3.3). */
  colour?: string;
  /** One line about it in Settings → Modules. */
  note?: string;
  setup(api: ModuleApi): void;
}

/** Only here so a module file reads nicely and gets type checking. */
export function defineModule(def: ModuleDef): ModuleDef {
  return def;
}

export interface LoadedModule {
  def: ModuleDef;
  pages: Page[];
  rituals: Ritual[];
  widgets: Widget[];
  peeks: PeekPage[];
  dockReminders: Component<SlotProps>[];
  settingsSections: Component<SlotProps>[];
  /** The roles it fills (core/roles.ts). */
  fills: Fill[];
  /** Its actions (core/commandList.ts), in the order it added them. */
  actions: ActionDef[];
  background: Array<(ctx: PageContext) => void | Promise<void>>;
}

/** A view of the vault that can only see one folder. */
/** A view of the vault that only sees these top-level folders, with full paths ("Days/2026/…"). */
function ownedStorage(storage: Storage, folders: string[]): Storage {
  const check = (path: string) => {
    const clean = safePath(path);
    if (!folders.some((f) => clean === f || clean.startsWith(`${f}/`))) throw new Error(`Not this module's folder: ${path}`);
    return clean;
  };
  return {
    read: (path) => storage.read(check(path)),
    write: (path, text, base) => storage.write(check(path), text, base),
    seen: (path) => storage.seen?.(check(path)),
    append: (path, text) => storage.append(check(path), text),
    modified: (path) => storage.modified(check(path)),
    list: (path) => storage.list(check(path)),
  };
}

function folderStorage(storage: Storage, folder: string): Storage {
  const inside = (path: string) => `${folder}/${safePath(path)}`;
  return {
    read: (path) => storage.read(inside(path)),
    write: (path, text, base) => storage.write(inside(path), text, base),
    seen: (path) => storage.seen?.(inside(path)),
    append: (path, text) => storage.append(inside(path), text),
    modified: (path) => storage.modified(inside(path)),
    list: (path) => storage.list(inside(path)),
  };
}

/** Runs `setup` for every module that is switched on. A module written for a newer roles contract than
 *  the core's (B3.4) isn't loaded: `refused` hears of it (the action log, Settings' restart notice). */
export function loadModules(
  defs: ModuleDef[],
  enabled: Record<string, boolean>,
  services: { storage: Storage; registry: Registry; ctx?: PageContext; refused?: (def: ModuleDef) => void },
): LoadedModule[] {
  return defs
    .filter((def) => enabled[def.id] !== false)
    .filter((def) => {
      if (def.contract <= CONTRACT) return true;
      services.refused?.(def);
      return false;
    })
    .map((def) => {
      const loaded: LoadedModule = {
        def, pages: [], rituals: [], widgets: [], peeks: [], dockReminders: [], settingsSections: [], fills: [], actions: [], background: [],
      };
      def.setup({
        pages: { add: (page) => loaded.pages.push(page) },
        commands: {
          add: (command) => services.registry.add(command),
          run: (name, params) => services.registry.run(name, params),
        },
        files: folderStorage(services.storage, def.folder),
        rituals: { add: (ritual) => loaded.rituals.push(ritual) },
        home: { widget: (component, o = {}) => loaded.widgets.push({ id: o.id ?? def.id, name: o.name ?? def.name, side: o.side ?? 'left', shown: o.shown, dock: o.dock, component }) },
        peek: { add: (page) => loaded.peeks.push(page) },
        dock: { reminder: (component) => loaded.dockReminders.push(component) },
        settings: { section: (component) => loaded.settingsSections.push(component) },
        roles: { fill: (role, impl) => void loaded.fills.push({ role, impl }) },
        actions: { add: (action) => void loaded.actions.push(action) },
        background: (job) => loaded.background.push(job),
        vault: ownedStorage(services.storage, [def.folder, ...(def.owns ?? [])]),
        get ctx() {
          if (!services.ctx) throw new Error('The page context is not ready yet');
          return services.ctx;
        },
      });
      return loaded;
    });
}
