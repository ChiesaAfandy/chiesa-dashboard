// The Journal's answer to Search: its own pages (Months, Future, Someday,
// Routines) and, when asked, the Archive. Day files are searched by core.
// Reads through `api.files`, which only sees the Journal folder.

import { headings, parseDoc, sectionEntries, type Doc } from '../../core/format/doc';
import type { Entry } from '../../core/model';
import { ALSO, ARCHIVED, AWAY, IDEAS, monthPlace, NEXT_WEEK, PAUSED, REMINDERS, REPEATING, ROUTINES, TARGETS, TOWARD, type Place } from '../../core/places';
import { getMeta } from '../../core/format/doc';
import { isRepeat, parseRepeat, repeatLabel } from './rules/repeat';
import { mondayOfWeek, weekName } from './rules/week';
import { addDays } from '../../core/rules/time';
import { parseRhythm, rhythmLabel } from './rules/routines';
import type { ModuleApi } from '../../core/modules';
import { dayDoc, dayFilesBetween } from '../../core/dates';
import { sectionText } from '../../core/format/doc';
import { shortDate } from '../../core/rules/time';
import { matches, wentNote, type SearchHit, type SearchQuery, type SearchSource } from '../../core/search';
import { MIND } from './commands/day';
import { LOG, TOP3 } from '../../core/format/day';

const monthLabel = (month: string) => new Date(`${month}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });

/** Where an archived line came from: from:[[2026-11-16]] → that day; [[Future#2026-12]] → Future. */
function cameFrom(entry: Entry): Place {
  const link = entry.from ?? '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(link)) return link;
  if (/^\d{4}-\d{2}$/.test(link)) return monthPlace(link);
  if (link.startsWith('Future')) return 'future';
  if (link.startsWith('Someday')) return 'someday';
  if (link.startsWith('Routines')) return 'routines';
  return 'someday';
}

export function journalSearchSource(files: ModuleApi['files']): SearchSource {
  const read = async (path: string): Promise<Doc | null> => {
    const text = await files.read(path);
    return text === null ? null : parseDoc(text);
  };
  const lines = (doc: Doc, ...sections: string[]) => sections.flatMap((s) => sectionEntries(doc, s)).map(({ entry }) => entry);

  return async (query: SearchQuery) => {
    const hits: SearchHit[] = [];
    const add = (entries: Entry[], hit: Omit<SearchHit, 'entry'>) => {
      for (const entry of entries) {
        if (matches(query, entry.text, entry.tag)) hits.push({ note: wentNote(entry), ...hit, entry });
      }
    };

    // Month pages, newest first.
    for (const name of await files.list('Months')) {
      const month = name.replace(/\.md$/, '');
      if (!/^\d{4}-\d{2}$/.test(month)) continue;
      const doc = await read(`Months/${name}`);
      if (!doc) continue;
      const group = `Month · ${monthLabel(month)}`;
      add(lines(doc, TOP3, ALSO), { group, order: 1, when: month, place: monthPlace(month) });
      // Its targets and its focus too (1.4.0, synergy gap 2).
      for (const entry of lines(doc, TARGETS)) if (matches(query, entry.text, entry.tag)) hits.push({ group, order: 1, when: month, place: monthPlace(month), entry, note: 'target' });
      const focus = getMeta(doc, 'focus');
      if (focus && matches(query, focus)) hits.push({ group, order: 1, when: month, place: monthPlace(month), entry: { mark: 'note', state: 'open', text: focus, indent: 0 }, note: 'focus' });
    }

    // Week reviews (Close the week): found on the month the week belongs to, where "Open the review" shows it.
    for (const name of await files.list('Weeks').catch(() => [] as string[])) {
      const week = name.replace(/\.md$/, '');
      if (!/^\d{4}-W\d{2}$/.test(week)) continue;
      const doc = await read(`Weeks/${name}`);
      if (!doc) continue;
      const month = addDays(mondayOfWeek(week), 3).slice(0, 7);
      for (const [section, word] of [[TOWARD, 'toward'], [AWAY, 'away'], [TARGETS, 'target'], [NEXT_WEEK, 'next week']] as const) {
        for (const entry of lines(doc, section)) if (matches(query, entry.text, entry.tag)) hits.push({ group: `${weekName(week)} review`, order: 1, when: month, place: monthPlace(month), entry, note: word });
      }
    }

    const future = await read('Future.md');
    if (future) {
      for (const month of headings(future).filter((h) => /^\d{4}-\d{2}$/.test(h))) {
        add(lines(future, month), { group: `Future · ${monthLabel(month)}`, order: 2, when: `9${month}`, place: 'future' });
      }
    }

    const someday = await read('Someday.md');
    if (someday) add(lines(someday, IDEAS), { group: 'Someday', order: 3, place: 'someday' });

    const routines = await read('Routines.md');
    if (routines) {
      for (const [section, word] of [[REMINDERS, ''], [ROUTINES, ''], [REPEATING, ''], [PAUSED, 'paused']] as const) {
        for (const entry of lines(routines, section)) {
          if (!matches(query, entry.text, entry.tag)) continue;
          const rhythm = isRepeat(entry.rhythm) ? repeatLabel(parseRepeat(entry.rhythm!)) : rhythmLabel(parseRhythm(entry.rhythm)).toLowerCase();
          hits.push({ group: 'Routines', order: 4, place: 'routines', entry, note: word || rhythm });
        }
      }
    }

    if (query.archived) {
      for (const name of await files.list('Archive')) {
        const month = name.replace(/\.md$/, '');
        const doc = await read(`Archive/${name}`);
        if (!doc) continue;
        for (const entry of lines(doc, ARCHIVED)) {
          if (matches(query, entry.text, entry.tag)) {
            hits.push({ group: `Archive · ${monthLabel(month)}`, order: 5, when: month, place: cameFrom(entry), entry, note: 'archived', archived: true });
          }
        }
      }
    }
    return hits;
  };
}

/** The day files' answer: their Top 3 and Log lines (and notes under them), and "On my mind". */
/** The day files: their Top 3 and Log lines (and notes under them), and "On my mind". `files` sees Days/. */
export function daySearchSource(files: ModuleApi['vault']): SearchSource {
  return async (query) => {
    const hits: SearchHit[] = [];
    const lastYear = Number(query.today.slice(0, 4)) + 1;
    for (const date of await dayFilesBetween(files, '2000-01-01', `${lastYear}-12-31`)) {
      const doc = await dayDoc(files, date);
      if (!doc) continue;
      const group = `Day · ${shortDate(date)}`;
      for (const { entry } of [...sectionEntries(doc, TOP3), ...sectionEntries(doc, LOG)]) {
        if (matches(query, entry.text, entry.tag)) hits.push({ group, order: 0, when: date, place: date, entry, note: wentNote(entry) });
      }
      for (const line of sectionText(doc, MIND).split('\n')) {
        if (line.trim() && matches(query, line)) {
          hits.push({ group, order: 0, when: date, place: date, entry: { mark: 'note', state: 'open', text: line.trim(), indent: 0 }, note: 'on my mind' });
        }
      }
    }
    return hits;
  };
}
