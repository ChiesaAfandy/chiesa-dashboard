// What the Journal suggests for the chip beside the clock (the core shows
// the most pressing suggestion of all modules):
//
//   an event still ahead today   "16.00 SingHealth meeting · in 3 h 51 min"  → Timeline + Agenda peeks
//   Close the day is due         "Close the day · ready when you are"        → Close the day
//   a Top 3 task still open      "Next: WO closing · start Focus"           → Focus, task picked
//   nothing left                 "Nothing else today · rest well"            → Timeline + Agenda peeks
//
// The most pressing one is offered: an event within the hour, then Close the
// day, then an event within 3 hours, then a Top 3 task, then a later event.
// "Nothing else" ranks last, so the core's little reminders take its place.

import { lines } from '../../../core/dates';
import { top3Slots } from '../../../core/format/day';
import type { NextUp, PageContext } from '../../../core/modules';
import { minutesOf } from '../../../core/rules/time';
import { currentEvening } from '../evening.svelte';

// The day ahead: the Timeline peek, and the Calendar's Agenda peek beside it
// when the Calendar sits on the other side (two peeks never share a side).
const timeline = (ctx: PageContext) => () => {
  const side = ctx.sideOf('calendar');
  const there = ctx.view.lanes[side];
  const calendarOpen = there.quick?.startsWith('calendar:') || there.panel?.module === 'calendar'; // leave it as it is
  if (ctx.has('calendar', 'agenda') && side !== ctx.sideOf('journal') && !calendarOpen) ctx.view.quick = 'calendar:coming';
  ctx.view.quick = 'journal:timeline';
};

export function journalNext(ctx: PageContext): NextUp | null {
  if (!ctx.today) return null;
  const all = [nextEvent(ctx), closeDay(ctx), topTask(ctx)].filter((s) => s !== null);
  return all.sort((a, b) => a.rank - b.rank)[0] ?? { rank: 90, kind: 'quiet', text: 'Nothing else today', side: 'rest well', open: timeline(ctx) };
}

function nextEvent(ctx: PageContext): NextUp | null {
  const today = ctx.today;
  const doc = ctx.day(today);

  // Minutes on the journal day's own scale: 01.30 comes after 23.30 (the day runs until 04:00).
  const start = minutesOf(ctx.clock.dayStartsAt);
  const onDay = (m: number) => m + (m < start ? 24 * 60 : 0);
  const now = onDay(ctx.now.getHours() * 60 + ctx.now.getMinutes());

  const event = (doc ? lines(doc) : [])
    .filter((e) => e.mark === 'event' && e.time && onDay(minutesOf(e.time)) >= now)
    .sort((a, b) => onDay(minutesOf(a.time!)) - onDay(minutesOf(b.time!)))[0];
  if (event) {
    const wait = onDay(minutesOf(event.time!)) - now;
    const back = ctx.snoozedUntil(event.text);
    const side = back
      ? `snoozed · back ${new Date(back).toTimeString().slice(0, 5)}`
      : wait === 0 ? 'now' : wait < 60 ? `in ${wait} min` : `in ${Math.floor(wait / 60)} h${wait % 60 ? ` ${wait % 60} min` : ''}`;
    return { rank: wait <= 60 ? 10 : wait <= 180 ? 25 : 35, kind: 'event', time: event.time, text: event.text, side, muted: !!back, open: timeline(ctx) };
  }
  return null;
}

function closeDay(ctx: PageContext): NextUp | null {
  const evening = currentEvening(ctx);
  if (evening.kind === 'close' || evening.kind === 'late') {
    return {
      rank: 20,
      kind: 'ritual',
      text: 'Close the day',
      side: evening.kind === 'late' ? "it's late" : 'ready when you are',
      open: () => {
        ctx.view.ritual = { id: 'closeDay', date: evening.date };
        ctx.view.panel = null;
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
    const focus = ctx.has('focus', 'focus');
    return {
      rank: 30,
      kind: 'task',
      text: `Next: ${task.text}`,
      side: focus ? 'start Focus' : 'Top 3',
      open: () => {
        if (!focus) return void (ctx.view.quick = 'journal:day');
        ctx.focus.pick({ date: today, id: task.id, text: task.text, tag: task.tag });
        ctx.ask('focusCard')?.show();
      },
    };
  }
  return null;
}
