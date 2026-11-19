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

import { kindOf, placeName, type Place } from './places';
import type { Storage } from '../platform/storage';
import { shortDate } from './rules/time';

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

/** Reads one month of the log from every device, oldest first. */
export async function readActions(files: Storage, month: string, titles: Record<string, string> = {}): Promise<Action[]> {
  const names = (await files.list('.dashboard/history')).filter((n) => n.startsWith(`${month}.`) && n.endsWith('.jsonl'));
  const actions: Action[] = [];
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
    case 'mind': return [['Wrote on your mind: ', false], [`“${item}”`, false]];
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
  const name = new Date(`${month}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
  const out = [`# Activity · ${name}`, '', '_Written by the dashboard from its action log. Exporting again rewrites this file._', ''];
  for (const [day, list] of [...days].sort((a, b) => b[0].localeCompare(a[0]))) {
    const title = new Date(`${day}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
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
