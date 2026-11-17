// Search: "where did I write that?" Every module can answer through
// `api.search.provide`; the day files answer here, in core (like the date
// spine). A hit is one line, grouped by the page it is on.
//
// Matching is plain: every typed word must appear in the line (any order,
// case and accents ignored). "vit jap" finds "Japanese vitamins".

import type { Storage } from '../platform/storage';
import { dayDoc, dayFilesBetween } from './dates';
import { LOG, TOP3 } from './format/day';
import { sectionEntries, sectionText } from './format/doc';
import { MIND } from './commands/day';
import type { Entry } from './model';
import type { Place } from './places';
import { shortDate } from './rules/time';

export interface SearchHit {
  /** The heading it is listed under: "Day · Tue 17", "Someday", "Month · October". */
  group: string;
  /** Groups are listed by this (days 0, then the module's pages), then newest first by `when`. */
  order: number;
  /** A date or month for ordering inside the same order ("2026-11-17"). */
  when?: string;
  /** Where the line lives; opening the hit opens this page. */
  place: Place;
  entry: Entry;
  /** A small word on the right: "moved to Nov", "every day", "on my mind". */
  note?: string;
  /** From the archive: shown faint, opens the page it came from. */
  archived?: boolean;
}

export interface SearchQuery {
  words: string[];
  /** Also look in the archive. */
  archived: boolean;
  today: string;
}

export type SearchSource = (query: SearchQuery) => Promise<SearchHit[]>;

/** Lowercase, accents off ("café" → "cafe"), so matching is forgiving. */
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

export function queryOf(text: string, today: string, archived = false): SearchQuery {
  return { words: plain(text).split(/\s+/).filter(Boolean), archived, today };
}

/** True when every word appears somewhere in the text (or its tag: "#wo"). */
export function matches(query: SearchQuery, text: string, tag?: string): boolean {
  if (!query.words.length) return false;
  const haystack = plain(`${text} ${tag ? `#${tag}` : ''}`);
  return query.words.every((word) => haystack.includes(word));
}

/** All hits from all sources, in reading order, at most `limit`. */
export async function searchAll(sources: SearchSource[], query: SearchQuery, limit = 60): Promise<SearchHit[]> {
  if (!query.words.length) return [];
  const all = (await Promise.all(sources.map((source) => source(query).catch(() => [])))).flat();
  all.sort((a, b) => a.order - b.order || (b.when ?? '').localeCompare(a.when ?? ''));
  return all.slice(0, limit);
}

/** Groups hits under their heading, keeping the order. */
export function grouped(hits: SearchHit[]): Array<{ group: string; hits: SearchHit[] }> {
  const groups: Array<{ group: string; hits: SearchHit[] }> = [];
  for (const hit of hits) {
    const last = groups.at(-1);
    if (last && last.group === hit.group) last.hits.push(hit);
    else groups.push({ group: hit.group, hits: [hit] });
  }
  return groups;
}

/** "moved to Fri 21" / "moved to November" for lines that went somewhere. */
export function wentNote(entry: Entry): string | undefined {
  if (!entry.link || (entry.state !== 'moved' && entry.state !== 'scheduled')) return undefined;
  if (/^\d{4}-\d{2}-\d{2}$/.test(entry.link)) return `moved to ${shortDate(entry.link)}`;
  if (/^\d{4}-\d{2}$/.test(entry.link)) {
    const name = new Date(`${entry.link}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'short' });
    return `moved to ${name}`;
  }
  return `moved to ${entry.link}`;
}

/** The day files' answer: their Top 3 and Log lines (and notes under them), and "On my mind". */
export function daySearchSource(files: Storage): SearchSource {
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
