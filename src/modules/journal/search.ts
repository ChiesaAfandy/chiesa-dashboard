// The Journal's answer to Search: its own pages (Months, Future, Someday,
// Routines) and, when asked, the Archive. Day files are searched by core.
// Reads through `api.files`, which only sees the Journal folder.

import { headings, parseDoc, sectionEntries, type Doc } from '../../core/format/doc';
import type { Entry } from '../../core/model';
import { ALSO, ARCHIVED, IDEAS, monthPlace, PAUSED, ROUTINES, type Place } from '../../core/places';
import { parseRhythm, rhythmLabel } from '../../core/rules/routines';
import type { ModuleApi } from '../../core/modules';
import { matches, wentNote, type SearchHit, type SearchQuery, type SearchSource } from '../../core/search';
import { TOP3 } from '../../core/format/day';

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
      if (doc) add(lines(doc, TOP3, ALSO), { group: `Month · ${monthLabel(month)}`, order: 1, when: month, place: monthPlace(month) });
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
      for (const [section, word] of [[ROUTINES, ''], [PAUSED, 'paused']] as const) {
        for (const entry of lines(routines, section)) {
          if (!matches(query, entry.text, entry.tag)) continue;
          const rhythm = rhythmLabel(parseRhythm(entry.rhythm)).toLowerCase();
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
