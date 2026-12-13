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
}

export const DEFAULT_CLOCK: DayClock = { dayStartsAt: '04:00', closeFrom: '21:00', lateAfter: '01:00' };

function minutesOf(time: string): number {
  const [h, m] = time.split(/[.:]/).map(Number);
  return h * 60 + m;
}

/** "2026-11-17" for a Date, in local time. */
export function isoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** Which day page is "today" right now. */
export function journalDate(now: Date, clock: DayClock = DEFAULT_CLOCK): string {
  const minutes = now.getHours() * 60 + now.getMinutes();
  const day = new Date(now);
  if (minutes < minutesOf(clock.dayStartsAt)) day.setDate(day.getDate() - 1);
  return isoDate(day);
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
