// What the Calendar suggests for the chip beside the clock: the first thing
// planned in the coming week, once today has nothing left.
//
//   "Wed 18 · 10.00 Tomodachi menu board handover · tomorrow"  → Agenda peek
//
// It ranks 80: after anything today (events, Close the day, a Top 3 task),
// before the Journal's "Nothing else today" (90). The chip treats it as
// something waiting, so little reminders only roll over it once in a while.

import { sheetOpen } from '../../core/rules/sheets';
import { RANK } from '../../core/rules/ranks';
import type { DateItem, NextUp, PageContext } from '../../core/modules';
import { addDays, shortDate } from '../../core/rules/time';

// The days ahead are read from files (async); the chip asks synchronously, so
// the answer is kept here and refreshed when the day or the vault changes.
let found = $state<{ key: string; item: DateItem | null }>({ key: '', item: null });
let asked = '';
/** Goes up with each reset: an answer asked for before it is thrown away. */
let generation = 0;
/** Forgets the last answer (the module's reset): the next ask reads the days again. */
export function resetCalendarNext(): void {
  generation++;
  found = { key: '', item: null };
  asked = '';
}

export function calendarNext(ctx: PageContext): NextUp | null {
  const today = ctx.today;
  if (!today) return null;
  const key = `${today}:${ctx.version}`;
  if (asked !== key) {
    asked = key;
    const mine = generation;
    void ctx.between(addDays(today, 1), addDays(today, 7)).then((items) => {
      if (asked !== key || mine !== generation) return; // a newer ask, or a reset, came first: a late answer doesn't overwrite it
      const first = items
        .filter((i) => i.kind !== 'info')
        .sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? '99').localeCompare(b.time ?? '99'))[0];
      found = { key, item: first ?? null };
    });
  }
  const item = found.item;
  if (!item || item.date <= today) return null;
  const days = Math.round((new Date(`${item.date}T12:00:00`).getTime() - new Date(`${today}T12:00:00`).getTime()) / 86_400_000);
  return {
    rank: RANK.comingWeek,
    kind: 'upcoming',
    text: `${shortDate(item.date).replace(/ \w+$/, '')} · ${item.time ? `${item.time} ` : ''}${item.title}`,
    side: days === 1 ? 'tomorrow' : `in ${days} days`,
    open: () => ctx.peek('calendar', 'coming'),
    isOpen: () => sheetOpen(ctx.view.lanes, 'calendar', 'coming'),
    close: () => ctx.close('calendar'),
    module: 'calendar',
  };
}
