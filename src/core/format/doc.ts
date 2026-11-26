// A file as a list of lines. This is what keeps hand-edited files safe:
// every line is kept exactly as written (`raw`), and only a line the app
// really changed (`dirty`) is written again from its fields.

import type { Entry } from '../model';
import { formatEntry, parseEntry } from './entry';

export interface Line {
  raw: string;
  /** Set when the line is a list item outside the frontmatter. */
  entry: Entry | null;
  /** True once the app changed this line; it is then rewritten from `entry`. */
  dirty: boolean;
}

export interface Doc {
  lines: Line[];
  /** The file's own line ending, so Windows files stay Windows files. */
  eol: '\n' | '\r\n';
}

export function parseDoc(text: string): Doc {
  const eol = text.includes('\r\n') ? '\r\n' : '\n';
  const raws = text.split(/\r?\n/);
  const frontmatterEnd = raws[0] === '---' ? raws.indexOf('---', 1) : -1;
  const lines = raws.map((raw, index) => ({
    raw,
    entry: index > frontmatterEnd ? parseEntry(raw) : null,
    dirty: false,
  }));
  return { lines, eol };
}

export function serializeDoc(doc: Doc): string {
  return doc.lines
    .map((line) => (line.dirty && line.entry ? formatEntry(line.entry) : line.raw))
    .join(doc.eol);
}

/** A new line holding an entry, to be inserted somewhere. */
export function entryLine(entry: Entry): Line {
  return { raw: '', entry, dirty: true };
}

/** A new line of plain text (a heading, a blank line). */
export function textLine(raw: string): Line {
  return { raw, entry: null, dirty: false };
}

// ── Frontmatter (the `key: value` block between the two --- lines) ──────────

function frontmatterRange(doc: Doc): { start: number; end: number } | null {
  if (doc.lines[0]?.raw !== '---') return null;
  const end = doc.lines.findIndex((line, index) => index > 0 && line.raw === '---');
  return end === -1 ? null : { start: 1, end };
}

export function getMeta(doc: Doc, key: string): string | undefined {
  const range = frontmatterRange(doc);
  if (!range) return undefined;
  for (let i = range.start; i < range.end; i++) {
    const found = /^([\w-]+):\s*(.*)$/.exec(doc.lines[i].raw);
    if (found && found[1] === key) return found[2].trim() || undefined;
  }
  return undefined;
}

export function setMeta(doc: Doc, key: string, value: string): void {
  let range = frontmatterRange(doc);
  if (!range) {
    doc.lines.unshift(textLine('---'), textLine('---'));
    range = { start: 1, end: 1 };
  }
  for (let i = range.start; i < range.end; i++) {
    if (doc.lines[i].raw.startsWith(`${key}:`)) {
      doc.lines[i].raw = `${key}: ${value}`;
      return;
    }
  }
  doc.lines.splice(range.end, 0, textLine(`${key}: ${value}`));
}

// ── Sections (everything under a "## Heading" until the next one) ──────────

