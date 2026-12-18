// The day clock. A journal day does not end at midnight: it runs from the
// "day starts at" time (04:00) to the same time the next morning, so a line
// written at 02:30 still belongs to yesterday's page.

export interface DayClock {
  /** "04:00" */
  dayStartsAt: string;
  /** "21:00": from here the app offers Close the day. */
  closeFrom: string;
  /** "01:00": a day not closed by now is late. */
  lateAfter: string;
  /** Bedtime shown at the end of the Timeline ("Lights out"). */
  lightsOut: string;
  /** The clock face: "18.45" (true) or "6.45 PM" (false, the default). */
  hour24?: boolean;
}

export const DEFAULT_CLOCK: DayClock = { dayStartsAt: '04:00', closeFrom: '21:00', lateAfter: '01:00', lightsOut: '23:30' };

/** "2026-11-17" for a Date, in local time. */
export function isoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Which day page is "today" right now. Between midnight and the day start (04:00) it's still
 * yesterday, unless yesterday is already closed: then the new date starts right away
 * (28 Nov: "if I close the day already, it goes to the next day right away").
 */
export function journalDate(now: Date, clock: DayClock = DEFAULT_CLOCK, closed?: (date: string) => boolean): string {
  const minutes = now.getHours() * 60 + now.getMinutes();
  if (minutes >= minutesOf(clock.dayStartsAt)) return isoDate(now);
  const day = new Date(now);
  day.setDate(day.getDate() - 1);
  const yesterday = isoDate(day);
  return closed?.(yesterday) ? isoDate(now) : yesterday;
}

/** "16.10": how times are written in files. */
export function fileTime(now: Date): string {
  return `${String(now.getHours()).padStart(2, '0')}.${String(now.getMinutes()).padStart(2, '0')}`;
}

/** A local Date for "2026-11-17" (noon, so no timezone edge can shift the day). */
export function dateOf(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12);
}

export function greeting(now: Date): string {
  const hour = now.getHours();
  if (hour >= 4 && hour < 11) return 'good morning';
  if (hour >= 11 && hour < 15) return 'good afternoon';
  if (hour >= 15 && hour < 22) return 'good evening';
  return 'good night';
}

/** "2026-11-17" plus or minus days. */
export function addDays(iso: string, days: number): string {
  const date = dateOf(iso);
  date.setDate(date.getDate() + days);
  return isoDate(date);
}

/** "2026-12" for the month after the one `iso` is in. */
export function nextMonth(iso: string): string {
  const date = dateOf(iso.slice(0, 7) + '-01');
  date.setMonth(date.getMonth() + 1);
  return isoDate(date).slice(0, 7);
}

/** "Fri 21 Nov" */
export function shortDate(iso: string, today?: string): string {
  const date = dateOf(iso);
  // Another year says so ("Mon 4 Oct 2027"; report 26 Nov: a move landed a year off without showing it).
  const year = today && iso.slice(0, 4) !== today.slice(0, 4) ? ` ${iso.slice(0, 4)}` : '';
  return `${date.toLocaleDateString('en-GB', { weekday: 'short' })} ${date.getDate()} ${date.toLocaleDateString('en-GB', { month: 'short' })}${year}`;
}

/** "Tuesday 17 November" */
export function longDate(iso: string): string {
  const date = dateOf(iso);
  return `${date.toLocaleDateString('en-GB', { weekday: 'long' })} ${date.getDate()} ${date.toLocaleDateString('en-GB', { month: 'long' })}`;
}

/** "December" for "2026-12", with the year when it is not this year's. */
export function monthName(month: string, today: string): string {
  const name = dateOf(`${month}-01`).toLocaleDateString('en-GB', { month: 'long' });
  return month.slice(0, 4) === today.slice(0, 4) ? name : `${name} ${month.slice(0, 4)}`;
}

/** Minutes since midnight. */
export function minutesOf(time: string): number {
  const [h, m] = time.split(/[.:]/).map(Number);
  return h * 60 + m;
}
