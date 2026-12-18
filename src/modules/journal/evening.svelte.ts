// What the Journal's evening drawer and dock reminder show right now, and
// the background check that keeps it fresh (it runs every 15 s and after
// every change, as a module background job).
// Order: yesterday not closed (red) → quiet days (purple) → Month start (by day) → Close the week → today's phase.

import { readDoc } from '../../core/files';
import { counts, dayPath, isClosed, newDayText } from '../../core/format/day';
import { getMeta, sectionEntries } from '../../core/format/doc';
import type { ModuleApi, PageContext } from '../../core/modules';
import { monthPlace, placePath, readPlace, weekPlace } from '../../core/places';
import { closableWeek, mondayOfWeek, weekDays } from './rules/week';
import { addDays } from '../../core/rules/time';
import { previousMonth } from './commands/month';
import { dayPhase, needsClosing, quietDays } from './rules/day';
import { startOf } from '../../core/rules/reminders';

export type EveningKind = 'day' | 'close' | 'late' | 'closed' | 'yesterday' | 'quiet' | 'month' | 'week';

export interface Evening {
  kind: EveningKind;
  /** The day the ritual is for. */
  date?: string;
  dates?: string[];
  /** Month start: the month to plan ("2026-12"). */
  month?: string;
  /** Close the week: the week to close ("2026-W48"). */
  week?: string;
}

/** Worked out from earlier days by `refreshEvening`. */
const found = $state({
  yesterdayLate: false,
  /** Quiet days before today, oldest first. */
  quiet: [] as string[],
  /** The month whose Month start is due, or null. */
  monthDue: null as string | null,
  /** The week Close the week is due for (Sunday 18:00 → Wednesday), or null. */
  weekDue: null as string | null,
});

/** Read inside a $derived: it follows the clock and the day files. */
export function currentEvening(ctx: PageContext): Evening {
  const today = ctx.today;
  if (!today) return { kind: 'day' };
  if (found.yesterdayLate) return { kind: 'yesterday', date: addDays(today, -1) };
  if (found.quiet.length) return { kind: 'quiet', dates: [...found.quiet] };
  const phase = dayPhase(ctx.day(today), ctx.now, ctx.clock, today);
  // Month start waits for the daytime; the evening belongs to Close the day.
  if (phase === 'open' && found.monthDue) return { kind: 'month', month: found.monthDue };
  if (phase === 'open' && found.weekDue) return { kind: 'week', week: found.weekDue };
  return { kind: phase === 'open' ? 'day' : phase, date: today };
}

/** Goes up with each reset: a job that started before it doesn't write into the fresh findings. */
let generation = 0;

/** Forgets what the background job found (the Journal's reset); its next run works it out again. */
export function resetEvening(): void {
  generation++;
  found.yesterdayLate = false;
  found.quiet = [];
  found.monthDue = null;
  found.weekDue = null;
}

export const isLate = (evening: Evening) => evening.kind === 'late' || evening.kind === 'yesterday';

/**
 * The background job: today's file exists (Home shows the intention whose turn it is, live from Settings),
 * yesterday closed? quiet days? Month start due? And one pop-up at the
 * close-the-day time.
 * @param files the Journal's own view of the vault (Days and Journal)
 */
export async function refreshEvening(ctx: PageContext, files: ModuleApi['vault']): Promise<void> {
  const mine = generation; // noted before the first await, so a reset during any read counts
  const today = ctx.today;
  if (!today) return;
  // The day file is the Journal's: it writes today's (an intention is written into it only from Close the day).
  if ((await files.read(dayPath(today))) === null) await files.write(dayPath(today), newDayText(today));

  const read = async (date: string) => ((await files.read(dayPath(date))) === null ? null : readDoc(files, dayPath(date)));
  // Everything is worked out first and written together, unless the Journal was reset meanwhile.
  const yesterdayLate = needsClosing(await read(addDays(today, -1)));
  const quiet = yesterdayLate ? [] : await quietDays(read, today);
  const monthDue = await monthStartDue(files, today.slice(0, 7));
  const weekDue = await weekCloseDue(files, closableWeek(today, ctx.now.getHours()));
  if (mine !== generation) return;
  Object.assign(found, { yesterdayLate, quiet, monthDue, weekDue });
  closeDayNotice(ctx);
}

/**
 * Month start is due when this month has not started yet and the journal was
 * used for planning before: last month had a plan, or Future holds something
 * for this month. (A routine added mid-month does not start it.)
 */
async function monthStartDue(files: ModuleApi['vault'], month: string): Promise<string | null> {
  if (getMeta(await readPlace(files, monthPlace(month)), 'started')) return null;
  const lastMonthUsed = (await files.read(placePath(monthPlace(previousMonth(month))))) !== null;
  const future = await readPlace(files, 'future');
  const forThisMonth = sectionEntries(future, month).some(({ entry }) => entry.mark !== 'task' || entry.state === 'open');
  return lastMonthUsed || forThisMonth ? month : null;
}

/** Close the week is due when the week can be closed, isn't yet, and one of its days was written. */
async function weekCloseDue(files: ModuleApi['vault'], week: string | null): Promise<string | null> {
  if (!week || getMeta(await readPlace(files, weekPlace(week)), 'closed')) return null;
  for (const date of weekDays(mondayOfWeek(week))) if ((await files.read(dayPath(date))) !== null) return week;
  return null;
}

/** At the close-the-day time, one Windows notification if the day is still open (not after "late"). */
function closeDayNotice(ctx: PageContext) {
  const today = ctx.today;
  const doc = ctx.day(today);
  const key = `closeNotice:${today}`;
  const now = Date.now();
  if (!ctx.prefs.shared.reminders.closeDay || !doc || isClosed(doc) || remembered(key)) return;
  if (now < startOf(today, ctx.clock.closeFrom, ctx.clock)) return;
  remember(key);
  if (now < startOf(today, ctx.clock.lateAfter, ctx.clock)) ctx.notify('Close the day', `${counts(doc).open} open · about 2 min`);
}

function remembered(key: string): boolean {
  try {
    return localStorage.getItem(key) === '1';
  } catch {
    return false;
  }
}
function remember(key: string) {
  try {
    localStorage.setItem(key, '1');
  } catch {
    // Worst case it reminds once more after a restart.
  }
}
