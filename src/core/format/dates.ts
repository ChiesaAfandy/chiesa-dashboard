// Day words typed in a line: "today", "tomorrow", "fri", "21 nov", "nov 21",
// "next week". Each turns into a real date. A date already past this year
// means next year ("14 jan" typed in November is next January).

import { addDays, dateOf, isoDate } from '../rules/time';

const WEEKDAYS: Record<string, number> = {
  sun: 0, sunday: 0, mon: 1, monday: 1, tue: 2, tues: 2, tuesday: 2,
  wed: 3, wednesday: 3, thu: 4, thur: 4, thurs: 4, thursday: 4,
  fri: 5, friday: 5, sat: 6, saturday: 6,
};
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MONTH = String.raw`(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*`;

export interface FoundDate {
  date: string;
  /** Where the words were in the text, so they can be cut out. */
  start: number;
  end: number;
}

function dayOfMonth(day: number, month: number, today: string): string | null {
  const year = Number(today.slice(0, 4));
  const candidate = new Date(year, month, day, 12);
  if (candidate.getMonth() !== month) return null; // "31 feb"
  if (isoDate(candidate) < today) candidate.setFullYear(year + 1);
  return isoDate(candidate);
}

/** Finds the first day word in `text`, relative to `today`. */
export function findDate(text: string, today: string): FoundDate | null {
  const lower = text.toLowerCase();
  const found = (date: string | null, match: RegExpExecArray) =>
    date ? { date, start: match.index + (match[0].length - match[0].trimStart().length), end: match.index + match[0].length } : null;

  const patterns: Array<[RegExp, (m: RegExpExecArray) => string | null]> = [
    [/(?:^|\s)(today|tdy)(?=\s|$)/, () => today],
    [/(?:^|\s)(tomorrow|tmrw|tmr|besok)(?=\s|$)/, () => addDays(today, 1)],
    [/(?:^|\s)next week(?=\s|$)/, () => addDays(today, ((8 - dateOf(today).getDay()) % 7) || 7)],
    [new RegExp(String.raw`(?:^|\s)(\d{1,2}) ${MONTH}(?=\s|$)`), (m) => dayOfMonth(Number(m[1]), MONTHS.indexOf(m[2]), today)],
    [new RegExp(String.raw`(?:^|\s)${MONTH} (\d{1,2})(?=\s|$)`), (m) => dayOfMonth(Number(m[2]), MONTHS.indexOf(m[1]), today)],
    [
      /(?:^|\s)(sun|sunday|mon|monday|tue|tues|tuesday|wed|wednesday|thu|thur|thurs|thursday|fri|friday|sat|saturday)(?=\s|$)/,
      (m) => addDays(today, (WEEKDAYS[m[1]] - dateOf(today).getDay() + 7) % 7),
    ],
  ];

  let best: FoundDate | null = null;
  for (const [pattern, toDate] of patterns) {
    const match = pattern.exec(lower);
    const hit = match && found(toDate(match), match);
    if (hit && (!best || hit.start < best.start)) best = hit;
  }
  return best;
}

export interface FoundMonth {
  month: string;
  start: number;
  end: number;
}

/**
 * A month word on its own ("jan", "december", "next month"): the next time
 * that month comes, this month included. Used on the Future and Month pages.
 */
export function findMonth(text: string, today: string): FoundMonth | null {
  const lower = text.toLowerCase();
  const year = Number(today.slice(0, 4));
  const now = Number(today.slice(5, 7)) - 1;
  const next = /(?:^|\s)next month(?=\s|$)/.exec(lower);
  const word = new RegExp(String.raw`(?:^|\s)(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)(?:uary|ruary|ch|il|e|y|ust|tember|ober|ember)?(?=\s|$)`).exec(lower);
  const match = next ?? word;
  if (!match) return null;
  const index = next ? now + 1 : MONTHS.indexOf(word![1]);
  const y = year + (index < now ? 1 : 0) + (index > 11 ? 1 : 0);
  const month = `${y}-${String((index % 12) + 1).padStart(2, '0')}`;
  const start = match.index + (match[0].length - match[0].trimStart().length);
  return { month, start, end: match.index + match[0].length };
}
