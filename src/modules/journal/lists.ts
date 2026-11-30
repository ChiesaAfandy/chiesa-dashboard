// Reading the Journal's list pages (the files are described in core/places.ts).

import { TICKS } from './commands/routine';
import { top3 } from '../../core/format/day';
import { headings, sectionEntries, type Doc, type EntryAt } from '../../core/format/doc';
import { ALSO, IDEAS, PAUSED, REMINDERS, REPEATING, ROUTINES, TARGETS } from '../../core/places';
import { isDue, slotId, splitRhythm, type TickState } from './rules/routines';
import { headsUps, isRepeat, parseRepeat, taskId } from './rules/repeat';
import { LOG } from '../../core/format/day';
import type { Entry } from '../../core/model';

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

/** Someday: ideas still waiting, the ones planned lately (newest first), and the ones let go this year. */
export function someday(doc?: Doc, today?: string): { ideas: EntryAt[]; picked: EntryAt[]; letGo: EntryAt[]; picks: number } {
  const all = doc ? top(sectionEntries(doc, IDEAS)) : [];
  const yearAgo = today ? `${Number(today.slice(0, 4)) - 1}${today.slice(4)}` : '';
  const picked = all.filter(({ entry }) => entry.state === 'scheduled' || entry.state === 'moved');
  return {
    ideas: all.filter(({ entry }) => entry.state === 'open' || entry.state === 'done'),
    picked: [...picked].reverse().slice(0, 6),
    letGo: all.filter(({ entry }) => entry.state === 'cancelled' && (!entry.archivedAt || entry.archivedAt >= yearAgo)).sort((a, b) => (b.entry.archivedAt ?? '').localeCompare(a.entry.archivedAt ?? '')),
    picks: picked.length,
  };
}

/** The day an idea was written or came to Someday ("from:[[2026-11-21]]"), if known. */
export const somedaySince = (e: Entry) => (e.from && /^\d{4}-\d{2}-\d{2}$/.test(e.from) ? e.from : undefined);

/** Ideas waiting 3 months or more (Start the month's "Still wanted?", R9 §10), oldest first. */
export function staleIdeas(doc: Doc | undefined, today: string, limit = 5): Entry[] {
  const [y, m, d] = today.split('-').map(Number);
  const cut = new Date(y, m - 4, d, 12);
  const before = `${cut.getFullYear()}-${String(cut.getMonth() + 1).padStart(2, '0')}-${String(cut.getDate()).padStart(2, '0')}`;
  return someday(doc).ideas.map(({ entry }) => entry)
    .filter((e) => e.state === 'open' && somedaySince(e) && somedaySince(e)! <= before)
    .sort((a, b) => somedaySince(a)!.localeCompare(somedaySince(b)!))
    .slice(0, limit);
}

export const routines = (doc?: Doc) => (doc ? sectionEntries(doc, ROUTINES).map((e) => e.entry) : []);
export const pausedRoutines = (doc?: Doc) => (doc ? sectionEntries(doc, PAUSED).map((e) => e.entry) : []);

/** Was routine `id` ticked in this day file? */
/** The tick line of a routine on a day, if any. */
export const tickLine = (day: Doc | undefined, id: string) => (day ? sectionEntries(day, TICKS).find(({ entry }) => entry.id === id)?.entry : undefined);
/** Done that day (a planned replacement day doesn't count until it's ticked). */
export const tickedIn = (day: Doc | undefined, id: string) => tickLine(day, id)?.state === 'done';
/** What a day holds for a habit: done · planned (a replacement) · moved (missed, given another day) · skipped. */
export function tickState(day: Doc | undefined, id: string): TickState {
  const e = tickLine(day, id);
  if (!e) return undefined;
  return e.state === 'done' ? 'done' : e.state === 'open' ? 'planned' : e.state === 'cancelled' ? 'skipped' : 'moved';
}
/** The reminders (Routines.md "## Reminders"). */
/** Repeating tasks (1.4.0): each with its rule. */
export const repeating = (doc?: Doc) => (doc ? top(sectionEntries(doc, REPEATING)).map(({ entry }) => entry).filter((e) => e.id && isRepeat(e.rhythm)).map((e) => ({ entry: e, id: e.id!, text: e.text, rep: parseRepeat(e.rhythm!) })) : []);
export const reminders = (doc?: Doc) => (doc ? top(sectionEntries(doc, REMINDERS)).map(({ entry }) => entry) : []);

/** Today's reminder times not ticked yet, for the Timeline's Still to come (1.2.9). */
export function openReminderTimes(list: Doc | undefined, day: Doc | undefined, date: string): Array<{ time: string; text: string }> {
  const out: Array<{ time: string; text: string }> = [];
  for (const r of reminders(list)) {
    const { rhythm, times } = splitRhythm(r.rhythm);
    if (!r.id || !isDue(rhythm, date, () => false)) continue;
    for (const t of times) if (!tickedIn(day, slotId(r.id, t))) out.push({ time: t, text: r.text });
  }
  return out;
}

/**
 * Heads-ups for today (1.4.0): repeating times within their "ahead" days. Once the month has started the
 * time is a real task, so it shows only while that task is still open on its day (skipped or done: no chip).
 */
export function coming(list: Doc | undefined, today: string, day: (date: string) => Doc | undefined, started: (month: string) => boolean) {
  return headsUps(repeating(list).map((r) => ({ id: r.id, text: r.text, rep: r.rep })), today).filter((h) => {
    if (!started(h.date.slice(0, 7))) return true;
    const doc = day(h.date);
    return !!doc && sectionEntries(doc, LOG).some(({ entry }) => entry.id === taskId(h.id, h.date) && entry.state === 'open');
  });
}
