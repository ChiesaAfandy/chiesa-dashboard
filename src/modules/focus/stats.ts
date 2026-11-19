// Focus's history, read from the core's action log (every session is logged
// as {kind: 'focus', item: task, detail: '25 min', at: when it ended}). No
// files of its own: the log is the record.

import { actionDay, type Action } from '../../core/activity';

export interface Session {
  /** The journal day it belongs to. */
  day: string;
  /** Minutes since midnight, start and end. */
  from: number;
  to: number;
  minutes: number;
  task?: string;
  tag?: string;
}

const MINUTES = /^(\d+)\s*min/;

export function sessionsOf(actions: Action[], dayStartsAt = '04:00'): Session[] {
  return actions
    .filter((a) => a.kind === 'focus' && MINUTES.test(a.detail ?? ''))
    .map((a) => {
      const minutes = Number(MINUTES.exec(a.detail!)![1]);
      const end = new Date(a.at);
      const to = end.getHours() * 60 + end.getMinutes();
      return { day: actionDay(a, dayStartsAt), from: Math.max(0, to - minutes), to, minutes, task: a.item, tag: a.tag };
    });
}

export const total = (list: Session[]) => list.reduce((n, s) => n + s.minutes, 0);

/** "2 h 05 min", "50 min". */
export function duration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h} h${m ? ` ${String(m).padStart(2, '0')} min` : ''}` : `${m} min`;
}

/** Minutes per task, most first. */
export function byTask(list: Session[]): Array<{ task: string; tag?: string; minutes: number; count: number }> {
  const map = new Map<string, { task: string; tag?: string; minutes: number; count: number }>();
  for (const s of list) {
    const key = s.task ?? 'No task';
    const row = map.get(key) ?? { task: key, tag: s.tag, minutes: 0, count: 0 };
    row.minutes += s.minutes;
    row.count += 1;
    map.set(key, row);
  }
  return [...map.values()].sort((a, b) => b.minutes - a.minutes);
}

/** Days in a row, ending today (or yesterday, when today has none yet), with at least one session. */
export function streak(days: Set<string>, today: string): number {
  const step = (d: string) => {
    const x = new Date(`${d}T12:00:00`);
    x.setDate(x.getDate() - 1);
    return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  };
  let d = days.has(today) ? today : step(today);
  let n = 0;
  while (days.has(d)) {
    n += 1;
    d = step(d);
  }
  return n;
}

/** The two hours with the most focus: "10.00 – 12.00", or '' with too little to say. */
export function bestHours(list: Session[]): string {
  if (total(list) < 120) return '';
  const hours = new Array(24).fill(0);
  for (const s of list) for (let m = s.from; m < s.to; m++) hours[Math.floor(m / 60) % 24] += 1;
  let best = 0;
  for (let h = 1; h < 23; h++) if (hours[h] + hours[h + 1] > hours[best] + hours[best + 1]) best = h;
  return `${String(best).padStart(2, '0')}.00 – ${String(best + 2).padStart(2, '0')}.00`;
}

export { actionDay };
