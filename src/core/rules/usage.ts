// The view log (spec docs/specs/2026-12-13-view-log.md): what was on screen, not what changed
// (changes are the action log, core/activity.ts). Pure: the screen before and after → events.
//
// Every open thing gets a key (what + module, + side for sheets). A key that is there before
// and after is a re-render and writes nothing; a new key is an `open`. Closing writes nothing.

export type Side = 'left' | 'right';

/** The parts of the screen state the log looks at (state/ui.svelte.ts). */
export interface UsageScreen {
  welcome: boolean;
  adding: boolean;
  menuOpen: boolean;
  shelf: string | null;
  ritual: null | { id: string };
  tool: null | { module: string; page: string };
  book: null | { page: string; module?: string; ritual?: string };
  lanes: Record<Side, { quick: string | null; panel: null | { module: string; page?: string } }>;
  /** Pinned cards open (the Focus card). */
  pinned: string[];
}

export type UsageEventName = 'start' | 'shown' | 'hidden' | 'view' | 'open';

export interface UsageEvent {
  event: UsageEventName;
  what?: string;
  module?: string;
  /** A sheet's or half page's tab ("month" on the Calendar's sheet), G7: so the report can answer per page. */
  tab?: string;
}

/** One line of the file: nothing beyond these fields, ever (rule 2). */
export interface UsageLine extends UsageEvent {
  at: string;
}

interface Seen {
  key: string;
  what: string;
  module?: string;
  tab?: string;
  /** Counted as open but never written: the page under a ritual (finishing it isn't an open). */
  silent?: boolean;
}

// Ids are code names ("closeDay", "month", "journal"). Anything else (a space, a date, a path)
// is never written: it becomes `other` (rule 3, and nothing private, rule 2).
const SAFE = /^[A-Za-z][A-Za-z0-9_-]{0,39}$/;
const safe = (id: string | undefined | null): string | undefined => (id && SAFE.test(id) ? id : undefined);
const named = (prefix: string, id: string | undefined | null) => (safe(id) ? `${prefix}:${id}` : 'other');

/** Everything open on this screen, with its key. */
export function seenOn(s: UsageScreen): Seen[] {
  const out: Seen[] = [];
  const add = (key: string, what: string, module?: string | null, silent = false, tab?: string) => {
    const m = safe(module);
    out.push({ key, what, ...(m ? { module: m } : {}), ...(silent ? { silent } : {}), ...(tab ? { tab: safe(tab) ?? 'other' } : {}) });
  };
  if (s.welcome) add('welcome', 'welcome');
  if (s.adding) add('adding', 'adding', 'journal');
  // A ritual counts once whether it sits in ui.ritual (Quiet days) or moved into the full page
  // (Close the day, Close the week, Start the month go there at once through openFull).
  if (s.ritual) add(`ritual:${s.ritual.id}`, named('ritual', s.ritual.id));
  if (s.book) {
    // The page under a ritual is there, silently: back on it after the ritual writes nothing.
    const module = s.book.module ?? 'journal';
    add(`book:${module}:${s.book.page}`, named('book', s.book.page), module, !!s.book.ritual);
    if (s.book.ritual) add(`ritual:${s.book.ritual}`, named('ritual', s.book.ritual));
  }
  if (s.tool) add(`tool:${s.tool.module}:${s.tool.page}`, named('tool', s.tool.page), s.tool.module);
  for (const side of ['left', 'right'] as const) {
    const lane = s.lanes[side];
    // A module's sheets are one thing, its pages views of it; the tools module's pages are
    // separate tools (Settings, Help, Reports), so they carry their page (08, 14 Dec).
    if (lane.quick) {
      const [module, page] = lane.quick.split(':');
      if (module === 'tools') add(`peek:${side}:tools:${page}`, named('peek', page), module);
      else add(`peek:${side}:${module}`, 'peek', module, false, page);
    }
    if (lane.panel) {
      const { module, page } = lane.panel;
      if (module === 'tools' && page) add(`panel:${side}:tools:${page}`, named('panel', page), module);
      else add(`panel:${side}:${module}`, 'panel', module, false, page);
    }
  }
  for (const name of s.pinned) add(`card:${name}`, named('card', name), name);
  if (s.shelf) add(`shelf:${s.shelf}`, 'shelf', s.shelf);
  if (s.menuOpen) add('menu', 'menu');
  return out;
}

/** The `open` events between two screens (`before` null: nothing was open yet). */
export function opensBetween(before: UsageScreen | null, after: UsageScreen): UsageEvent[] {
  const had = new Map((before ? seenOn(before) : []).map((x) => [x.key, x.tab]));
  const done = new Set<string>();
  const events: UsageEvent[] = [];
  for (const x of seenOn(after)) {
    if (done.has(x.key)) continue;
    done.add(x.key);
    if (x.silent) continue;
    const base: UsageEvent = { event: 'open', what: x.what, ...(x.module ? { module: x.module } : {}), ...(x.tab ? { tab: x.tab } : {}) };
    // The same sheet on another tab isn't a new open; it is a `view` of that tab (G7: per-page answers).
    if (had.has(x.key)) { if (x.tab && had.get(x.key) !== x.tab) events.push({ ...base, event: 'view' }); continue; }
    events.push(base);
  }
  return events;
}

/** One JSON line for the file. */
export function usageLine(at: Date, e: UsageEvent): string {
  const line: UsageLine = { at: at.toISOString(), event: e.event };
  if (e.what) line.what = e.what;
  if (e.module) line.module = e.module;
  return JSON.stringify(line);
}

/** `.dashboard/usage/<yyyy-mm>.<device>.jsonl` (local month, like the action log). */
export const usagePath = (at: Date, device: string) =>
  `.dashboard/usage/${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}.${device}.jsonl`;
