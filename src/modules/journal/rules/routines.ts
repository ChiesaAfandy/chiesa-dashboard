// Routines: when one is due, and whether it is on track. Ticks live in the
// day files (## Routines, one line per routine done that day), so missing a
// day writes nothing and resets nothing.
//
// Rhythms:  "daily" · "4w" (4 times a week) · "mon,wed,fri" · "whenever"
// A week is the last 7 days, today included (a rolling week: nothing starts
// again at 0 on Monday).

import { addDays, dateOf } from '../../../core/rules/time';

export type Rhythm =
  | { kind: 'daily' }
  | { kind: 'perWeek'; times: number }
  | { kind: 'days'; days: number[] } // 0 = Sunday
  | { kind: 'whenever' };

const DAY_KEYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export function parseRhythm(text = 'daily'): Rhythm {
  const value = text.toLowerCase();
  const perWeek = /^(\d)w$/.exec(value);
  if (perWeek) return { kind: 'perWeek', times: Number(perWeek[1]) };
  const days = value.split(',').map((d) => DAY_KEYS.indexOf(d.slice(0, 3)));
  if (value !== 'daily' && value !== 'whenever' && days.every((d) => d >= 0)) return { kind: 'days', days };
  return value === 'whenever' ? { kind: 'whenever' } : { kind: 'daily' };
}

export function formatRhythm(rhythm: Rhythm): string {
  switch (rhythm.kind) {
    case 'perWeek': return `${rhythm.times}w`;
    case 'days': return rhythm.days.map((d) => DAY_KEYS[d]).join(',');
    default: return rhythm.kind;
  }
}

/** "Every day", "4× a week", "Mon · Wed · Fri", "Whenever". */
export function rhythmLabel(rhythm: Rhythm): string {
  switch (rhythm.kind) {
    case 'daily': return 'Every day';
    case 'perWeek': return `${rhythm.times}× a week`;
    case 'days': return rhythm.days.map((d) => DAY_KEYS[d][0].toUpperCase() + DAY_KEYS[d].slice(1)).join(' · ');
    case 'whenever': return 'Whenever';
  }
}

/** Was the routine ticked on a date? `ticked(date)` reads the day files. */
export type Ticked = (date: string) => boolean;

function window7(today: string): string[] {
  return Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
}

/** Is it asked for on this date (shown with a tick diamond on the Day page)? */
export function isDue(rhythm: Rhythm, date: string, ticked: Ticked): boolean {
  switch (rhythm.kind) {
    case 'daily': return true;
    case 'days': return rhythm.days.includes(dateOf(date).getDay());
    case 'whenever': return true;
    case 'perWeek': {
      // Offered until the week's count is reached; a tick today keeps it on the page.
      if (ticked(date)) return true;
      return window7(date).filter(ticked).length < rhythm.times;
    }
  }
}

/** How many times the rolling week wants it, and how many are done. Null for "whenever". */
export function weekCount(rhythm: Rhythm, today: string, ticked: Ticked): { done: number; target: number } | null {
  const days = window7(today);
  const done = days.filter(ticked).length;
  switch (rhythm.kind) {
    case 'daily': return { done, target: 7 };
    case 'perWeek': return { done, target: rhythm.times };
    case 'days': return { done: days.filter((d) => ticked(d) && rhythm.days.includes(dateOf(d).getDay())).length, target: days.filter((d) => rhythm.days.includes(dateOf(d).getDay())).length };
    case 'whenever': return null;
  }
}

/**
 * On track = still possible to reach this week's target if today is done.
 * Kind on purpose: one missed day of "every day" is still on track.
 */
export function isOnTrack(rhythm: Rhythm, today: string, ticked: Ticked): boolean {
  const count = weekCount(rhythm, today, ticked);
  if (!count) return true;
  const todayStillOpen = !ticked(today) && isDue(rhythm, today, ticked) ? 1 : 0;
  const slack = rhythm.kind === 'daily' ? 1 : 0;
  return count.done + todayStillOpen + slack >= count.target;
}

/** The last 14 days for the strip, oldest first. */
export function strip(rhythm: Rhythm, today: string, ticked: Ticked): Array<{ date: string; done: boolean; due: boolean }> {
  return Array.from({ length: 14 }, (_, i) => {
    const date = addDays(today, i - 13);
    const days = rhythm.kind === 'days' ? rhythm.days : null;
    return { date, done: ticked(date), due: days ? days.includes(dateOf(date).getDay()) : rhythm.kind !== 'whenever' };
  });
}

// ── Reminders and habits (1.2.8, R9 §11) ──────────────────────────────────────────────────────────
// Routines.md has two lists: "## Reminders" (small things you forget: a nudge at the time, a quick
// tick, nothing tracked) and "## Routines" (the habits you build: tracked on the month, a missed
// planned day gets a replacement). A reminder's rhythm carries its times after "@":
//   "daily@08.00,13.00,20.00" · "mon,thu@07.00" · "daily@" (no time: just on the day's list).

/** "daily@08.00,13.00" → the rhythm and the times; `reminder` when there is an "@". */
export function splitRhythm(text = 'daily'): { rhythm: Rhythm; base: string; times: string[]; reminder: boolean } {
  const at = text.indexOf('@');
  const base = at < 0 ? text : text.slice(0, at) || 'daily';
  const times = at < 0 ? [] : text.slice(at + 1).split(',').map((t) => t.trim()).filter((t) => /^\d{1,2}\.\d{2}$/.test(t)).map((t) => t.padStart(5, '0')).sort();
  return { rhythm: parseRhythm(base), base, times, reminder: at >= 0 };
}

/** The other way: "daily", ["08.00", "13.00"] → "daily@08.00,13.00". */
export const joinRhythm = (base: string, times: string[]) => `${base}@${[...times].sort().join(',')}`;

/** One tick per time of a reminder: "r-vitamin-k3f9" at 13.00 → "r-vitamin-k3f9-1300". */
export const slotId = (id: string, time?: string) => (time ? `${id}-${time.replace('.', '')}` : id);

/** A habit's tick line on a day: done, planned (open: a replacement day), moved (missed → another day), skipped. */
export type TickState = 'done' | 'planned' | 'moved' | 'skipped' | undefined;

/**
 * A habit with set days ("Mon · Wed · Fri") missed in the last 7 days: a planned day that passed with
 * nothing written for it (not done, not moved to another day, not skipped). Newest first.
 */
export function missedDays(rhythm: Rhythm, today: string, state: (date: string) => TickState): string[] {
  if (rhythm.kind !== 'days') return [];
  const out: string[] = [];
  for (let back = 1; back <= 7; back++) {
    const date = addDays(today, -back);
    if (rhythm.days.includes(dateOf(date).getDay()) && !state(date)) out.push(date);
  }
  return out;
}
