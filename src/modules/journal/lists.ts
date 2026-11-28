// Reading the Journal's list pages (the files are described in core/places.ts).

import { TICKS } from './commands/routine';
import { top3 } from '../../core/format/day';
import { headings, sectionEntries, type Doc, type EntryAt } from '../../core/format/doc';
import { ALSO, IDEAS, PAUSED, ROUTINES, TARGETS } from '../../core/places';

const top = (entries: EntryAt[]) => entries.filter(({ entry }) => entry.indent === 0);

export const monthTop3 = (doc?: Doc) => (doc ? top3(doc) : []);
/** The rest of the month plan (Top 3 lines are marked in place and shown above it). */
export const monthAlso = (doc?: Doc) => (doc ? top(sectionEntries(doc, ALSO)).filter(({ entry }) => !entry.top) : []);

/** A month's targets (its milestones). */
export const monthTargets = (doc?: Doc) => (doc ? top(sectionEntries(doc, TARGETS)) : []);

/** Future log: the lines under one "## 2026-12" heading. */
export const futureMonth = (doc: Doc | undefined, month: string) => (doc ? top(sectionEntries(doc, month)) : []);
/** Months that have a heading in the Future log, including past ones left behind. */
export const futureMonths = (doc?: Doc) => (doc ? headings(doc).filter((h) => /^\d{4}-\d{2}$/.test(h)) : []);

/** Someday: ideas still waiting, and the ones planned lately (newest first). */
export function someday(doc?: Doc): { ideas: EntryAt[]; picked: EntryAt[] } {
  const all = doc ? top(sectionEntries(doc, IDEAS)) : [];
  return {
    ideas: all.filter(({ entry }) => entry.state !== 'scheduled' && entry.state !== 'moved'),
    picked: all.filter(({ entry }) => entry.state === 'scheduled' || entry.state === 'moved').reverse().slice(0, 6),
  };
}

export const routines = (doc?: Doc) => (doc ? sectionEntries(doc, ROUTINES).map((e) => e.entry) : []);
export const pausedRoutines = (doc?: Doc) => (doc ? sectionEntries(doc, PAUSED).map((e) => e.entry) : []);

/** Was routine `id` ticked in this day file? */
export const tickedIn = (day: Doc | undefined, id: string) => !!day && sectionEntries(day, TICKS).some(({ entry }) => entry.id === id);
