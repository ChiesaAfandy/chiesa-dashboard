// What the evening drawer and the dock reminder show right now.
// Order: yesterday not closed (red) → quiet days (purple) → Month start (by day) → today's phase.

import { dayPhase } from '../core/rules/day';
import { addDays } from '../core/rules/time';
import { clock } from './clock.svelte';
import { journal } from './journal.svelte';
import { settings } from './settings.svelte';

export type EveningKind = 'day' | 'close' | 'late' | 'closed' | 'yesterday' | 'quiet' | 'month';

export interface Evening {
  kind: EveningKind;
  /** The day the ritual is for. */
  date?: string;
  dates?: string[];
  /** Month start: the month to plan ("2026-12"). */
  month?: string;
}

/** Read inside a $derived: it follows the clock and the day files. */
export function currentEvening(): Evening {
  const today = journal.today;
  if (!today) return { kind: 'day' };
  if (journal.yesterdayLate) return { kind: 'yesterday', date: addDays(today, -1) };
  if (journal.quiet.length) return { kind: 'quiet', dates: [...journal.quiet] };
  const phase = dayPhase(journal.days[today], clock.now, settings.clock);
  // Month start waits for the daytime; the evening belongs to Close the day.
  if (phase === 'open' && journal.monthDue) return { kind: 'month', month: journal.monthDue };
  return { kind: phase === 'open' ? 'day' : phase, date: today };
}

export const isLate = (evening: Evening) => evening.kind === 'late' || evening.kind === 'yesterday';
