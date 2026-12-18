// Focus sessions for a stretch of days, from the action log (this month and,
// when needed, the one before).
import type { PageContext } from '../../core/modules';
import { sessionsOf, type Session } from './stats';
import { weekdayIndex } from '../../core/dates';

export async function loadSessions(ctx: PageContext, months = 2): Promise<Session[]> {
  const d = new Date(`${ctx.today}T12:00:00`);
  const list: string[] = [];
  for (let i = 0; i < months; i++) {
    list.unshift(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    d.setMonth(d.getMonth() - 1);
  }
  const actions = (await Promise.all(list.map((m) => ctx.actions(m)))).flat();
  return sessionsOf(actions, ctx.clock.dayStartsAt);
}

/** Monday … Sunday of today's week. */
export function weekOf(today: string): string[] {
  const d = new Date(`${today}T12:00:00`);
  d.setDate(d.getDate() - (weekdayIndex(d)));
  return Array.from({ length: 7 }, (_, i) => {
    const x = new Date(d);
    x.setDate(d.getDate() + i);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  });
}
