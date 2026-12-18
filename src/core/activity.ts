// The action log, read back: what you did in the app, as sentences.
//
// Every change goes through a command (core/commands/registry.ts). After it
// runs, the core writes one line to .dashboard/history/<month>.<device>.jsonl:
//   {"at":"2026-11-17T09:12:03Z","by":"user","command":"entry.done","params":{…},
//    "log":{"kind":"done","item":"Room cleanup","where":"2026-11-17","tag":"me","matters":true}}
// `log` is the command's own description (Command.log), written at the time,
// so the sentence stays right even after the line is edited or archived.
// Lines from before the log existed have no `log`; they read as the command's title.
//
// The Calendar's Activity page shows these; "what matters" hides the small
// changes (edits, unticks, tags).

import { kindOf, placeName, readPlace, type Place } from './places';
import { findEntry, parseDoc, type Doc } from './format/doc';
import { refMatches, type EventLine, type EventRef } from './rules/events';
import type { Storage } from '../platform/storage';
import { shortDate } from './dates/time';
import { writeDate } from './dates';

export type ActionKind =
  | 'done' | 'undone' | 'cancelled' | 'restored' | 'added' | 'moved' | 'edited' | 'tagged' | 'archived'
  | 'top' | 'untop' | 'mood' | 'mind' | 'focus' | 'closed' | 'ritual' | 'routine' | 'settings' | 'other';

/** What a command says about itself for the log. */
export interface LogNote {
  kind: ActionKind;
  /** The line it was about ("Room cleanup"). */
  item?: string;
  /** More: where it moved to ("Fri 20"), the mood ("okay"), "25 min". */
  detail?: string;
  /** The place it happened (core/places.ts). */
  where?: Place;
  tag?: string;
  /** Which line, when the command knows it best (a new line's ID): the event log keeps this, never `item` (G7). */
  ref?: { place: string; id: string };
  /** Where the line went, when the command moved it (an edit with a day word), so Activity finds it there. */
  to?: Place;
  /** The command's params.id is the line it writes, not the line it's about (focus.log): the log takes `ref` only. */
  writesId?: boolean;
  /** Shown under "What matters". Edits, unticks and tags are small changes. */
  matters: boolean;
}

/** One line of the log, read back. */
export interface Action extends LogNote {
  /** When, as an ISO time. */
  at: string;
  command: string;
}

const SMALL: ActionKind[] = ['undone', 'restored', 'edited', 'tagged', 'untop', 'settings', 'other'];
export const mattersByDefault = (kind: ActionKind) => !SMALL.includes(kind);

/** What Activity says for a line it can't find any more (deleted by hand outside the app; spec 2026-12-19). */
export const REMOVED_LINE = 'a removed line';
// Kinds that are about one line: their words come from the journal, found by the event's ref (G7).
const ABOUT_A_LINE: ActionKind[] = ['done', 'undone', 'cancelled', 'restored', 'added', 'moved', 'edited', 'tagged', 'archived', 'top', 'untop', 'routine'];
// Rituals name themselves (the app's words, never the journal's).
const RITUALS: Record<string, string> = { 'day.catchUp': 'Caught up', 'month.start': 'Started the month', 'week.close': 'Closed the week', 'module.refused': 'A module written for a newer app was not loaded' };

/** Finds a line's current words by its ref: its page, where it moved to, the archive, then Someday, Future and Routines. */
function lineFinder(files: Storage) {
  const docs = new Map<string, Promise<Doc | null>>();
  const doc = (place: string) => {
    if (!docs.has(place)) docs.set(place, readPlace(files, place).catch(() => null));
    return docs.get(place)!;
  };
  let archive: Promise<Doc[]> | null = null;
  const archived = () =>
    (archive ??= files.list('Journal/Archive').then((names) =>
      Promise.all(names.filter((n) => n.endsWith('.md')).map(async (n) => parseDoc((await files.read(`Journal/Archive/${n}`)) ?? '')))).catch(() => []));
  const inDoc = (d: Doc | null, ref: EventRef) => {
    if (!d) return undefined;
    if (!ref.id.startsWith('r-*-')) return findEntry(d, ref.id)?.entry.text;
    return d.lines.find((l) => refMatches(ref, l.entry?.id))?.entry?.text;
  };
  return async (ref: EventRef, to?: string): Promise<string | undefined> => {
    for (const place of [ref.place, to]) {
      const found = place ? inDoc(await doc(place), ref) : undefined;
      if (found !== undefined) return found;
    }
    for (const d of await archived()) {
      const found = inDoc(d, ref);
      if (found !== undefined) return found;
    }
    for (const place of ['someday', 'future', 'routines']) {
      const found = inDoc(await doc(place), ref);
      if (found !== undefined) return found;
    }
    return undefined;
  };
}

