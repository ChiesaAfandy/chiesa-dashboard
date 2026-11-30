// Repeating tasks (1.4.0, decided 30 Nov, mock on Figma page 4): duties that come back (staff wages,
// the motorcycle service, deep cleaning). Not reminders (a nudge, nothing tracked) and not habits (tracked
// on the month): they become real tasks on their days when the month starts, and from then on behave like
// any task (tick, move, Close the day). They live in Routines.md "## Repeating" with the rule in `rhythm:`.
//
// The rule, one word per part, ":" between parts (no spaces, so it fits the line's rhythm: field):
//   every   1m · 2w · 3d · 1y            every n days / weeks / months / years
//   on      d25 · dL                    a day of the month (L = the last day; 31 in a short month = its last)
//           n1fri · nLfri               the first … fourth / last weekday of the month
//           wsat+sun                    set weekdays (weeks)
//           x3                          any day, n times in each period (spread over it; once a month = the month's list)
//           y03-14                      a date of the year
//   ahead   a3                          a heads-up n days before (none: a0)
//   start   s2026-11-30                 counts from here (weeks and days line up with it)
//   end     e2027-06-30                 optional
// e.g. "1m:d25:a3:s2026-11-30" (wages) · "2w:wsat:a0:s2026-11-30" (deep clean) · "2w:x3:a0:s2026-11-30".

import { addDays, dateOf } from '../../../core/rules/time';

export type RepeatUnit = 'd' | 'w' | 'm' | 'y';
export type RepeatOn =
  | { kind: 'date'; day: number } // 1–31, or -1 = the last day
  | { kind: 'nth'; nth: number; weekday: number } // nth 1–4 or -1 (last); weekday 0 = Sunday
  | { kind: 'days'; days: number[] }
  | { kind: 'any'; times: number }
  | { kind: 'yearday'; month: number; day: number };

export interface Repeat {
  every: number;
  unit: RepeatUnit;
  on: RepeatOn;
  ahead: number;
  start: string;
  end?: string;
}

const WD = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const WD_NAME = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const ORD = ['', 'first', 'second', 'third', 'fourth'];

/** Is a `rhythm:` value a repeating rule (and not a habit's or a reminder's)? */
export const isRepeat = (text = '') => /^\d+[dwmy]:/.test(text); // "4w" alone is a habit's 4× a week

export function parseRepeat(text: string, fallbackStart = '2026-01-01'): Repeat {
  const parts = text.toLowerCase().split(':');
  const head = /^(\d+)([dwmy])$/.exec(parts[0]) ?? ['', '1', 'm'];
  const rep: Repeat = { every: Math.max(1, Number(head[1])), unit: head[2] as RepeatUnit, on: { kind: 'any', times: 1 }, ahead: 0, start: fallbackStart };
  for (const p of parts.slice(1)) {
    let m: RegExpExecArray | null;
    if ((m = /^d(\d{1,2}|l)$/.exec(p))) rep.on = { kind: 'date', day: m[1] === 'l' ? -1 : Number(m[1]) };
    else if ((m = /^n([1-4l])(sun|mon|tue|wed|thu|fri|sat)$/.exec(p))) rep.on = { kind: 'nth', nth: m[1] === 'l' ? -1 : Number(m[1]), weekday: WD.indexOf(m[2]) };
    else if ((m = /^w([a-z+]+)$/.exec(p))) rep.on = { kind: 'days', days: m[1].split('+').map((d) => WD.indexOf(d)).filter((d) => d >= 0).sort() };
    else if ((m = /^x(\d+)$/.exec(p))) rep.on = { kind: 'any', times: Math.max(1, Number(m[1])) };
    else if ((m = /^y(\d{2})-(\d{2})$/.exec(p))) rep.on = { kind: 'yearday', month: Number(m[1]), day: Number(m[2]) };
    else if ((m = /^a(\d+)$/.exec(p))) rep.ahead = Number(m[1]);
    else if ((m = /^s(\d{4}-\d{2}-\d{2})$/.exec(p))) rep.start = m[1];
    else if ((m = /^e(\d{4}-\d{2}-\d{2})$/.exec(p))) rep.end = m[1];
  }
  return rep;
}

