// The Journal's actions on a line (G3, spec 2026-12-18-actions): what right-click on a line offers, what
// Ctrl+K lists while a line is selected, and Help's "On a line". Each reads the row's facts by the item
// ({ date, id }) from the row store, so a line that isn't on screen offers nothing. The row's keys call the
// same functions (parts/lineFacts.ts), so a key and its menu item can't drift apart.

import type { ItemAction } from '../../core/commandList';
import type { Entry } from '../../core/model';
import type { PageContext } from '../../core/modules';
import { kindOf } from '../../core/places';
import { lineDo, lineFacts, type LineFacts } from './parts/lineFacts';
import { rowAsk } from './parts/rowAsk.svelte';
import { rowOf } from './parts/rows';

/** The item the core hands over: the line's page and id, and the row's own token (which copy on screen). */
type At = { date: string; id: string; row?: object };
/** `at` is only page and id (what the commands get); `row` goes to the row's ask store. */
type Line = { at: { date: string; id: string }; row?: object; entry: Entry; inTop3: boolean; can: LineFacts };

/** The line on screen with what can be done to it, or undefined (not mounted; a timer's line never is: it points at nothing). */
function line(at: At): Line | undefined {
  const row = rowOf(at);
  if (!row) return undefined;
  return { at: { date: at.date, id: at.id }, row: at.row, entry: row.entry, inTop3: row.inTop3, can: lineFacts(at.date, row.entry, row.inTop3) };
}

const KINDS = [['task', 'Task'], ['event', 'Event'], ['note', 'Note'], ['mood', 'Mood']] as const;

export function lineActions(ctx: () => PageContext): ItemAction<'line'>[] {
  const on = { on: 'line' } as const;
  /** Shows when the line is on screen and `test` holds for it. */
  const when = (test: (l: Line) => boolean = () => true) => (at: At) => {
    const l = line(at);
    return !!l && test(l);
  };
  const doing = (fn: (l: Line) => void) => (at: At) => {
    const l = line(at);
    if (l) fn(l);
  };
  return [
    { id: 'line-done', where: on, menu: 10, keys: 'Space', label: 'Done', icon: (at) => (line(at)?.entry.state === 'done' ? 'arrow-counter-clockwise' : 'check'),
      name: (at) => (line(at)?.entry.state === 'done' ? 'Not done' : 'Done'), when: when((l) => l.can.canDone), run: doing((l) => lineDo.done(ctx(), l.at)) },
    { id: 'line-priority', where: on, menu: 11, keys: 'T', label: 'Make it a priority', icon: 'number-circle-one',
      name: (at) => (line(at)?.inTop3 ? 'Not a priority' : 'Make it a priority'), when: when((l) => l.can.canTop3), run: doing((l) => lineDo.priority(ctx(), l.at, l.inTop3)) },
    { id: 'line-bring-back', where: on, menu: 12, name: 'Bring it back here', icon: 'arrow-counter-clockwise',
      when: when((l) => l.can.wasMoved), run: doing((l) => lineDo.unmove(ctx(), l.at)) },
    // The one move action (spec pick 3): "Move somewhere else…" for a moved line, "Plan it…" on Someday, else "Move to…".
    { id: 'line-move', where: on, menu: 13, keys: 'M', label: 'Move to…', icon: 'arrow-right',
      name: (at) => (line(at)?.can.wasMoved ? 'Move somewhere else…' : kindOf(at.date) === 'someday' ? 'Plan it…' : 'Move to…'),
      when: when((l) => l.can.canMove || l.can.wasMoved), run: doing((l) => rowAsk.ask({ ...l.at, row: l.row }, 'move')) },
    { id: 'line-tag', where: on, menu: 14, keys: '#', name: 'Tag…', icon: 'hash', when: when((l) => l.can.canTag), run: doing((l) => rowAsk.ask({ ...l.at, row: l.row }, 'tag')) },
    { id: 'line-edit', where: on, menu: 15, keys: 'E', name: 'Edit', icon: 'pencil-simple', when: when(), run: doing((l) => rowAsk.ask({ ...l.at, row: l.row }, 'edit')) },
    { id: 'line-up', where: on, menu: 20, keys: 'Alt+↑', name: 'Move up', icon: 'arrow-up', when: when(), run: doing((l) => lineDo.shift(ctx(), l.at, -1)) },
    { id: 'line-down', where: on, menu: 21, keys: 'Alt+↓', name: 'Move down', icon: 'arrow-down', when: when(), run: doing((l) => lineDo.shift(ctx(), l.at, 1)) },
    { id: 'line-indent', where: on, menu: 22, keys: 'Alt+→', name: 'Put under the line above', icon: 'text-indent',
      when: when((l) => l.can.canNest && l.entry.indent === 0), run: doing((l) => lineDo.nest(ctx(), l.at, 1)) },
    { id: 'line-outdent', where: on, menu: 23, keys: 'Alt+←', name: 'Bring it out', icon: 'text-outdent',
      when: when((l) => l.can.canNest && l.entry.indent > 0), run: doing((l) => lineDo.nest(ctx(), l.at, -1)) },
    // Change what the line is (report 26 Nov).
    ...KINDS.map(([mark, name], i): ItemAction<'line'> => ({
      id: `line-make-${mark}`, where: on, menu: 30 + i, name: `Make it ${mark === 'event' ? 'an' : 'a'} ${name.toLowerCase()}`, icon: 'swap',
      when: when((l) => l.entry.mark !== mark), run: doing((l) => lineDo.setMark(ctx(), l.at, mark)),
    })),
    { id: 'line-cancel', where: on, menu: 40, label: 'Cancel', icon: 'x',
      name: (at) => { const l = line(at); return l?.entry.state === 'cancelled' ? 'Bring back' : l?.can.letGoHere ? 'Let go' : 'Cancel'; },
      when: when((l) => l.can.canCancel), run: doing((l) => lineDo.cancel(ctx(), l.at, l.entry)) },
    { id: 'line-archive', where: on, menu: 41, name: 'Archive', icon: 'archive', when: when(), run: doing((l) => lineDo.archive(ctx(), l.at)) },
  ];
}
