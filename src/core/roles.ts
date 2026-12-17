// Roles (foundation B3, spec 2026-12-17-roles): how modules help each other without naming each other.
// A role is a job title. A module fills it in its setup (`api.roles.fill`); the core and other modules
// ask for the role (`ctx.role` for one at a time, `ctx.roles` for many at once), never for a module.
// Every role is declared once, here, with its kind, its plain-words name and, for many at once, its one
// rule for combining. Nobody filling a role gives `undefined` (one) or an empty result (many), and the
// asker still works (B3.3).

import type { CaptureRouter, DateItem, NextUp, PageContext } from './modules';
import { searchAll, type SearchHit, type SearchQuery, type SearchSource } from './search';
import type { FocusTask } from './rules/focus';

/** The contract's version (B3.4). A module says which one it was written for; the core refuses a newer one.
 *  Adding a role or an optional field keeps the number; removing or changing what a module uses raises it. */
export const CONTRACT = 1;

/** Who sent an item of a many-at-once role: its module's id, name and colour (B3.2). */
export interface Source {
  module: string;
  name: string;
  colour: string;
}

// ── What each role is filled with ──────────────────────────────────────────

/** The calendar view (the clock opens it). */
export interface CalendarView {
  /** Its main view on today: opens it, or closes it when open (the clock). */
  toggle(): void;
  /** Opens it on that date, or moves it there; never closes (Open a day's last way). */
  open(date: string): void;
  /** What's on now, as a small sheet: opens or closes (the pill's clash). */
  glance?(): void;
  /** What's coming: opens it (the reminder card). */
  list?(): void;
  /** Its main view is open now. */
  readonly isOpen: boolean;
}

/** The day page (Open a day goes there). */
export interface DayPage {
  /** That day (today when none), in the Panel. */
  open(date?: string): void;
  /** A line at the end of that day (the timer's line when the session had no task). */
  addLine(date: string, text: string, id: string): Promise<void>;
  /** Changes such a line. */
  editLine(date: string, id: string, text: string): Promise<void>;
}

/** The timer (its card on Home). */
export interface Timer {
  show(): void;
  toggle(): void;
  readonly open: boolean;
}

/** The outside calendars (temporary: only the core's three Calendar actions use it, until G3 moves them). */
export interface OutsideCalendars {
  readonly count: number;
  refresh(): Promise<void>;
  readonly journalHidden: boolean;
  toggleJournal(): Promise<void>;
}

/** Today's tasks, and a line under the one worked on. */
export interface TodaysTasks {
  /** Today's open Top 3. */
  top(): FocusTask[];
  /** Every open task today. */
  all(): FocusTask[];
  /** Writes a short line under one of its own tasks. */
  noteUnder(item: { date: string; id: string }, text: string, id: string): Promise<void>;
  /** Changes such a line. */
  editNote(item: { date: string; id: string }, text: string): Promise<void>;
}

/** Search results: finding, and opening its own hits (an outside hit opens through its own `open`). */
export interface SearchResults {
  find: SearchSource;
  open?(hit: SearchHit, full: boolean): void;
}

export interface Roles {
  'calendar-view': CalendarView;
  'day-page': DayPage;
  timer: Timer;
  'outside-calendars': OutsideCalendars;
  'things-on-date': (from: string, to: string) => Promise<DateItem[]>;
  'todays-tasks': TodaysTasks;
  'days-closed': (from: string, to: string) => Promise<string[]>;
  'whats-next': (ctx: PageContext) => NextUp | null;
  'search-results': SearchResults;
  'capture-into': CaptureRouter;
  /** Reserved for links (decision 0018, G11): nobody fills it yet. */
  'what-links-here': never;
  /** Reserved for links (decision 0018, G11): nobody fills it yet. */
  'pick-to-link': never;
}
export type RoleName = keyof Roles;

/** What a many-at-once role gives the asker, combined from every module that fills it. */
export interface Combined {
  'things-on-date': (from: string, to: string) => Promise<DateItem[]>;
  'todays-tasks': { top(): FocusTask[]; all(): FocusTask[] };
  'days-closed': (from: string, to: string) => Promise<string[]>;
  'whats-next': (ctx: PageContext) => NextUp[];
  'search-results': { find(query: SearchQuery): Promise<SearchHit[]>; open(hit: SearchHit, full: boolean): boolean };
  'capture-into': CaptureRouter;
  'what-links-here': undefined;
  'pick-to-link': undefined;
}
export type ManyRole = keyof Combined;
export type OneRole = Exclude<RoleName, ManyRole>;

/** One module's filling of a role, labelled. */
export interface Filler<T> extends Source {
  impl: T;
}
/** A one-at-a-time role as the asker gets it: what it gives, plus who fills it. */
export type Filled<T> = T & { readonly module: string; readonly name: string };

// ── The list ───────────────────────────────────────────────────────────────

type Combine<K extends ManyRole> = (fillers: Filler<Roles[K]>[]) => Combined[K];
type RoleInfo =
  | { kind: 'one'; name: string; temporary?: true }
  | { kind: 'many'; name: string; reserved?: true; combine: (fillers: Filler<never>[]) => unknown };

const many = <K extends ManyRole>(name: string, combine: Combine<K>, reserved?: true): RoleInfo =>
  ({ kind: 'many', name, combine: combine as unknown as (fillers: Filler<never>[]) => unknown, ...(reserved ? { reserved } : {}) });

