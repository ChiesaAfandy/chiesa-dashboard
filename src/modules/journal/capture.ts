import { showTime } from '../../core/rules/showtime.svelte';
// Where a captured line goes, and how to say it before Enter. Shared by every
// capture surface: the Capture panel, the small Ctrl+Alt+. window and the
// Full page's bar.
//
//   "Call Rina #wo"           → the page it was typed on (Capture: Today)
//   "/t …" "/f …" "/s …" "/r …" → Today · Future · Someday · a Routine
//   "Dentist fri 15.00"       → a typed date wins: that day's log
//
// Pure: it returns the command to run; the caller runs it.

import { parseDraft } from '../../core/format/draft';
import type { Mark } from '../../core/model';
import { monthPlace } from '../../core/places';
import { monthName, nextMonth, shortDate } from '../../core/rules/time';

/** Pages a capture can land on. */
export type CapturePage = 'day' | 'month' | 'future' | 'someday' | 'routines';

export interface CaptureRoute {
  /** The text without its prefix. Empty = nothing to add. */
  body: string;
  /** Where it lands, said like the preview chip: "Today's log · task · Wo". */
  where: string;
  /** The page it lands on (after the prefix). */
  to: CapturePage;
  /** The command that adds it. */
  name: 'entry.add' | 'routine.add';
  params: Record<string, unknown>;
}

const PREFIX: Record<string, CapturePage> = { '/t': 'day', '/f': 'future', '/s': 'someday', '/r': 'routines' };

/** The prefix at the start ("/s pottery" → "/s"), if any. */
export function capturePrefix(text: string): string | undefined {
  return /^\/[tfsr](?=\s|$)/.exec(text.trimStart())?.[0];
}

const tagName = (tag?: string) => (tag ? tag[0].toUpperCase() + tag.slice(1) : '');
const joined = (...parts: string[]) => parts.filter(Boolean).join(' · ');

/**
 * Works out where `text` goes.
 * @param page  the page it is typed on (the Capture panel and window use 'day')
 * @param date  the day or month shown on that page; missing = today
 * @param mark  the mark picked in the panel (Tab); the Full page bar uses 'task'
 */
export function routeCapture(text: string, today: string, page: CapturePage = 'day', date?: string, mark: Mark = 'task'): CaptureRoute {
  const prefix = capturePrefix(text);
  const to = prefix ? PREFIX[prefix] : page;
  const body = (prefix ? text.trimStart().slice(prefix.length) : text).trim();
  const draft = parseDraft(mark, body, today, { months: to === 'future' || to === 'month', ignoreDate: to === 'someday' || to === 'routines' });
  const tag = tagName(draft.entry.tag);
  const kind = draft.entry.mark === 'event' ? joined('event', showTime(draft.entry.time ?? '')) : draft.entry.mark === 'mood' ? 'mood' : draft.entry.mark;

  if (to === 'routines') {
    return { body, to, where: 'a new routine · every day', name: 'routine.add', params: { text: body, rhythm: 'daily' } };
  }
  if (to === 'someday') {
    return { body, to, where: joined('Someday', 'an idea', tag), name: 'entry.add', params: { date: 'someday', mark, text: body } };
  }
  if (to === 'future') {
    const where = draft.date ? joined(shortDate(draft.date), kind, tag) : joined('Future', monthName(draft.month ?? nextMonth(today), today), tag);
    return { body, to, where, name: 'entry.add', params: { date: 'future', mark, text: body } };
  }
  if (to === 'month') {
    const month = (date ?? today).slice(0, 7);
    const where = draft.date ? joined(shortDate(draft.date), kind, tag) : joined(monthName(month, today), 'also this month', tag);
    return { body, to, where, name: 'entry.add', params: { date: monthPlace(month), mark, text: body } };
  }
  // A day: "/t" always means today; otherwise the day on screen.
  const onDay = prefix === '/t' ? today : (date ?? today);
  const day = draft.date ?? onDay;
  const where = joined(day === today ? "Today's log" : `${shortDate(day)} log`, kind, tag);
  return { body, to: 'day', where, name: 'entry.add', params: { date: onDay, mark, text: body } };
}
