// "Write in the journal" (R12 D15): an outside event never becomes a journal line by itself.
// A right-click offers to write one, and then it's your own normal line (a copy you own:
// tick it, move it, note under it), written through the Journal's capture route like any
// captured line, so it's logged and has Undo. With the Journal off, nothing is offered.

import type { DateItem, PageContext } from '../../../core/modules';
import { offerMenu } from '../../../ui/contextItems';

let ctx: PageContext | null = null;
export const setWriter = (context: PageContext) => void (ctx = context);

/** The line it would write: "14.30–15.30 Design review with FXMedia". */
export const lineFor = (item: DateItem) => `${item.time ? `${item.time}${item.end ? `–${item.end}` : ''} ` : ''}${item.title}`;

export function offerWrite(item: DateItem): void {
  if (!item.outside || !ctx) return;
  const route = ctx.routeCapture(lineFor(item), { page: 'day', date: item.date, mark: 'event' });
  if (!route?.body) return;
  const run = () => void ctx!.run(route.name, route.params);
  offerMenu([{ icon: 'note-pencil', label: item.date === ctx.today ? "Write in today's log" : 'Write in that day’s log', run }]);
}
