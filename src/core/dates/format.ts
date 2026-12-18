// How dates are written on screen (foundation B2.7): one place, British English, the same strings as
// before G7. Times are showtime's (12 or 24 h from Settings); "Fri 21 Nov" is time.ts' shortDate.
export type DateFormat =
  | 'weekday' // "Fri"
  | 'weekdayLong' // "Friday"
  | 'weekdayDay' // "Friday 21"
  | 'weekdayDayMonth' // "Fri 21 Nov"
  | 'weekdayDayMonthLong' // "Friday 21 November"
  | 'dayMonth' // "21 Nov"
  | 'month' // "November"
  | 'monthShort' // "Nov"
  | 'monthYear'; // "November 2026"

const OPTIONS: Record<DateFormat, Intl.DateTimeFormatOptions> = {
  weekday: { weekday: 'short' },
  weekdayLong: { weekday: 'long' },
  weekdayDay: { weekday: 'long', day: 'numeric' },
  weekdayDayMonth: { weekday: 'short', day: 'numeric', month: 'short' },
  weekdayDayMonthLong: { weekday: 'long', day: 'numeric', month: 'long' },
  dayMonth: { day: 'numeric', month: 'short' },
  month: { month: 'long' },
  monthShort: { month: 'short' },
  monthYear: { month: 'long', year: 'numeric' },
};

/** A Date, or "2026-11-21", or a month "2026-11" (read as its first day, at noon). */
export function writeDate(when: Date | string, how: DateFormat): string {
  const date = typeof when === 'string' ? new Date(`${when.length === 7 ? `${when}-01` : when.slice(0, 10)}T12:00:00`) : when;
  return date.toLocaleDateString('en-GB', OPTIONS[how]);
}
