// What the Journal suggests for the chip beside the clock (the core shows
// the most pressing suggestion of all modules):
//
//   an event still ahead today   "16.00 SingHealth meeting · in 3 h 51 min"  → Timeline peek
//   Close the day is due         "Close the day · ready when you are"        → Close the day
//   a Top 3 task still open      "Next: WO closing · Start Focus"           → Focus, task picked
//   nothing left                 "Nothing else today · rest well"            → Timeline peek
//   (the Calendar suggests the coming week before this: modules/calendar/next.svelte.ts)
//
// The most pressing one is offered: an event within the hour, then Close the
// day, then an event within 3 hours, then a Top 3 task, then a later event.
// "Nothing else" ranks last, so the core's little reminders take its place.

import { RANK } from '../../../core/rules/ranks';
import { lines } from '../../../core/dates';
import { top3Slots } from '../../../core/format/day';
import type { NextUp, PageContext } from '../../../core/modules';
import { minutesOf } from '../../../core/rules/time';
import { clashing } from '../../../core/rules/overlap';
import { sheetOpen } from '../../../core/rules/sheets';
import { currentEvening } from '../evening.svelte';

// One place per suggestion: the rest of today is the Timeline peek (the next
// event is marked there "in 21 min"). The Calendar's peek opens beside it by hand.
// A second click on the pill closes it again (3 Dec).
const timeline = (ctx: PageContext) => ({
  open: () => ctx.peek('journal', 'timeline'),
  isOpen: () => sheetOpen(ctx.view.lanes, 'journal', 'timeline'),
  close: () => ctx.close('journal'),
  module: 'journal',
});

export function journalNext(ctx: PageContext): NextUp | null {
  if (!ctx.today) return null;
  const all = [nextEvent(ctx), closeDay(ctx), topTask(ctx)].filter((s) => s !== null);
  return all.sort((a, b) => a.rank - b.rank)[0] ?? { rank: RANK.quiet, kind: 'quiet', text: 'Nothing else today', side: 'rest well', ...timeline(ctx) };
}

function nextEvent(ctx: PageContext): NextUp | null {
  const today = ctx.today;
  const doc = ctx.day(today);

  // Minutes on the journal day's own scale: 01.30 comes after 23.30 (the day runs until 04:00).
  const start = minutesOf(ctx.clock.dayStartsAt);
  const onDay = (m: number) => m + (m < start ? 24 * 60 : 0);
  const now = onDay(ctx.now.getHours() * 60 + ctx.now.getMinutes());

  const timed = (doc ? lines(doc) : []).filter((e) => (e.mark === 'event' || (e.mark === 'task' && e.state === 'open')) && e.time);
  const event = timed
    .filter((e) => onDay(minutesOf(e.time!)) >= now)
    .sort((a, b) => onDay(minutesOf(a.time!)) - onDay(minutesOf(b.time!)))[0];
  if (event) {
    const wait = onDay(minutesOf(event.time!)) - now;
    const back = ctx.snoozedUntil(event.text);
    const side = back
      ? `snoozed · back ${new Date(back).toTimeString().slice(0, 5)}`
      : wait === 0 ? 'now' : wait < 60 ? `in ${wait} min` : `in ${Math.floor(wait / 60)} h${wait % 60 ? ` ${wait % 60} min` : ''}`;
    // Others at the same time (R12 D16): "+1", and the Timeline lists them all.
    const span = (e: { time?: string; endTime?: string }) => ({ time: e.time, end: e.endTime });
    const also = clashing(span(event), timed.filter((e) => e !== event).map(span)).length;
    return { rank: wait <= 60 ? RANK.eventSoon : wait <= 180 ? RANK.eventToday : RANK.eventLater, kind: 'event', time: event.time, end: event.endTime, text: event.text, also, side, muted: !!back, ...timeline(ctx) };
  }
  return null;
}

function closeDay(ctx: PageContext): NextUp | null {
  const evening = currentEvening(ctx);
  if (evening.kind === 'close' || evening.kind === 'late') {
    return {
      rank: RANK.closeDay,
      kind: 'ritual',
      text: 'Close the day',
      side: evening.kind === 'late' ? "it's late" : 'ready when you are',
      open: () => {
        ctx.ritual('closeDay', { date: evening.date });
      },
    };
  }
  return null;
}

function topTask(ctx: PageContext): NextUp | null {
  if (ctx.focus.state.phase !== 'idle') return null; // already focusing: the clock says so
  const today = ctx.today;
  const doc = ctx.day(today);
  const task = doc && currentEvening(ctx).kind === 'day' ? top3Slots(doc).map(({ entry }) => entry).find((e) => e.state === 'open') : undefined;
  if (task) {
    const timer = ctx.role('timer'); // whoever times work (Focus): the pill offers to start it
    const focus = !!timer;
    return {
      rank: RANK.nextTask,
      kind: 'task',
      text: `Next: ${task.text}`,
      side: focus ? 'Start Focus' : 'Top 3',
      open: () => {
        if (!timer) return ctx.peek('journal', 'day');
        ctx.focus.pick({ date: today, id: task.id, text: task.text, tag: task.tag, module: 'journal' });
        timer.show();
      },
      isOpen: () => (timer ? timer.open : sheetOpen(ctx.view.lanes, 'journal', 'day')),
      close: () => (timer ? timer.toggle() : ctx.close('journal')),
      module: timer ? timer.module : 'journal',
    };
  }
  return null;
}
