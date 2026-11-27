// The day file: Days/2026/2026-11-17.md
// Sections the app knows: "Top 3", "Log", "Routines", "On my mind".
// Anything else in the file is kept as it is.

import type { Entry } from '../model';
import { getMeta, putAtStart, sectionEntries, sectionRange, type Doc, type EntryAt } from './doc';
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
    // No empty "## Top 3" any more (1.2.0): priorities are marks in the log; old files keep theirs.
    `## ${LOG}`,
    '',
  ].join('\n');
}

/**
 * The Top 3 (days and month plans). A Top 3 task is marked where it is written (`- [ ] * …`), so it keeps
 * its place in the log (report 26 Nov: the log reads like a book). Lines still under an old "## Top 3"
 * heading count too, until the file is next saved (see `liftTop3`). In file order.
 */
export function top3(doc: Doc): EntryAt[] {
  const range = sectionRange(doc, TOP3);
  const found: EntryAt[] = [];
  doc.lines.forEach((l, line) => {
    const entry = l.entry;
    if (!entry || entry.indent !== 0) return;
    const legacy = !!range && line >= range.start && line < range.end;
    if (legacy || (entry.mark === 'task' && entry.top)) found.push({ line, entry });
  });
  // By rank (1 first); unranked ones after, in the order they were written (report 27 Nov 11.39).
  return found.map((e, i) => ({ e, i })).sort((a, b) => (a.e.entry.rank ?? 99) - (b.e.entry.rank ?? 99) || a.i - b.i).map(({ e }) => e);
}

/** Gives the priorities ranks 1, 2, 3… in their order now, with `id` put at `rank` (or taken out when 0). */
export function rerank(doc: Doc, id?: string, rank?: number): void {
  const list = top3(doc).filter(({ entry }) => entry.mark === 'task' && entry.id !== id);
  if (id && rank) {
    const found = doc.lines.find((l) => l.entry?.id === id);
    if (found?.entry) list.splice(Math.max(0, Math.min(rank - 1, list.length)), 0, { line: doc.lines.indexOf(found), entry: found.entry });
  }
  if (id && !rank) {
    const found = doc.lines.find((l) => l.entry?.id === id);
    if (found?.entry) { delete found.entry.top; delete found.entry.rank; found.dirty = true; }
  }
  list.forEach(({ line, entry }, n) => {
    if (entry.top && entry.rank === n + 1) return;
    entry.top = true;
    entry.rank = n + 1;
    doc.lines[line].dirty = true;
  });
}

export function log(doc: Doc): EntryAt[] {
  return sectionEntries(doc, LOG);
}

/** Every line of a day in book order: what is left under an old "## Top 3" heading, then the log. */
export function dayLines(doc: Doc): EntryAt[] {
  return [...sectionEntries(doc, TOP3), ...sectionEntries(doc, LOG)];
}

/**
 * Old files keep their Top 3 under its own heading. When the file is saved, those lines go back to
 * the top of the main list (`into`), marked as Top 3, and the heading stays empty.
 */
export function liftTop3(doc: Doc, into: string): boolean {
  const lines = sectionEntries(doc, TOP3);
  if (!lines.length) return false;
  const taken = doc.lines.splice(lines[0].line, lines.at(-1)!.line - lines[0].line + 1).filter((l) => l.entry || l.raw.trim());
  for (const l of taken) {
    if (l.entry?.mark === 'task' && l.entry.indent === 0 && (l.entry.state === 'open' || l.entry.state === 'done')) l.entry.top = true;
    l.dirty = true;
  }
  putAtStart(doc, into, taken);
  return true;
}

export function intention(doc: Doc): string {
  return getMeta(doc, 'intention') ?? '';
}

export function isClosed(doc: Doc): boolean {
  return Boolean(getMeta(doc, 'closed'));
}

/** True when nothing was written in Top 3 or Log. */
export function isBlank(doc: Doc): boolean {
  return dayLines(doc).length === 0;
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
  const all = dayLines(doc).map((e) => e.entry);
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