const stamp = <T extends object>(item: T, f: Source): T & { from: Source } => ({ ...item, from: { module: f.module, name: f.name, colour: f.colour } });

/** Every role, declared once: kind, its name in Settings, and how many combine (each is what the code did before roles). */
export const ROLES: Record<RoleName, RoleInfo> = {
  'calendar-view': { kind: 'one', name: 'The calendar view' },
  'day-page': { kind: 'one', name: 'The day page' },
  timer: { kind: 'one', name: 'The timer' },
  'outside-calendars': { kind: 'one', name: 'Outside calendars', temporary: true },
  // In the order the core's date spine has always given them (core/dates.ts sorts them).
  'things-on-date': many<'things-on-date'>('Things on a date', (fillers) => async (from, to) =>
    (await Promise.all(fillers.map((f) => f.impl(from, to).then((items) => items.map((i) => stamp(i, f))).catch(() => [] as DateItem[])))).flat()),
  // Each module's list in module order, joined.
  'todays-tasks': many<'todays-tasks'>("Today's tasks", (fillers) => ({
    top: () => fillers.flatMap((f) => f.impl.top().map((t) => ({ ...t, module: f.module }))),
    all: () => fillers.flatMap((f) => f.impl.all().map((t) => ({ ...t, module: f.module }))),
  })),
  // The union, by date, no repeats.
  'days-closed': many<'days-closed'>('Days closed', (fillers) => async (from, to) =>
    [...new Set((await Promise.all(fillers.map((f) => f.impl(from, to).catch(() => [] as string[])))).flat())].sort()),
  // Lowest rank first (core/rules/ranks.ts); equal ranks keep module order.
  'whats-next': many<'whats-next'>("What's next", (fillers) => (ctx) =>
    fillers
      .map((f) => ({ f, s: f.impl(ctx) }))
      .filter((x): x is { f: Filler<Roles['whats-next']>; s: NextUp } => x.s !== null)
      .map(({ f, s }) => stamp(s, f))
      .sort((a, b) => a.rank - b.rank)),
  // As Search always ordered them (core/search.ts: order, then newest); each hit opens through its own module.
  'search-results': many<'search-results'>('Search results', (fillers) => ({
    find: (query) => searchAll(fillers.map((f) => (q: SearchQuery) => f.impl.find(q).then((hits) => hits.map((h) => stamp(h, f)))), query),
    open: (hit, full) => {
      const f = fillers.find((x) => x.module === hit.from?.module && x.impl.open);
      if (!f) return false;
      f.impl.open!(hit, full);
      return true;
    },
  })),
  // Not combined: the first module (in module order) that takes the line wins.
  'capture-into': many<'capture-into'>('Capture into', (fillers) => (text, options) => {
    for (const f of fillers) {
      const route = f.impl(text, options);
      if (route) return route;
    }
    return null;
  }),
  'what-links-here': many<'what-links-here'>('What links here', () => undefined, true),
  'pick-to-link': many<'pick-to-link'>('Pick an item to link', () => undefined, true),
};

export const isMany = (role: RoleName): role is ManyRole => ROLES[role].kind === 'many';

/** Outside things stay outside (B3.5): a many-at-once role's read-only outside items only when the asker asks. */
export const withOutside = <T extends { outside?: unknown }>(items: T[], outside = false): T[] => (outside ? items : items.filter((i) => !i.outside));

// ── The board ──────────────────────────────────────────────────────────────

/** A filling as a module registers it. */
export interface Fill {
  role: RoleName;
  impl: unknown;
}

/** What the board needs to know about a loaded module. */
export interface RoleModule {
  id: string;
  name: string;
  colour: string;
  fills: Fill[];
}

/**
 * The role board: one per app. `modules()` gives the loaded modules in module order;
 * `choices()` the saved "Used for…" picks (Settings → `roles`). Asked each time, so a
 * module switched on or off, or a new choice, counts straight away.
 */
export function createRoleBoard(modules: () => RoleModule[], choices: () => Record<string, string> | undefined) {
  function fillers<K extends RoleName>(role: K): Filler<Roles[K]>[] {
    return modules().flatMap((m) => m.fills.filter((f) => f.role === role).map((f) => ({ module: m.id, name: m.name, colour: m.colour, impl: f.impl as Roles[K] })));
  }
  return {
    fillers,
    /** One at a time: the module chosen in Settings, else the first (module order); undefined when nobody fills it. */
    role<K extends OneRole>(role: K): Filled<Roles[K]> | undefined {
      const all = fillers(role);
      const chosen = choices()?.[role];
      const f = all.find((x) => x.module === chosen) ?? all[0];
      if (!f) return undefined;
      // A view onto the module's own object, so its getters (the timer's `open`) stay live.
      return new Proxy(f.impl as object, {
        get: (target, key) => (key === 'module' ? f.module : key === 'name' ? f.name : Reflect.get(target, key, target)),
      }) as Filled<Roles[K]>;
    },
    /** Many at once: every module's part, combined by the role's one rule; empty when nobody fills it. */
    roles<K extends ManyRole>(role: K): Combined[K] {
      const info = ROLES[role];
      if (info.kind !== 'many') throw new Error(`${role} is a one-at-a-time role`);
      return info.combine(fillers(role) as Filler<never>[]) as Combined[K];
    },
  };
}
export type RoleBoard = ReturnType<typeof createRoleBoard>;
