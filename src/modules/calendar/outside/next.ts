// The pill for outside calendars (R12 D12, D16): the next event today from a calendar
// shown on Home now, ranked like the Journal's events (within the hour first), with
// the calendar's name: "2.30 PM Design review · in 10 min · Work". Free time isn't
// offered. A click opens the Calendar's Month sheet, whose day list has it.

import type { NextUp, PageContext } from '../../../core/modules';
import { clashing } from '../../../core/rules/overlap';
import { RANK } from '../../../core/rules/ranks';
import { sheetOpen } from '../../../core/rules/sheets';
import { minutesOf } from '../../../core/rules/time';
import { dayStartMinutes, todayOutside } from './feeds.svelte';

export function outsideNext(ctx: PageContext): NextUp | null {
  if (!ctx.today) return null;
  // Minutes into the journal's day (after midnight comes last; it runs to the day's start time).
  const start = dayStartMinutes();
  const inDay = (m: number) => (m - start + 1440) % 1440;
  const now = inDay(ctx.now.getHours() * 60 + ctx.now.getMinutes());
  const today = todayOutside(ctx.today, ctx.now).filter((e) => e.time && !e.free);
  const next = today.filter((e) => inDay(minutesOf(e.time!)) >= now).sort((a, b) => inDay(minutesOf(a.time!)) - inDay(minutesOf(b.time!)))[0];
  if (!next) return null;
  const wait = inDay(minutesOf(next.time!)) - now;
  const when = wait === 0 ? 'now' : wait < 60 ? `in ${wait} min` : `in ${Math.floor(wait / 60)} h${wait % 60 ? ` ${wait % 60} min` : ''}`;
  return {
    rank: wait <= 60 ? RANK.eventSoon : wait <= 180 ? RANK.eventToday : RANK.eventLater,
    kind: 'event',
    time: next.time,
    end: next.end,
    text: next.title,
    also: clashing(next, today).length,
    side: `${when} · ${next.calendar}`,
    open: () => ctx.peek('calendar', 'glance'),
    isOpen: () => sheetOpen(ctx.view.lanes, 'calendar', 'glance'),
    close: () => ctx.close('calendar'),
    module: 'calendar',
    outside: true,
  };
}
