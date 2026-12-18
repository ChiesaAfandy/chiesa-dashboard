// The event log (foundation B2.9, B4.6; spec docs/specs/2026-12-19-dates-and-logs.md rules 2, 3, 6).
// One shape for everything that happens: what was opened (the view log's screen watcher, rules/usage.ts)
// and every action that ran. Pure: an event in, one JSON line out, with only code names, a line's ID and
// short values the app writes itself. Never a line's text, a title, a note or an amount.
import type { LogNote } from '../activity';
import type { UsageEvent, UsageScreen } from './usage';

export type EventName = 'start' | 'shown' | 'hidden' | 'view' | 'open' | 'ran' | 'error';
export type Where = 'home' | 'card' | 'sheet' | 'half' | 'full' | 'tool' | 'ritual';
export type How = 'click' | 'key' | 'right-click' | 'ctrl-k' | 'pill' | 'drag' | 'auto';
export type Session = 'own' | 'test' | 'dev';
export type Outcome = 'ok' | 'refused' | 'undone' | 'error';

/** Which line: its page (a place: "2026-12-19", "someday", "routines") and its `^id`. */
export interface EventRef {
  place: string;
  id: string;
}

/** Short values only (rule 2): what kind of change, where it happened, a tag from Settings, a phrase the app wrote. */
export interface EventDetail {
  kind?: string;
  matters?: boolean;
  place?: string;
  tag?: string;
  /** Where a line moved to (a place), so Activity finds it there. */
  to?: string;
  /** "25 min", "Fri 20", "#2", "okay · 3 done": written by the app, never copied from a line. */
  note?: string;
  /** The app's version, on `start`. */
  version?: string;
}

export interface AppEvent {
  event: EventName;
  action?: string;
  module?: string;
  page?: string;
  tab?: string;
  where?: Where;
  how?: How;
  result?: Outcome;
  ref?: EventRef;
  detail?: EventDetail;
}

export interface EventLine extends AppEvent {
  at: string;
  session: Session;
}

