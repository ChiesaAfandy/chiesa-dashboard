// "On the month" (decided with Chiesa 29 Nov, R9 §8): the lines you choose for the month's
// timeline. The line stays in its day file; the month file only keeps a link to it, one per
// line under "## On the month", in Obsidian's block-link form:
//
//   ## On the month
//   [[2026-11-15#^rfjebk]]
//
// Plain lines (not list items), so they never read as entries of the month itself.

import { sectionRange, textLine, type Doc } from './doc';

export const ON_MONTH = 'On the month';

export interface Pick { date: string; id: string }

const LINK = /^\[\[(\d{4}-\d{2}-\d{2})#\^([A-Za-z0-9-]+)\]\]\s*$/;

/** The picks in a month file, in the order they were chosen. */
export function picksOf(doc?: Doc): Pick[] {
  if (!doc) return [];
  const range = sectionRange(doc, ON_MONTH);
  if (!range) return [];
  const found: Pick[] = [];
  for (let i = range.start; i < range.end; i++) {
    const m = LINK.exec(doc.lines[i].raw.trim());
    if (m) found.push({ date: m[1], id: m[2] });
  }
  return found;
}

export const isPicked = (doc: Doc | undefined, date: string, id?: string) => !!id && picksOf(doc).some((p) => p.date === date && p.id === id);

/** Puts a line on the month (or takes it off). Returns true when the file changed. */
export function setPick(doc: Doc, date: string, id: string, on: boolean): boolean {
  const link = `[[${date}#^${id}]]`;
  const range = sectionRange(doc, ON_MONTH);
  const at = range ? doc.lines.findIndex((l, i) => i >= range.start && i < range.end && l.raw.trim() === link) : -1;
  if (on === at >= 0) return false;
  if (!on) { doc.lines.splice(at, 1); return true; }
  if (!range) {
    const last = doc.lines.at(-1);
    if (last && last.raw === '' && !last.entry) doc.lines.pop();
    if (doc.lines.length && doc.lines.at(-1)!.raw !== '') doc.lines.push(textLine(''));
    doc.lines.push(textLine(`## ${ON_MONTH}`), textLine(link), textLine(''));
    return true;
  }
  // After the last link of the section, or straight under the heading.
  let put = range.start;
  for (let i = range.start; i < range.end; i++) if (doc.lines[i].raw.trim()) put = i + 1;
  doc.lines.splice(put, 0, textLine(link));
  return true;
}