/** Line numbers of a section's content: from `start` up to, not including, `end`. */
export function sectionRange(doc: Doc, heading: string): { start: number; end: number } | null {
  const at = doc.lines.findIndex((line) => line.raw.trim() === `## ${heading}`);
  if (at === -1) return null;
  let end = doc.lines.findIndex((line, index) => index > at && /^#{1,2} /.test(line.raw));
  if (end === -1) end = doc.lines.length;
  return { start: at + 1, end };
}

/** The "## " headings of a file, top to bottom. */
export function headings(doc: Doc): string[] {
  return doc.lines.filter((line) => /^## /.test(line.raw)).map((line) => line.raw.slice(3).trim());
}

/** The section an entry sits in. */
export function sectionOf(doc: Doc, line: number): string | undefined {
  for (let i = line; i >= 0; i--) if (/^## /.test(doc.lines[i].raw)) return doc.lines[i].raw.slice(3).trim();
  return undefined;
}

export interface EntryAt {
  /** Line number in the doc. */
  line: number;
  entry: Entry;
}

/** The entries of a section, top to bottom (indented child lines included). */
export function sectionEntries(doc: Doc, heading: string): EntryAt[] {
  const range = sectionRange(doc, heading);
  if (!range) return [];
  const found: EntryAt[] = [];
  for (let i = range.start; i < range.end; i++) {
    const entry = doc.lines[i].entry;
    if (entry) found.push({ line: i, entry });
  }
  return found;
}

/** Adds an entry at the end of a section, creating the section if the file has none. */
export function addToSection(doc: Doc, heading: string, entry: Entry): void {
  putInSection(doc, heading, [entryLine(entry)]);
}

/** Puts lines at the end of a section, creating the section if the file has none. */
export function putInSection(doc: Doc, heading: string, lines: Line[]): void {
  let range = sectionRange(doc, heading);
  if (!range) {
    const last = doc.lines.at(-1);
    if (last && last.raw === '' && !last.entry) doc.lines.pop(); // the file's final newline
    if (doc.lines.length && doc.lines.at(-1)!.raw !== '') doc.lines.push(textLine(''));
    doc.lines.push(textLine(`## ${heading}`), textLine(''));
    range = { start: doc.lines.length - 1, end: doc.lines.length };
  }
  // After the last entry of the section, or straight under the heading.
  let at = range.start;
  for (let i = range.start; i < range.end; i++) {
    if (doc.lines[i].entry) at = i + 1;
  }
  doc.lines.splice(at, 0, ...lines);
}

export function findEntry(doc: Doc, id: string): EntryAt | null {
  const line = doc.lines.findIndex((l) => l.entry?.id === id);
  return line === -1 ? null : { line, entry: doc.lines[line].entry! };
}

/**
 * Changes fields of one entry. The line is only rewritten when something
 * really changed, so a hand-written line keeps its own spacing otherwise.
 * Returns true when the entry changed.
 */
export function updateEntry(doc: Doc, id: string, change: (entry: Entry) => void): boolean {
  const found = findEntry(doc, id);
  if (!found) return false;
  const before = JSON.stringify(found.entry);
  change(found.entry);
  if (JSON.stringify(found.entry) === before) return false;
  doc.lines[found.line].dirty = true;
  return true;
}

/** Takes an entry out of the doc, together with the indented lines under it (its focus lines). */
export function takeEntry(doc: Doc, id: string): Line[] | null {
  const found = findEntry(doc, id);
  if (!found) return null;
  let end = found.line + 1;
  while (end < doc.lines.length && (doc.lines[end].entry?.indent ?? 0) > found.entry.indent) end++;
  return doc.lines.splice(found.line, end - found.line);
}

/** Takes a line out again. Only used to undo an add; the app never deletes otherwise. */
export function removeEntry(doc: Doc, id: string): boolean {
  const found = findEntry(doc, id);
  if (!found) return false;
  doc.lines.splice(found.line, 1);
  return true;
}

/** The plain text of a section ("## On my mind"), lines joined. */
export function sectionText(doc: Doc, heading: string): string {
  const range = sectionRange(doc, heading);
  if (!range) return '';
  return doc.lines.slice(range.start, range.end).map((l) => l.raw).join('\n').trim();
}

/** Replaces a free-text section's content, creating the section at the end when missing. */
export function setSectionText(doc: Doc, heading: string, text: string): void {
  let range = sectionRange(doc, heading);
  if (!range) {
    putInSection(doc, heading, []);
    range = sectionRange(doc, heading)!;
  }
  const lines = text.trim() ? text.trim().split(/\r?\n/).map(textLine) : [];
  const after = range.end < doc.lines.length ? [textLine('')] : [textLine('')];
  doc.lines.splice(range.start, range.end - range.start, ...lines, ...after);
}

/** Puts lines at the top of a section (above its first entry), creating the section if the file has none. */
export function putAtStart(doc: Doc, heading: string, lines: Line[]): void {
  const range = sectionRange(doc, heading);
  if (!range) return putInSection(doc, heading, lines);
  let at = range.start;
  for (let i = range.start; i < range.end; i++) {
    if (doc.lines[i].entry) { at = i; break; }
    if (doc.lines[i].raw.trim()) at = i + 1; // keep any text under the heading above the list
    if (i === range.end - 1) at = i + 1;
  }
  if (range.start === range.end) at = range.start;
  doc.lines.splice(at, 0, ...lines);
}

// ── Order and nesting (report 26 Nov: lines can be moved up and down, and notes sit under a line) ──

/** Where an entry's block ends: the line after its last indented child. */
function blockEnd(doc: Doc, line: number): number {
  const indent = doc.lines[line].entry!.indent;
  let end = line + 1;
  while (end < doc.lines.length && (doc.lines[end].entry?.indent ?? -1) > indent) end++;
  return end;
}

/** The start of the block just above (same depth, same list), or -1. */
function siblingAbove(doc: Doc, line: number): number {
  const indent = doc.lines[line].entry!.indent;
  for (let i = line - 1; i >= 0; i--) {
    const entry = doc.lines[i].entry;
    if (!entry) return -1;
    if (entry.indent === indent) return i;
    if (entry.indent < indent) return -1;
  }
  return -1;
}

const reindent = (lines: Line[], by: number) => {
  if (!by) return;
  for (const l of lines) if (l.entry) { l.entry.indent = Math.max(0, l.entry.indent + by); l.dirty = true; }
};

/** Swaps a line (with what is under it) with the one above or below. Returns true when it moved. */
export function shiftEntry(doc: Doc, id: string, by: -1 | 1): boolean {
  const found = findEntry(doc, id);
  if (!found) return false;
  const start = found.line;
  const end = blockEnd(doc, start);
  if (by < 0) {
    const above = siblingAbove(doc, start);
    if (above < 0) return false;
    const moving = doc.lines.splice(start, end - start);
    doc.lines.splice(above, 0, ...moving);
  } else {
    const below = doc.lines[end]?.entry;
    if (!below || below.indent !== found.entry.indent) return false;
    const next = doc.lines.splice(end, blockEnd(doc, end) - end);
    doc.lines.splice(start, 0, ...next);
  }
  return true;
}

/**
 * Drag and drop: puts a line (with what is under it) just before or after another one, at that
 * line's depth. Tasks and events stay at the top level. Returns true when it moved.
 */
export function placeEntry(doc: Doc, id: string, targetId: string, after: boolean): boolean {
  const found = findEntry(doc, id);
  let target = findEntry(doc, targetId);
  if (!found || !target || id === targetId) return false;
  const end = blockEnd(doc, found.line);
  if (target.line > found.line && target.line < end) return false; // onto its own child
  const canNest = found.entry.mark === 'note' || found.entry.mark === 'mood';
  if (!canNest) {
    // Climb to the top-level line the target sits under.
    let at = target.line;
    while (at > 0 && doc.lines[at].entry!.indent > 0 && doc.lines[at - 1].entry) at--;
    target = { line: at, entry: doc.lines[at].entry! };
  }
  const moving = doc.lines.splice(found.line, end - found.line);
  reindent(moving, target.entry.indent - found.entry.indent);
  const targetEntry = target.entry;
  const line = doc.lines.findIndex((l) => l.entry === targetEntry);
  doc.lines.splice(after ? blockEnd(doc, line) : line, 0, ...moving);
  return true;
}

/** Puts a note or mood under the line above (by 1), or brings it back out (by -1). */
export function nestEntry(doc: Doc, id: string, by: -1 | 1): boolean {
  const found = findEntry(doc, id);
  if (!found) return false;
  if (by > 0 && siblingAbove(doc, found.line) < 0) return false;
  if (by < 0 && found.entry.indent === 0) return false;
  const end = blockEnd(doc, found.line);
  reindent(doc.lines.slice(found.line, end), by * 2);
  return true;
}