/** One month of the event log (G7) as actions: the words looked up in the journal, never read from the log. */
async function readEvents(files: Storage, month: string, titles: Record<string, string>): Promise<Action[]> {
  const names = (await files.list('.dashboard/events').catch(() => [] as string[])).filter((n) => n.startsWith(`${month}.`) && n.endsWith('.jsonl'));
  const find = lineFinder(files);
  const lines: EventLine[] = [];
  for (const name of names) {
    for (const raw of ((await files.read(`.dashboard/events/${name}`)) ?? '').split('\n')) {
      if (!raw.trim()) continue;
      try {
        const line = JSON.parse(raw);
        if (line && typeof line === 'object' && typeof line.at === 'string') lines.push(line); // anything else: a cut line
      } catch { /* a cut line from a crash */ }
    }
  }
  // Where each line went last, so an "Added" finds a line that moved on later.
  const movedTo = new Map<string, string>();
  for (const l of lines) if (l.ref && l.detail?.to && l.result !== 'undone') movedTo.set(l.ref.id, l.detail.to);
  const actions: Action[] = [];
  {
    for (const line of lines) {
      const d = line.detail;
      if (line.event !== 'ran' || line.result === 'undone' || !line.action || !d?.kind) continue;
      const kind = d.kind as ActionKind;
      let item: string | undefined;
      if (line.ref) item = (await find(line.ref, d.to ?? movedTo.get(line.ref.id))) ?? (ABOUT_A_LINE.includes(kind) ? REMOVED_LINE : undefined);
      else if (ABOUT_A_LINE.includes(kind)) item = REMOVED_LINE;
      else if (kind === 'ritual') item = RITUALS[line.action] ?? titles[line.action] ?? line.action;
      else if (kind === 'settings' || kind === 'other') item = titles[line.action] ?? line.action;
      actions.push({ at: line.at, command: line.action, kind, item, detail: d.note, where: d.place, tag: d.tag, matters: d.matters ?? mattersByDefault(kind) });
    }
  }
  return actions;
}

/** Reads one month of the log from every device, oldest first: the event log (G7) and the action log before it. */
export async function readActions(files: Storage, month: string, titles: Record<string, string> = {}): Promise<Action[]> {
  const names = (await files.list('.dashboard/history').catch(() => [] as string[])).filter((n) => n.startsWith(`${month}.`) && n.endsWith('.jsonl'));
  const actions: Action[] = await readEvents(files, month, titles);
  for (const name of names) {
    const text = (await files.read(`.dashboard/history/${name}`)) ?? '';
    for (const raw of text.split('\n')) {
      if (!raw.trim()) continue;
      try {
        const line = JSON.parse(raw) as { at: string; command: string; params?: Record<string, unknown>; log?: LogNote };
        actions.push({ at: line.at, command: line.command, ...(line.log ?? oldLine(line.command, line.params, titles)) });
      } catch {
        // A broken line (a crash while writing): skip it, keep the rest.
      }
    }
  }
  return actions.sort((a, b) => a.at.localeCompare(b.at));
}

/** A line written before commands described themselves: its title, where it was. */
function oldLine(command: string, params: Record<string, unknown> = {}, titles: Record<string, string>): LogNote {
  const where = typeof params.date === 'string' ? params.date : undefined;
  const text = typeof params.text === 'string' ? params.text : undefined;
  const kind: ActionKind = command === 'entry.add' ? 'added' : command === 'day.close' ? 'closed' : command === 'focus.log' ? 'focus' : 'other';
  return { kind, item: kind === 'other' ? (titles[command] ?? command) : text, where, matters: kind !== 'other' };
}

