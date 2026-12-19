// Outside calendars (R12, 1.7.0): the list, the last copies, and how they reach the date spine.
//
//   - Read-only: only GET a link, never write to a calendar (D2, D3).
//   - Fetched every 30 min, when the Calendar opens (if older than 5 min), when the PC
//     wakes, and with Refresh (D5). The sources themselves update every few hours.
//   - A failed fetch keeps the last copy and says why in Settings; no pop-up (D8).
//   - Each calendar: a name, one of six calm colours, a mark (its first letter), and
//     Show on Home: always · work hours · never (D9, D13). Calendar pages show all,
//     except a calendar hidden with its chip there (D14).
//   - Events become date items with `outside` set; ctx.between leaves them out unless
//     asked, so the Journal never sees them (D11).

import type { DateItem } from '../../../core/modules';
import { minutesOf, weekdayIndex } from '../../../core/dates';
import { readIcs, type OutsideEvent } from './ics';
import { native, type Copy } from './native';

/** Six calm colours, apart from the tag colours (D9). Data, like the tags' colours. */
export const PALETTE = [
  { hex: '#1F8A96', name: 'Teal' },
  { hex: '#5B6CD6', name: 'Indigo' },
  { hex: '#C2577D', name: 'Rose' },
  { hex: '#7A8A2E', name: 'Olive' },
  { hex: '#B07D12', name: 'Amber' },
  { hex: '#5D7186', name: 'Slate' },
] as const;

export type HomeRule = 'always' | 'work' | 'never';

export interface Feed {
  id: string;
  name: string;
  colour: string;
  home: HomeRule;
  /** Hidden on the Calendar's pages by its chip (remembered). */
  hidden: boolean;
  /** The one-click calendar (Indonesian public holidays). */
  preset?: 'holidays';
}

export interface WorkHours {
  /** 1 = Monday … 7 = Sunday. */
  days: number[];
  from: string;
  to: string;
}

/** Google's public calendar of Indonesian holidays (a public link, not a secret). */
export const HOLIDAYS_LINK = 'https://calendar.google.com/calendar/ical/en.indonesian%23holiday%40group.v.calendar.google.com/public/basic.ics';
const EVERY = 30 * 60_000;
const ON_OPEN = 5 * 60_000;

export const outside = $state({
  feeds: [] as Feed[],
  work: { days: [1, 2, 3, 4, 5], from: '08.00', to: '17.00' } as WorkHours,
  /** Minutes before an outside event to remind (1.8.0, item 10); 0 = off, the default. Only while its calendar shows on Home. */
  remind: 0,
  /** The Journal chip (1.9.0 D): the journal's own things hidden on the Calendar's pages; Home keeps them. */
  journalHidden: false,
  copies: {} as Record<string, Copy>,
  busy: {} as Record<string, boolean>,
  /** When each calendar was last tried, worked or not: a failing link waits its turn too (review 9 Dec). */
  tried: {} as Record<string, number>,
  loaded: false,
  /** Goes up whenever an event list changes: reading it makes a page refetch. */
  version: 0,
});

/** The mark: the first letter, two when another calendar starts with the same one. */
export function markOf(feed: Feed, feeds: Feed[] = outside.feeds): string {
  const first = (feed.name.trim()[0] ?? '?').toUpperCase();
  const twin = feeds.some((f) => f.id !== feed.id && (f.name.trim()[0] ?? '').toUpperCase() === first);
  return twin ? `${first}${(feed.name.trim()[1] ?? '').toLowerCase()}` : first;
}

/** Shown on Home right now? (D13: "work hours" = the work days, from–to.) */
export function homeShows(feed: Feed, now: Date, work: WorkHours = outside.work): boolean {
  if (feed.home === 'always') return true;
  if (feed.home === 'never') return false;
  const day = (weekdayIndex(now)) + 1;
  const minute = now.getHours() * 60 + now.getMinutes();
  return work.days.includes(day) && minute >= minutesOf(work.from) && minute < minutesOf(work.to);
}

