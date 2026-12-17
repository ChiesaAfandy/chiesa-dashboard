// What can be done to a journal line where it stands (G3, spec 2026-12-18-actions). One place for the rules the
// row's buttons, its keys and the Journal's line actions (actions.ts) all read, so they can't drift apart.

import type { Entry } from '../../../core/model';
import type { PageContext } from '../../../core/modules';
import { hasTop3, kindOf } from '../../../core/places';

export interface LineFacts {
  openTask: boolean;
  /** It can go to another day, month, Future or Someday. */
  canMove: boolean;
  /** A task already moved or scheduled from here: it can come back, or go somewhere else instead. */
  wasMoved: boolean;
  /** The page has a Top 3 (days and months). */
  top3Here: boolean;
  canTop3: boolean;
  canDone: boolean;
  canTag: boolean;
  /** Notes and moods can sit under the line above. */
  canNest: boolean;
  canCancel: boolean;
  /** On Someday, cancelling an idea is "Let go" (R9 §10): it stays in the file with the day. */
  letGoHere: boolean;
}

export function lineFacts(date: string, entry: Entry, inTop3: boolean): LineFacts {
  const openTask = entry.mark === 'task' && entry.state === 'open';
  const top3Here = hasTop3(date);
  return {
    openTask,
    canMove: openTask || ((entry.mark === 'event' || entry.mark === 'note') && kindOf(date) !== 'someday'),
    wasMoved: entry.mark === 'task' && (entry.state === 'moved' || entry.state === 'scheduled') && !!entry.link,
    top3Here,
    canTop3: top3Here && (openTask || inTop3),
    canDone: (entry.mark === 'task' || entry.mark === 'event') && (entry.state === 'open' || entry.state === 'done'),
    canTag: entry.mark === 'task' || entry.mark === 'event' || entry.mark === 'note', // not a mood or a timer's line
    canNest: entry.mark === 'note' || entry.mark === 'mood',
    canCancel: entry.mark === 'task' && (entry.state === 'open' || entry.state === 'cancelled'),
    letGoHere: kindOf(date) === 'someday' && entry.state === 'open',
  };
}

type At = { date: string; id?: string };

/** What a line's actions and keys do: the same functions for the right-click menu, Ctrl+K, the row's keys and its buttons. */
export const lineDo = {
  done: (ctx: PageContext, at: At) => void ctx.run('entry.done', at),
  priority: (ctx: PageContext, at: At, inTop3: boolean) => void ctx.run(inTop3 ? 'top3.remove' : 'top3.add', at),
  unmove: (ctx: PageContext, at: At) => void ctx.run('entry.unmove', at),
  shift: (ctx: PageContext, at: At, by: -1 | 1) => void ctx.run('entry.shift', { ...at, by }),
  nest: (ctx: PageContext, at: At, by: -1 | 1) => void ctx.run('entry.nest', { ...at, by }),
  setMark: (ctx: PageContext, at: At, mark: 'task' | 'event' | 'note' | 'mood') => void ctx.run('entry.setMark', { ...at, mark }),
  archive: (ctx: PageContext, at: At) => void ctx.run('entry.archive', at),
  cancel(ctx: PageContext, at: At, entry: Entry) {
    const someday = kindOf(at.date) === 'someday';
    if (someday && entry.state === 'open') void ctx.run('someday.letGo', { id: entry.id });
    else if (someday && entry.state === 'cancelled') void ctx.run('someday.bringBack', { id: entry.id });
    else void ctx.run('entry.cancel', at);
  },
};
