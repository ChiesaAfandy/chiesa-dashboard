// The day file: Days/2026/2026-11-17.md
// Sections the app knows: "Top 3", "Log", "Routines", "On my mind".
// Anything else in the file is kept as it is.

import type { Entry } from '../model';
import { getMeta, sectionEntries, type Doc, type EntryAt } from './doc';
import { newId } from './ids';

export const TOP3 = 'Top 3';
export const LOG = 'Log';

export function dayPath(date: string): string {
  return `Days/${date.slice(0, 4)}/${date}.md`;
}

/** The text of a brand-new day file. */
export function newDayText(date: string, intention = ''): string {
  return [
    '---',
    `date: ${date}`,
    `intention: ${intention}`,
    'mood:',
    'closed:',
    '---',
    `## ${TOP3}`,
    '',
    `## ${LOG}`,
    '',
  ].join('\n');
}

export function top3(doc: Doc): EntryAt[] {
  return sectionEntries(doc, TOP3).filter((e) => e.entry.indent === 0);
}

export function log(doc: Doc): EntryAt[] {
  return sectionEntries(doc, LOG);
}

export function intention(doc: Doc): string {
  return getMeta(doc, 'intention') ?? '';
}

export function isClosed(doc: Doc): boolean {
  return Boolean(getMeta(doc, 'closed'));
}

/** True when nothing was written in Top 3 or Log. */
export function isBlank(doc: Doc): boolean {
  return top3(doc).length === 0 && log(doc).length === 0;
}

/** Tasks that hold a Top 3 slot. Moved or cancelled ones stay visible but free their slot. */
export function top3Slots(doc: Doc): EntryAt[] {
  return top3(doc).filter(({ entry }) => entry.mark === 'task' && (entry.state === 'open' || entry.state === 'done'));
}

export function isInTop3(doc: Doc, id: string): boolean {
  return top3(doc).some(({ entry }) => entry.id === id);
}

/** Open tasks and how many lines the day has, for the Today card's meta line. */
export function counts(doc: Doc): { open: number; logged: number } {
  const all = [...top3(doc), ...log(doc)].map((e) => e.entry);
  return {
    open: all.filter((e) => e.mark === 'task' && e.state === 'open').length,
    logged: all.filter((e) => e.mark !== 'focus').length,
  };
}

/**
 * Gives every entry in the given sections (a day: Top 3 and Log) an id. A hand-written line gets one;
 * a line copied in Obsidian (same id twice in one file) gets a fresh one.
 * Returns true when something changed.
 */
export function ensureIds(doc: Doc, sections = [TOP3, LOG], makeId = newId): boolean {
  const seen = new Set<string>();
  let changed = false;
  for (const { line, entry } of sections.flatMap((heading) => sectionEntries(doc, heading))) {
    if (entry.mark === 'focus') continue; // child lines are found through their task
    if (!entry.id || seen.has(entry.id)) {
      entry.id = makeId();
      doc.lines[line].dirty = true;
      changed = true;
    }
    seen.add(entry.id);
  }
  return changed;
}

/** "Days/2026/2026-11-17.md" → "2026-11-17"; null for any other file. */
export function dateOfPath(path: string): string | null {
  return /^Days\/\d{4}\/(\d{4}-\d{2}-\d{2})\.md$/.exec(path)?.[1] ?? null;
}

/** Makes a blank entry with sensible defaults. */
export function blankEntry(mark: Entry['mark']): Entry {
  return { mark, state: 'open', text: '', indent: 0 };
}