let loading: Promise<void> | null = null;
/** Goes up with each reset: a load that started before it doesn't write into the fresh store. */
let generation = 0;
/** The focus and wake listeners are added once per run, however often the module is set up. */
let listening = false;
export function load(): Promise<void> {
  const mine = generation;
  const stale = () => mine !== generation;
  loading ??= (async () => {
    try {
      const raw = JSON.parse(await native.list());
      if (stale()) return;
      const list = Array.isArray(raw) ? raw : raw.calendars ?? [];
      outside.feeds = list.map((f: Partial<Feed>) => ({ id: String(f.id), name: f.name ?? 'Calendar', colour: f.colour ?? PALETTE[0].hex, home: f.home ?? 'always', hidden: !!f.hidden, preset: f.preset }));
      if (!Array.isArray(raw) && raw.work) outside.work = { ...outside.work, ...raw.work };
      if (!Array.isArray(raw) && typeof raw.remind === 'number') outside.remind = raw.remind;
      if (!Array.isArray(raw) && typeof raw.journalHidden === 'boolean') outside.journalHidden = raw.journalHidden;
    } catch {
      if (stale()) return;
      outside.feeds = [];
    }
    for (const feed of outside.feeds) {
      const copy = await native.cached(feed.id).catch(() => ({}));
      if (stale()) return;
      outside.copies[feed.id] = copy;
    }
    outside.loaded = true;
    outside.version++;
    if (typeof window !== 'undefined' && !listening) {
      listening = true;
      // Waking the PC or coming back to the app: fetch what's older than 5 minutes.
      window.addEventListener('focus', () => void refreshDue(ON_OPEN));
      document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && void refreshDue(ON_OPEN));
    }
    void refreshDue(EVERY);
  })();
  return loading;
}

const save = () => native.save(JSON.stringify({ calendars: outside.feeds, work: outside.work, remind: outside.remind, journalHidden: outside.journalHidden }));

export async function refresh(id: string): Promise<void> {
  if (outside.busy[id]) return;
  outside.busy[id] = true;
  outside.tried[id] = Date.now();
  try {
    const copy = await native.fetch(id);
    if (!outside.feeds.some((f) => f.id === id)) return; // removed while it was fetching
    const before = outside.copies[id];
    outside.copies[id] = copy;
    if (copy.at !== before?.at || copy.text !== before?.text) outside.version++;
  } catch (error) {
    if (outside.feeds.some((f) => f.id === id)) outside.copies[id] = { ...outside.copies[id], error: error instanceof Error ? error.message : String(error) };
  } finally {
    outside.busy[id] = false;
  }
}

/** Fetches every calendar whose copy is older than `age` ms (the 30-minute rhythm; 5 min when the Calendar opens). */
export async function refreshDue(age = EVERY): Promise<void> {
  if (!outside.loaded) return;
  const now = Date.now();
  const last = (id: string) => Math.max(outside.copies[id]?.at ?? 0, outside.tried[id] ?? 0);
  await Promise.all(outside.feeds.filter((f) => now - last(f.id) > age).map((f) => refresh(f.id)));
}
export const refreshOnOpen = () => void load().then(() => refreshDue(ON_OPEN));

const slug = (name: string) => (name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 20) || 'calendar');

/** Adds a calendar: the link goes to Credential Manager first; then the list, then a first fetch. */
export async function add(name: string, link: string, colour: string, options: { preset?: 'holidays'; home?: HomeRule } = {}): Promise<Feed> {
  const feed: Feed = { id: `${slug(name)}-${Math.random().toString(36).slice(2, 6)}`, name: name.trim() || 'Calendar', colour, home: options.home ?? (options.preset ? 'always' : 'work'), hidden: false, preset: options.preset };
  await native.setLink(feed.id, link);
  outside.feeds = [...outside.feeds, feed];
  try {
    await save();
  } catch (error) {
    // Nothing half-added: the link leaves Credential Manager again (review 9 Dec).
    outside.feeds = outside.feeds.filter((f) => f.id !== feed.id);
    await native.forget(feed.id).catch(() => {});
    throw error;
  }
  await refresh(feed.id);
  return feed;
}

/** Removes a calendar: its link and its copy go; nothing of the journal is touched. */
export async function remove(id: string): Promise<void> {
  await native.forget(id);
  outside.feeds = outside.feeds.filter((f) => f.id !== id);
  delete outside.copies[id];
  outside.version++;
  await save();
}

