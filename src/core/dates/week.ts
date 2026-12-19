// Where the week starts (foundation B2.7): Monday, written once. Every "which day of the week" for a
// calendar row asks here; a routine's own days (Sunday = 0, as in the files) stay `getDay()`.
import { addDays, dateOf } from './time';

/** 0 for Monday … 6 for Sunday. */
export function weekdayIndex(date: Date): number {
  return (date.getDay() + 6) % 7;
}

/** The Monday of the week "2026-12-19" is in. */
export function mondayOf(iso: string): string {
  return addDays(iso, -weekdayIndex(dateOf(iso)));
}