const NAME = /^[A-Za-z][A-Za-z0-9_-]{0,39}$/;
const ACTION = /^[A-Za-z][A-Za-z0-9_.:-]{0,59}$/;
const PLACE = /^(\d{4}-\d{2}(-\d{2})?|\d{4}-W\d{2}|[a-z][a-z-]{0,19})$/;
// A line's ID as the app writes it (core/format/ids.ts: six letters and digits; a focus session's "f" + five). A
// routine's ID starts with a word from its text ("r-japanese-k3f9"), and so do a repeat's tasks ("r-gym-ab12-20261219")
// and a reminder's times ("r-gym-ab12-0800"): only the random end and the date or time are kept ("r-*-k3f9",
// "r-*-ab12-20261219"); Activity finds the line by that end.
const ID = /^[A-Za-z0-9]{6}$/;
const ROUTINE_ID = /^r-[a-z0-9]*-([a-z0-9]{4}(?:-\d{4}|-\d{8})?)$/;
const KEPT_ROUTINE = /^r-\*-[a-z0-9]{4}(?:-\d{4}|-\d{8})?$/;
const NOTE = /^[A-Za-z0-9 #·:.,+–-]{1,80}$/;
const VERSION = /^\d+\.\d+\.\d+$/;
const WHERE: Where[] = ['home', 'card', 'sheet', 'half', 'full', 'tool', 'ritual'];
const HOW: How[] = ['click', 'key', 'right-click', 'ctrl-k', 'pill', 'drag', 'auto'];
const RESULT: Outcome[] = ['ok', 'refused', 'undone', 'error'];
const EVENTS: EventName[] = ['start', 'shown', 'hidden', 'view', 'open', 'ran', 'error'];

const name = (s: unknown) => (typeof s === 'string' && NAME.test(s) ? s : undefined);
const nameOrOther = (s: unknown) => (s == null ? undefined : (name(s) ?? 'other'));

/** A line's page and ID, when both look like what the journal writes; anything else is left out. */
export function safeRef(ref: unknown): EventRef | undefined {
  const r = ref as Partial<EventRef> | undefined;
  if (!r || typeof r.place !== 'string' || typeof r.id !== 'string' || !PLACE.test(r.place)) return undefined;
  if (ID.test(r.id) || KEPT_ROUTINE.test(r.id)) return { place: r.place, id: r.id };
  const routine = ROUTINE_ID.exec(r.id);
  return routine ? { place: r.place, id: `r-*-${routine[1]}` } : undefined;
}

/** Does a line's ID answer this ref ("r-*-k3f9" matches "r-japanese-k3f9")? */
export const refMatches = (ref: EventRef, id: string | undefined) =>
  !!id && (ref.id.startsWith('r-*-') ? id.startsWith('r-') && id.endsWith(ref.id.slice(3)) : id === ref.id);

function safeDetail(d: EventDetail | undefined): EventDetail | undefined {
  if (!d) return undefined;
  const out: EventDetail = {};
  if (name(d.kind)) out.kind = d.kind;
  if (typeof d.matters === 'boolean') out.matters = d.matters;
  if (typeof d.place === 'string' && PLACE.test(d.place)) out.place = d.place;
  if (name(d.tag)) out.tag = d.tag;
  if (typeof d.to === 'string' && PLACE.test(d.to)) out.to = d.to;
  if (typeof d.note === 'string' && NOTE.test(d.note)) out.note = d.note;
  if (typeof d.version === 'string' && VERSION.test(d.version)) out.version = d.version;
  return Object.keys(out).length ? out : undefined;
}

/** One JSON line for the file: only the fields above, each checked (rule 2). */
export function eventLine(at: Date, session: Session, e: AppEvent): string {
  const line: EventLine = { at: at.toISOString(), session, event: EVENTS.includes(e.event) ? e.event : 'error' };
  if (e.action != null) line.action = typeof e.action === 'string' && ACTION.test(e.action) ? e.action : 'other';
  const module = nameOrOther(e.module);
  if (module) line.module = module;
  const page = nameOrOther(e.page);
  if (page) line.page = page;
  const tab = nameOrOther(e.tab);
  if (tab) line.tab = tab;
  if (e.where && WHERE.includes(e.where)) line.where = e.where;
  if (e.how && HOW.includes(e.how)) line.how = e.how;
  if (e.result && RESULT.includes(e.result)) line.result = e.result;
  const ref = safeRef(e.ref);
  if (ref) line.ref = ref;
  const detail = safeDetail(e.detail);
  if (detail) line.detail = detail;
  return JSON.stringify(line);
}

/** `.dashboard/events/<yyyy-mm>.<device>.jsonl` (local month, like the logs before it). */
export const eventsPath = (at: Date, device: string) =>
  `.dashboard/events/${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}.${device}.jsonl`;

/** The `.dashboard/test-until` file: "2026-12-19T15:30" (local time). Anything else: no test. */
export function testUntilOf(text: string | null | undefined): Date | null {
  const m = /^\s*(\d{4})-(\d{2})-(\d{2})[T ](\d{2})[:.](\d{2})/.exec(text ?? '');
  return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : null;
}

/** Rule 6: a dev or browser run is `dev`; a test file whose time hasn't passed is `test`; else `own`. */
export function sessionFor(now: Date, testUntil: Date | null, dev: boolean): Session {
  if (dev) return 'dev';
  return testUntil && now < testUntil ? 'test' : 'own';
}

/** What is in front on this screen, for an action's `where`. */
export function whereNow(s: UsageScreen): Where {
  if (s.ritual || s.book?.ritual) return 'ritual';
  if (s.book) return 'full';
  if (s.tool) return 'tool';
  if (s.lanes.left.panel || s.lanes.right.panel) return 'half';
  if (s.lanes.left.quick || s.lanes.right.quick) return 'sheet';
  return 'home';
}

/** A view-log event (rules/usage.ts) in the one shape: `peek` is a sheet, `panel` a half page, `book` the full page. */
export function fromScreenEvent(e: UsageEvent): AppEvent {
  if (e.event !== 'open' && e.event !== 'view') return { event: e.event, ...(e.event === 'start' && e.what ? { detail: { version: e.what } } : {}) };
  if (e.event === 'view' && !e.module) return { event: 'view', page: e.what };
  const [kind, page] = (e.what ?? 'other').split(':');
  const where: Where = ({ peek: 'sheet', panel: 'half', book: 'full', tool: 'tool', ritual: 'ritual', card: 'card' } as Record<string, Where>)[kind] ?? 'home';
  const out: AppEvent = { event: e.event, where, page: page ?? (where === 'home' ? kind : undefined) };
  if (where === 'card') out.page = 'card';
  if (e.module) out.module = e.module;
  if (e.tab) out.tab = e.tab;
  return out;
}

/** An action that ran, from a command's own log note and its params (rule 3). The line's words stay out. */
export function ranEvent(action: string, params: unknown, note: LogNote | undefined, extra: Pick<AppEvent, 'how' | 'where' | 'module' | 'result'>): AppEvent {
  const p = (params ?? {}) as Record<string, unknown>;
  const place = typeof p.date === 'string' ? p.date : note?.where;
  // A command whose params.id is the line it writes (a focus session's log line) names its subject in `ref` only.
  const fromParams = !note?.writesId && typeof p.id === 'string' && place ? safeRef({ place, id: p.id }) : undefined;
  const ref = safeRef(note?.ref) ?? fromParams;
  const to = note?.to ?? (typeof p.to === 'string' ? p.to : undefined);
  const detail: EventDetail | undefined = note && { kind: note.kind, matters: note.matters, place: note.where, tag: note.tag, note: note.detail, to };
  return { event: 'ran', action, result: 'ok', ...extra, ...(ref ? { ref } : {}), ...(detail ? { detail } : {}) };
}