/** The sentence, in parts; `true` parts are bold (the line itself). */
export function sentence(a: Action): Array<[string, boolean]> {
  const item = a.item ?? '';
  switch (a.kind) {
    case 'done': return [['Finished ', false], [item, true]];
    case 'undone': return [['Unticked ', false], [item, true]];
    case 'cancelled': return [['Cancelled ', false], [item, true]];
    case 'restored': return [['Brought back ', false], [item, true]];
    case 'added': return [['Added ', false], [item, true]];
    case 'moved': return [['Moved ', false], [item, true], [a.detail ? ` to ${a.detail}` : '', false]];
    case 'edited': return [['Edited ', false], [item, true]];
    case 'tagged': return [['Tagged ', false], [item, true], [a.detail ? ` ${a.detail}` : '', false]];
    case 'archived': return [['Archived ', false], [item, true]];
    case 'top': return [['Put ', false], [item, true], [' in Top 3', false]];
    case 'untop': return [['Took ', false], [item, true], [' out of Top 3', false]];
    case 'mood': return [['Felt ', false], [a.detail ?? '', true], [item ? ` — “${item}”` : '', false]];
    case 'mind': return item ? [['Wrote on your mind: ', false], [`“${item}”`, false]] : [['Wrote on your mind', false]];
    case 'focus': return item ? [['Focused ', false], [a.detail ?? '', true], [` on ${item}`, false]] : [['Focused ', false], [a.detail ?? '', true]];
    case 'closed': return [['Closed the day', true], [a.detail ? `: ${a.detail}` : '', false]];
    case 'ritual': return [[item, true], [a.detail ? `: ${a.detail}` : '', false]];
    case 'routine': return [['Did ', false], [item, true], [' (routine)', false]];
    default: return [[item, false]];
  }
}

/** "Day · Tue 17", "Someday", "Month · November". */
export function whereName(where: Place | undefined, today: string): string {
  if (!where) return '';
  const kind = kindOf(where);
  if (kind === 'day') return `Day · ${shortDate(where)}`;
  if (kind === 'month') return `Month · ${placeName(where, today)}`;
  return placeName(where, today);
}

/** The local date of an action ("2026-11-17"); the journal day starts at `dayStartsAt`. */
export function actionDay(a: Action, dayStartsAt = '04:00'): string {
  const d = new Date(a.at);
  const [h, m] = dayStartsAt.split(':').map(Number);
  d.setMinutes(d.getMinutes() - (h * 60 + m));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** "09.12" (local time). */
export const actionTime = (a: Action) => {
  const d = new Date(a.at);
  return `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`;
};

/** A month of the log as Markdown, newest day first: for Calendar/Activity/<month>.md. */
export function activityMarkdown(month: string, actions: Action[], today: string, dayStartsAt = '04:00'): string {
  const days = new Map<string, Action[]>();
  for (const a of actions) {
    const day = actionDay(a, dayStartsAt);
    if (!day.startsWith(month)) continue;
    days.set(day, [...(days.get(day) ?? []), a]);
  }
  const name = writeDate(new Date(`${month}-01T12:00:00`), 'monthYear');
  const out = [`# Activity · ${name}`, '', '_Written by the dashboard from its action log. Exporting again rewrites this file._', ''];
  for (const [day, list] of [...days].sort((a, b) => b[0].localeCompare(a[0]))) {
    const title = writeDate(new Date(`${day}T12:00:00`), 'weekdayDayMonthLong');
    out.push(`## ${title} · [[${day}]]`, '');
    for (const a of list.filter((x) => x.matters)) {
      const text = sentence(a).map(([s, bold]) => (bold && s ? `**${s}**` : s)).join('');
      const where = whereName(a.where, today);
      out.push(`- ${actionTime(a)} ${text}${where ? ` · ${where}` : ''}${a.tag ? ` #${a.tag}` : ''}`);
    }
    const small = list.filter((x) => !x.matters).length;
    if (small) out.push(`- _+${small} small ${small === 1 ? 'change' : 'changes'}_`);
    out.push('');
  }
  return out.join('\n');
}