export async function change(id: string, patch: Partial<Omit<Feed, 'id'>>): Promise<void> {
  outside.feeds = outside.feeds.map((f) => (f.id === id ? { ...f, ...patch } : f));
  outside.version++;
  await save();
}

export async function setJournalHidden(hidden: boolean): Promise<void> {
  outside.journalHidden = hidden;
  outside.version++;
  await save();
}

export async function setRemind(minutes: number): Promise<void> {
  outside.remind = minutes;
  outside.version++;
  await save();
}

export async function setWork(patch: Partial<WorkHours>): Promise<void> {
  outside.work = { ...outside.work, ...patch };
  outside.version++;
  await save();
}

/** When the journal's day starts, in minutes (set by the module from the day clock; item 5). */
let dayStart = () => 0;
export const setDayStart = (get: () => number) => void (dayStart = get);
export const dayStartMinutes = () => dayStart();

// Reading a calendar is the costly part: keep the last few answers.
const memo = new Map<string, OutsideEvent[]>();

/** The module's reset: the list, copies and settings are the module's live data, so they're emptied
 *  here and read from disk again by the next `load()` (setup calls it); nothing on disk changes. */
export function resetOutside(): void {
  generation++;
  loading = null;
  outside.feeds = [];
  outside.work = { days: [1, 2, 3, 4, 5], from: '08.00', to: '17.00' };
  outside.remind = 0;
  outside.journalHidden = false;
  outside.copies = {};
  outside.busy = {};
  outside.tried = {};
  outside.loaded = false;
  outside.version++; // pages that read it fetch again
  dayStart = () => 0;
  memo.clear();
}
function eventsOf(feed: Feed, from: string, to: string): OutsideEvent[] {
  const copy = outside.copies[feed.id];
  if (!copy?.text) return [];
  const start = dayStart();
  const key = `${feed.id}:${copy.at}:${from}:${to}:${start}`;
  let events = memo.get(key);
  if (!events) {
    events = readIcs(copy.text, from, to, start);
    memo.set(key, events);
    if (memo.size > 40) memo.delete(memo.keys().next().value!);
  }
  return events;
}

/** The date source: every calendar's events between two days, as date items. */
export async function outsideItems(from: string, to: string, now = new Date()): Promise<DateItem[]> {
  void outside.version; // read before the first await, so a page refetches when calendars change
  await load();
  return outside.feeds.flatMap((feed) => {
    const home = homeShows(feed, now);
    const tag = { id: feed.id, name: feed.name, colour: feed.colour, mark: markOf(feed), home };
    return eventsOf(feed, from, to).map((e) => ({
      date: e.date,
      time: e.time,
      end: e.end,
      title: e.title,
      kind: 'event' as const,
      module: 'calendar',
      place: e.place,
      // A reminder only when asked, for a calendar shown on Home now, and never for free time.
      remind: outside.remind && home && !e.free && e.time ? outside.remind : undefined,
      outside: { ...tag, free: e.free },
    }));
  });
}

/** Shown on Home right now, worked out when it's drawn (the This week card), not when it was fetched. */
export function shownOnHome(item: DateItem, now: Date): boolean {
  if (!item.outside) return true;
  const feed = outside.feeds.find((f) => f.id === item.outside!.id);
  return !!feed && homeShows(feed, now);
}

/** Hidden by its chip on the Calendar's pages? */
/** Hidden on the Calendar's pages: an outside calendar switched off with its chip, or the journal's own
 *  things with the Journal chip (1.9.0 D). Never the closed-day ✓ or counts, which aren't items. */
export const hiddenOnPages = (item: DateItem) => (item.outside ? !!outside.feeds.find((f) => f.id === item.outside!.id)?.hidden : outside.journalHidden);

/** Today's events from the calendars shown on Home now (the pill; read in sync from the copies). */
export function todayOutside(today: string, now: Date): (OutsideEvent & { calendar: string })[] {
  void outside.version;
  return outside.feeds.filter((f) => homeShows(f, now)).flatMap((f) => eventsOf(f, today, today).map((e) => ({ ...e, calendar: f.name })));
}
