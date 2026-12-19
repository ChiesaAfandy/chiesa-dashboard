// A "place" is any journal page a line can live on. Commands take a place
// where Phase 2 took a date, so done, edit, move, archive and Top 3 work the
// same on every page.
//
//   "2026-11-17"     a day         Days/2026/2026-11-17.md      ## Top 3 · ## Log
//   "month:2026-11"  a month plan  Journal/Months/2026-11.md    ## Top 3 · ## Also this month
//   "future"         Future log    Journal/Future.md            ## 2026-12 · ## 2027-01 …
//   "someday"        Someday       Journal/Someday.md           ## Ideas
//   "routines"       Routines      Journal/Routines.md          ## Reminders · ## Routines (habits) · ## Repeating · ## Paused · ## Archived
//   "week:2026-W48"  a week review Journal/Weeks/2026-W48.md     ## Toward · ## Away · ## Targets · ## Next week (Close the week, 1.3.0)

import type { Storage } from '../platform/storage';
import { headings, type Doc } from './format/doc';
import { LOG, TOP3, dateOfPath, dayPath, ensureIds, newDayText } from './format/day';
import { newId } from './format/ids';
import { editDoc, readDoc } from './files';
import { monthName, shortDate } from './dates/time';

export type Place = string;
export type PlaceKind = 'day' | 'month' | 'future' | 'someday' | 'routines' | 'week';

export const ALSO = 'Also this month';
/** A month's targets (milestones, R9 §9): real lines with a tick, in the month's own file, written even before the month starts. */
export const TARGETS = 'Targets';
/** Routines.md: the small things you forget (a nudge at the time; habits are under ROUTINES). */
export const REMINDERS = 'Reminders';
export const IDEAS = 'Ideas';
export const ROUTINES = 'Routines';
/** Routines.md: duties that come back (staff wages, the motorcycle service): written as tasks on their days (1.4.0). */
export const REPEATING = 'Repeating';
export const PAUSED = 'Paused';
export const ARCHIVED = 'Archived';

export const FUTURE = 'Journal/Future.md';
export const SOMEDAY = 'Journal/Someday.md';
export const ROUTINES_FILE = 'Journal/Routines.md';
export const monthPath = (month: string) => `Journal/Months/${month}.md`;
export const monthPlace = (month: string): Place => `month:${month}`;
export const weekPath = (week: string) => `Journal/Weeks/${week}.md`;
export const weekPlace = (week: string): Place => `week:${week}`;
/** A week review's sections. */
export const TOWARD = 'Toward';
export const AWAY = 'Away';
export const NEXT_WEEK = 'Next week';

export const isDay = (text: string) => /^\d{4}-\d{2}-\d{2}$/.test(text);
export const isMonth = (text: string) => /^\d{4}-\d{2}$/.test(text);

export function kindOf(place: Place): PlaceKind {
  if (isDay(place)) return 'day';
  if (place.startsWith('month:')) return 'month';
  if (place.startsWith('week:')) return 'week';
  if (place === 'future' || place === 'someday' || place === 'routines') return place;
  throw new Error(`Unknown page: ${place}`);
}

/** "month:2026-11" → "2026-11". */
export const monthOf = (place: Place) => place.slice('month:'.length);

export function placePath(place: Place): string {
  switch (kindOf(place)) {
    case 'day': return dayPath(place);
    case 'month': return monthPath(monthOf(place));
    case 'future': return FUTURE;
    case 'someday': return SOMEDAY;
    case 'routines': return ROUTINES_FILE;
    case 'week': return weekPath(place.slice('week:'.length));
  }
}

