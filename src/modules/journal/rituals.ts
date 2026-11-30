// When the bigger rituals are due (1.4.0, gap 1 of the 30 Nov synergy check): Close the week and Start the
// month show on the Timeline and the Calendar, not only on the Month page and the dock.
//   Close the week   Sunday at 18.00; Monday to Wednesday still due (at Close the day's time) until closed.
//   Start the month  the month's last day, at Close the day's time, until the next month is started.

import { addDays, dateOf, nextMonth } from '../../core/rules/time';
import { closableWeek, weekId, weekName } from './rules/week';

export interface DueRitual { date: string; time: string; text: string; ritual: 'weekClose' | 'monthStart' }

const monthWord = (m: string) => new Date(`${m}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long' });

/**
 * The rituals on the days from..to. `closed(week)` and `started(month)` say what's already done;
 * `today`/`hour` decide Monday to Wednesday's "still due" (only today shows it).
 */
export function dueRituals(from: string, to: string, opts: { today: string; hour: number; closeFrom: string; closed: (week: string) => boolean; started: (month: string) => boolean }): DueRitual[] {
  const out: DueRitual[] = [];
  const at = opts.closeFrom.replace(':', '.');
  for (let d = from; d <= to; d = addDays(d, 1)) {
    if (d < addDays(opts.today, -1)) continue;
    const day = dateOf(d).getDay();
    if (day === 0 && !opts.closed(weekId(d))) out.push({ date: d, time: '18.00', text: `Close ${weekName(weekId(d))}`, ritual: 'weekClose' });
    if (d === opts.today && day >= 1 && day <= 3) {
      const week = closableWeek(d, opts.hour);
      if (week && !opts.closed(week)) out.push({ date: d, time: at, text: `Close ${weekName(week)}`, ritual: 'weekClose' });
    }
    if (addDays(d, 1).slice(0, 7) !== d.slice(0, 7)) {
      const next = nextMonth(`${d.slice(0, 7)}-01`);
      if (!opts.started(next)) out.push({ date: d, time: at, text: `Start ${monthWord(next)}`, ritual: 'monthStart' });
    }
  }
  return out;
}

import type { PageContext } from '../../core/modules';
import { getMeta } from '../../core/format/doc';
import { monthPlace, weekPlace } from '../../core/places';

/** The pages `ritualsToday` reads (call in an $effect). */
export function ensureRitualPages(ctx: PageContext): void {
  const t = ctx.today;
  void ctx.ensurePage(weekPlace(weekId(t)));
  void ctx.ensurePage(weekPlace(weekId(addDays(t, -7))));
  void ctx.ensurePage(monthPlace(nextMonth(`${t.slice(0, 7)}-01`)));
}

/** Today's due rituals for the Timeline. */
export function ritualsToday(ctx: PageContext): DueRitual[] {
  void ctx.version;
  return dueRituals(ctx.today, ctx.today, {
    today: ctx.today,
    hour: ctx.now.getHours(),
    closeFrom: ctx.clock.closeFrom,
    closed: (w) => { const doc = ctx.page(weekPlace(w)); return !!doc && !!getMeta(doc, 'closed'); },
    started: (m) => { const doc = ctx.page(monthPlace(m)); return !!doc && !!getMeta(doc, 'started'); },
  });
}
