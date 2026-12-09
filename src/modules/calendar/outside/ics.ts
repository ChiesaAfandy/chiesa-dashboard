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

/**
 * Every event between `from` and `to` (days, inclusive), sorted by day and time. `dayStart` is
 * when your journal's day begins (minutes, Settings → Days; 04.00 by default): a timed event
 * belongs to the journal day it happens in, so 01.00 on Thursday night is Wednesday's, like a line
 * you'd log then (1.7.1, item 5). All-day events keep their calendar dates.
 */
export function readIcs(source: string, from: string, to: string, dayStart = 0): OutsideEvent[] {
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

  const shift = dayStart * 60_000;
  const DAY = 24 * 60 * 60_000;
  /** When a journal day begins (that date at dayStart). */
  const opens = (date: string) => new Date(new Date(`${date}T00:00:00`).getTime() + shift);
  /** The journal day an instant belongs to. */
  const dayFor = (at: Date) => dayOf(new Date(at.getTime() - shift));
  const start = opens(from);
  const stop = new Date(opens(to).getTime() + DAY - 1);
  /** The last minute of a journal day ("03.59" with a 04.00 start, "23.59" with midnight). */
  const lastMinute = timeOf(new Date(new Date('2000-01-01T00:00:00').getTime() + shift - 60_000));
  const allDayStart = new Date(`${from}T00:00:00`);
  const allDayStop = new Date(`${to}T23:59:59`);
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
      for (let d = new Date(first); d <= last && d <= allDayStop; d.setDate(d.getDate() + 1)) {
        if (d >= allDayStart) out.push({ uid, date: dayOf(d), title, place, free });
      }
      return;
    }
    const at = instant(s, tzid);
    const endTz = (comp.getFirstProperty('dtend')?.getParameter('tzid') as string | undefined) ?? tzid;
    const until = e ? instant(e, endTz) : null;
    if (!until || until <= at) {
      if (at >= start && at <= stop) out.push({ uid, date: dayFor(at), time: timeOf(at), title, place, free });
      return;
    }
    if (until <= start || at > stop) return;
    // A timed event over several journal days (review 9 Dec; item 5: split where your day starts,
    // not at midnight): one piece per day it covers. With a 04.00 start, 23.30–00.30 stays whole.
    for (let day = opens(dayFor(at)); day < until && day <= stop; day = new Date(day.getTime() + DAY)) {
      const next = new Date(day.getTime() + DAY);
      const begin = at > day ? at : day;
      const end = until < next ? until : null; // null: runs past this day
      if (end && end <= begin) continue;
      if (next <= start) continue;
      out.push({ uid, date: dayOf(day), time: timeOf(begin), end: end ? timeOf(end) : lastMinute, title, place, free });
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

  const inDay = (t?: string) => (t ? (Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5)) - dayStart + 1440) % 1440 : -1);
  return out.sort((a, b) => a.date.localeCompare(b.date) || inDay(a.time) - inDay(b.time));
}