/** Which place a file is (for reloading the screen after a change), or null. */
export function placeOfPath(path: string): Place | null {
  const day = dateOfPath(path);
  if (day) return day;
  const month = /^Journal\/Months\/(\d{4}-\d{2})\.md$/.exec(path)?.[1];
  if (month) return monthPlace(month);
  const week = /^Journal\/Weeks\/(\d{4}-W\d{2})\.md$/.exec(path)?.[1];
  if (week) return weekPlace(week);
  if (path === FUTURE) return 'future';
  if (path === SOMEDAY) return 'someday';
  if (path === ROUTINES_FILE) return 'routines';
  return null;
}

/** What a brand-new file for the place looks like. */
export function newPlaceText(place: Place): string {
  switch (kindOf(place)) {
    case 'day': return newDayText(place);
    case 'month':
      return ['---', `month: ${monthOf(place)}`, 'focus:', 'started:', '---', `## ${TARGETS}`, '', `## ${TOP3}`, '', `## ${ALSO}`, ''].join('\n');
    case 'future': return '# Future\n';
    case 'someday': return `# Someday\n\n## ${IDEAS}\n`;
    case 'routines': return `# Routines\n\n## ${REMINDERS}\n\n## ${ROUTINES}\n\n## ${REPEATING}\n\n## ${PAUSED}\n\n## ${ARCHIVED}\n`;
    case 'week': return ['---', `week: ${place.slice(5)}`, 'from:', 'to:', 'closed:', '---', `## ${TOWARD}`, '', `## ${AWAY}`, '', `## ${TARGETS}`, '', `## ${NEXT_WEEK}`, ''].join('\n');
  }
}

/** The list a plain new line goes to (Future has no default: it needs a month). */
export function mainSection(place: Place): string {
  switch (kindOf(place)) {
    case 'day': return LOG;
    case 'month': return ALSO;
    case 'someday': return IDEAS;
    case 'routines': return ROUTINES;
    case 'week': return NEXT_WEEK;
    case 'future': throw new Error('Future needs a month');
  }
}

/** Pages with a Top 3 (days and months). */
export const hasTop3 = (place: Place) => ['day', 'month'].includes(kindOf(place));

/** How the place is named on screen and in toasts. */
export function placeName(place: Place, today: string): string {
  switch (kindOf(place)) {
    case 'day': return shortDate(place);
    case 'month': return monthName(monthOf(place), today);
    case 'future': return 'Future';
    case 'someday': return 'Someday';
    case 'routines': return 'Routines';
    case 'week': return `Week ${place.slice(-2).replace(/^0/, '')}`;
  }
}

/** How a place is written in a link in Markdown, so Obsidian finds the file. */
export function placeLink(place: Place): string {
  switch (kindOf(place)) {
    case 'day': return place;
    case 'month': return monthOf(place);
    case 'week': return place.slice(5);
    default: return place[0].toUpperCase() + place.slice(1);
  }
}

/** Every line on a list page gets an id; routines get a readable one (^r-…). */
function giveIds(place: Place, doc: Doc): void {
  const kind = kindOf(place);
  if (kind === 'day') ensureIds(doc);
  else if (kind === 'month') ensureIds(doc, [TARGETS, TOP3, ALSO]);
  else if (kind === 'week') return; // a review: plain lines, nothing points at them
  else ensureIds(doc, headings(doc), kind === 'routines' ? () => `r-${newId()}` : newId);
}

export function readPlace(files: Storage, place: Place): Promise<Doc> {
  return readDoc(files, placePath(place), newPlaceText(place));
}

/** Reads the place fresh, changes it, and writes it only if it really changed. */
export function editPlace(files: Storage, place: Place, change: (doc: Doc) => void): Promise<Doc> {
  return editDoc(files, placePath(place), newPlaceText(place), change, { ids: (doc) => giveIds(place, doc) });
}

/**
 * Where something planned for a whole month goes: the month plan when that
 * month has started (this month or earlier), otherwise the Future log.
 */
export function monthTarget(month: string, today: string): { place: Place; section: string } {
  return month <= today.slice(0, 7) ? { place: monthPlace(month), section: ALSO } : { place: 'future', section: month };
}