export function formatRepeat(rep: Repeat): string {
  const on = rep.on;
  const o =
    on.kind === 'date' ? `d${on.day < 0 ? 'L' : on.day}`
    : on.kind === 'nth' ? `n${on.nth < 0 ? 'L' : on.nth}${WD[on.weekday]}`
    : on.kind === 'days' ? `w${on.days.map((d) => WD[d]).join('+')}`
    : on.kind === 'any' ? `x${on.times}`
    : `y${String(on.month).padStart(2, '0')}-${String(on.day).padStart(2, '0')}`;
  return [`${rep.every}${rep.unit}`, o, `a${rep.ahead}`, `s${rep.start}`, ...(rep.end ? [`e${rep.end}`] : [])].join(':');
}

const UNIT_WORD: Record<RepeatUnit, [string, string]> = { d: ['day', 'days'], w: ['week', 'weeks'], m: ['month', 'months'], y: ['year', 'years'] };
const short = (d: string) => dateOf(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
const ordinal = (n: number) => `${n}${n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'}`;

/** "every month · the 25th", "every 2 weeks · Sat", "3× every 2 weeks", "every year · 14 Mar". */
export function repeatLabel(rep: Repeat): string {
  const [one, many] = UNIT_WORD[rep.unit];
  const every = rep.every === 1 ? `every ${one}` : `every ${rep.every} ${many}`;
  const on = rep.on;
  switch (on.kind) {
    case 'date': return `${every} · ${on.day < 0 ? 'the last day' : `the ${ordinal(on.day)}`}`;
    case 'nth': return `${every} · the ${on.nth < 0 ? 'last' : ORD[on.nth]} ${WD_NAME[on.weekday].slice(0, 3)}`;
    case 'days': return `${every} · ${on.days.map((d) => WD_NAME[d].slice(0, 3)).join(' · ')}`;
    case 'any': return on.times === 1 ? every : `${on.times}× ${every}`;
    case 'yearday': return `${every} · ${short(`2026-${String(on.month).padStart(2, '0')}-${String(on.day).padStart(2, '0')}`)}`;
  }
}

const daysIn = (year: number, month: number) => new Date(year, month, 0).getDate(); // month 1–12
const ym = (d: string) => [Number(d.slice(0, 4)), Number(d.slice(5, 7))] as const;
const iso = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const mondayOf = (d: string) => addDays(d, -((dateOf(d).getDay() + 6) % 7));
const between = (a: string, b: string) => Math.round((dateOf(b).getTime() - dateOf(a).getTime()) / 864e5);

/** One time it comes: on a day, or (once a month, any day) on the month's list (`date` null, `month` set). */
export interface Occurrence { date: string | null; month: string; key: string }

/** The month's day for "the nth weekday" (nth -1 = the last). */
function nthWeekday(y: number, m: number, nth: number, weekday: number): number {
  const last = daysIn(y, m);
  if (nth < 0) { for (let d = last; d > last - 7; d--) if (dateOf(iso(y, m, d)).getDay() === weekday) return d; }
  let count = 0;
  for (let d = 1; d <= last; d++) if (dateOf(iso(y, m, d)).getDay() === weekday && ++count === nth) return d;
  return -1;
}

/** `times` days spread over a period of `len` days starting at `from` (the middle of equal parts). */
const spread = (from: string, len: number, times: number) => Array.from({ length: times }, (_, i) => addDays(from, Math.min(len - 1, Math.floor(((i + 0.5) * len) / times))));

/**
 * Every time the rule comes between `from` and `to` (dates, inclusive), never before its start or after
 * its end. `key` is stable for a time ("2026-12-25", or "2026-12" for the month's list), so a task
 * written for it is found again and never written twice.
 */
export function occurrences(rep: Repeat, from: string, to: string): Occurrence[] {
  const lo = from > rep.start ? from : rep.start;
  const hi = rep.end && rep.end < to ? rep.end : to;
  if (lo > hi) return [];
  const out: Occurrence[] = [];
  const push = (date: string) => { if (date >= lo && date <= hi) out.push({ date, month: date.slice(0, 7), key: date }); };
  const on = rep.on;
  if (rep.unit === 'd') {
    for (let d = rep.start; d <= hi; d = addDays(d, rep.every)) push(d);
  } else if (rep.unit === 'w') {
    const first = mondayOf(rep.start);
    const period = 7 * rep.every;
    let start = addDays(first, Math.max(0, Math.floor(between(first, mondayOf(lo)) / period)) * period);
    for (; start <= hi; start = addDays(start, period)) {
      if (on.kind === 'days') {
        for (const wd of on.days) push(addDays(start, (wd + 6) % 7)); // the first week of each period
      } else {
        // any days: spread over the period, but not before the start
        const begin = start < rep.start ? rep.start : start;
        const len = period - between(start, begin);
        for (const d of spread(begin, len, on.kind === 'any' ? on.times : 1)) push(d);
      }
    }
  } else {
    const step = rep.unit === 'y' ? 12 * rep.every : rep.every;
    const [sy, sm] = ym(rep.start);
    const [hy, hm] = ym(hi);
    for (let i = 0; ; i += step) {
      const total = sy * 12 + (sm - 1) + i;
      const y = Math.floor(total / 12), m = (total % 12) + 1;
      if (y > hy || (y === hy && m > hm)) break;
      const monthKey = iso(y, m, 1).slice(0, 7);
      if (rep.unit === 'y' && on.kind === 'yearday') { push(iso(y, on.month, Math.min(on.day, daysIn(y, on.month)))); continue; }
      if (on.kind === 'date') push(iso(y, m, on.day < 0 ? daysIn(y, m) : Math.min(on.day, daysIn(y, m))));
      else if (on.kind === 'nth') { const d = nthWeekday(y, m, on.nth, on.weekday); if (d > 0) push(iso(y, m, d)); }
      else if (on.kind === 'days') { for (let d = 1; d <= daysIn(y, m); d++) if (on.days.includes(dateOf(iso(y, m, d)).getDay())) push(iso(y, m, d)); }
      else if (on.kind === 'any' && on.times === 1 && rep.unit === 'm') {
        // once a month, any day: the month's list (the method's monthly task list)
        if (`${monthKey}-${String(daysIn(y, m)).padStart(2, '0')}` >= lo && `${monthKey}-01` <= hi) out.push({ date: null, month: monthKey, key: monthKey });
      } else {
        const times = on.kind === 'any' ? on.times : 1;
        const len = rep.unit === 'y' ? 365 : daysIn(y, m);
        for (const d of spread(iso(y, m, 1), len, times)) push(d);
      }
    }
  }
  return out.sort((a, b) => (a.date ?? `${a.month}-00`).localeCompare(b.date ?? `${b.month}-00`));
}

/** The next n dated times from a day (for "Next:" in the builder). */
export const nextDates = (rep: Repeat, from: string, n = 3) => occurrences(rep, from, addDays(from, 800)).slice(0, n);

/** The id of the task written for one time: the repeating task's id + its key ("r-wages-k3f9-20261225"). */
export const taskId = (rid: string, key: string) => `${rid}-${key.replace(/-/g, '')}`;
/** The repeating task a written task came from, if any. */
export const repeatOf = (id = '') => /^(r-[a-z0-9]+-[a-z0-9]{4})-\d{6,8}$/.exec(id)?.[1];

/** Heads-ups due on a day: times within their `ahead` days, after today. */
export function headsUps(list: Array<{ id: string; text: string; rep: Repeat }>, today: string): Array<{ id: string; text: string; date: string; days: number }> {
  const out: Array<{ id: string; text: string; date: string; days: number }> = [];
  for (const { id, text, rep } of list) {
    if (!rep.ahead) continue;
    for (const o of occurrences(rep, addDays(today, 1), addDays(today, rep.ahead))) if (o.date) out.push({ id, text, date: o.date, days: between(today, o.date) });
  }
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

