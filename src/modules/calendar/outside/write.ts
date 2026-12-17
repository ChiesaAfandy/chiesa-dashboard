// "Write in the journal" (R12 D15): an outside event never becomes a journal line by itself.
// A right-click offers to write one (the Calendar's action on an outside event, module.ts), and then it's
// your own normal line (a copy you own: tick it, move it, note under it), written through the Journal's
// capture route like any captured line, so it's logged and has Undo. With the Journal off, nothing is offered.

import type { DateItem, PageContext } from '../../../core/modules';
import { pointAt } from '../../../ui/contextItems';

/** The line it would write: "14.30–15.30 Design review with FXMedia". */
export const lineFor = (item: DateItem) => `${item.time ? `${item.time}${item.end ? `–${item.end}` : ''} ` : ''}${item.title}`;

/** Right-click on an outside event: it tells the menu what it is (journal things point at nothing here). */
export function pointOutside(item: DateItem): void {
  if (item.outside) pointAt({ kind: 'outside-event', item });
}

/** The capture route that writes it into that day's log, or null (the Journal is off, or nothing to write). */
export function writeRoute(ctx: PageContext, item: DateItem) {
  if (!item.outside) return null;
  const route = ctx.routeCapture(lineFor(item), { page: 'day', date: item.date, mark: 'event' });
  return route?.body ? route : null;
}
