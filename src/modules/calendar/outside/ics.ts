// Reading an outside calendar (an iCal / .ics file, R12 D3): the events between
// two days, in this PC's time, with repeats unfolded. ical.js does the hard
// parts (RRULE, EXDATE, a moved or cancelled repeat via RECURRENCE-ID, the
// file's own VTIMEZONEs); zones.ts maps Outlook's Windows zone names.
//
// Only what the Calendar shows is kept (D7): title, time, place, all day,
// busy or free. Descriptions and people never leave this file.

import ICAL from 'ical.js';
import { ianaOf, zoned } from './zones';

export interface OutsideEvent {
  uid: string;
  /** "2026-11-20", this PC's day. */
  date: string;
  /** "14.30"; none = all day. */
  time?: string;
  end?: string;
  title: string;
  place?: string;
  /** Shown as free (TRANSP:TRANSPARENT): drawn fainter. */
  free?: boolean;
}

const pad = (n: number) => String(n).padStart(2, '0');
const dayOf = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const timeOf = (d: Date) => `${pad(d.getHours())}.${pad(d.getMinutes())}`;
const MAX_REPEATS = 20_000; // a daily meeting since 1970 still ends

type Time = ICAL.Time;

/** The instant an iCal time stands for, in this PC's clock. */
function instant(t: Time, tzid?: string | null): Date {
  if (t.isDate) return new Date(t.year, t.month - 1, t.day, 0, 0, 0);
  const zone = (t.zone as { tzid?: string } | undefined)?.tzid ?? (t as unknown as { timezone?: string }).timezone ?? tzid ?? null;
  if (zone === 'UTC' || zone === 'Z') return t.toJSDate();
  const iana = ianaOf(zone) ?? ianaOf(tzid);
  if (iana) return zoned(t.year, t.month, t.day, t.hour, t.minute, t.second, iana);
  if (zone && zone !== 'floating' && ICAL.TimezoneService.has(zone)) return t.toJSDate(); // the file's own definition
  return new Date(t.year, t.month - 1, t.day, t.hour, t.minute, t.second); // floating: this PC's time
}

const text = (v: unknown) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim() : '');

/** Every event between `from` and `to` (days, inclusive), sorted by day and time. */
export function readIcs(source: string, from: string, to: string): OutsideEvent[] {
  let root: ICAL.Component;
  try {
    root = new ICAL.Component(ICAL.parse(source));
  } catch {
    return [];
  }
  for (const vtz of root.getAllSubcomponents('vtimezone')) {
    try {
      const zone = new ICAL.Timezone(vtz);
      if (zone.tzid && !ICAL.TimezoneService.has(zone.tzid)) ICAL.TimezoneService.register(zone, zone.tzid);
    } catch {
      /* a broken zone falls back to the mapping or this PC's time */
    }
  }

  const start = new Date(`${from}T00:00:00`);
  const stop = new Date(`${to}T23:59:59`);
  const out: OutsideEvent[] = [];

  const emit = (uid: string, item: ICAL.Event, s: Time, e: Time | null) => {
    const comp = item.component;
    if (String(comp.getFirstPropertyValue('status') ?? '').toUpperCase() === 'CANCELLED') return;
    const tzid = comp.getFirstProperty('dtstart')?.getParameter('tzid') as string | undefined;
    const title = text(item.summary) || 'Busy';
    const place = text(item.location) || undefined;
    const free = String(comp.getFirstPropertyValue('transp') ?? '').toUpperCase() === 'TRANSPARENT' || undefined;
    if (s.isDate) {
      // All day: on every day it covers (DTEND is the day after the last one).
      const first = instant(s);
      const last = e ? new Date(instant(e).getTime() - 1) : first;
      for (let d = new Date(first); d <= last && d <= stop; d.setDate(d.getDate() + 1)) {
        if (d >= start) out.push({ uid, date: dayOf(d), title, place, free });
      }
      return;
    }
    const at = instant(s, tzid);
    const endTz = (comp.getFirstProperty('dtend')?.getParameter('tzid') as string | undefined) ?? tzid;
    const until = e ? instant(e, endTz) : null;
    if (!until || until <= at) {
      if (at >= start && at <= stop) out.push({ uid, date: dayOf(at), time: timeOf(at), title, place, free });
      return;
    }
    if (until <= start || at > stop) return;
    // A timed event over midnight or over several days (review 9 Dec): one piece per day it
    // covers, so 23.00–01.00 is 23.00–23.59 and then 00.00–01.00 the next day.
    for (let day = new Date(at.getFullYear(), at.getMonth(), at.getDate()); day < until && day <= stop; day.setDate(day.getDate() + 1)) {
      const next = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
      const from = at > day ? at : day;
      const to = until < next ? until : null; // null: runs past this day
      if (to && to <= from) continue;
      if (next <= start) continue;
      out.push({ uid, date: dayOf(day), time: timeOf(from), end: to ? timeOf(to) : '23.59', title, place, free });
    }
  };

  const masters = new Map<string, ICAL.Event>();
  const exceptions: ICAL.Event[] = [];
  for (const vevent of root.getAllSubcomponents('vevent')) {
    let event: ICAL.Event;
    try {
      event = new ICAL.Event(vevent);
    } catch {
      continue;
    }
    if (!event.startDate) continue;
    if (event.isRecurrenceException()) exceptions.push(event);
    else if (!masters.has(event.uid)) masters.set(event.uid, event);
  }
  const movedIn: ICAL.Event[] = [];
  for (const exception of exceptions) {
    const master = masters.get(exception.uid);
    if (master?.isRecurring()) {
      master.relateException(exception);
      // A repeat moved here from after the range: the unfolding below stops before reaching it (review 9 Dec).
      const tzid = exception.component.getFirstProperty('recurrence-id')?.getParameter('tzid') as string | undefined;
      if (exception.recurrenceId && instant(exception.recurrenceId, tzid) > stop) movedIn.push(exception);
    } else emit(exception.uid, exception, exception.startDate, exception.endDate);
  }
  for (const exception of movedIn) emit(exception.uid, exception, exception.startDate, exception.endDate);

  for (const [uid, event] of masters) {
    try {
      if (!event.isRecurring()) {
        emit(uid, event, event.startDate, event.endDate);
        continue;
      }
      const tzid = event.component.getFirstProperty('dtstart')?.getParameter('tzid') as string | undefined;
      const repeats = event.iterator();
      for (let n = 0, next = repeats.next(); next && n < MAX_REPEATS; n++, next = repeats.next()) {
        if (instant(next, tzid) > stop) break;
        const one = event.getOccurrenceDetails(next);
        if (instant(one.endDate ?? one.startDate, tzid) < start && !one.startDate.isDate) continue;
        emit(uid, one.item, one.startDate, one.endDate);
      }
    } catch {
      /* one broken event never hides the rest */
    }
  }

  return out.sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '').localeCompare(b.time ?? ''));
}
