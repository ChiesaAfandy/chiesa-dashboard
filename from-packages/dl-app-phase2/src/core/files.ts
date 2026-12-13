// Reading and changing files as Docs. Every change goes: read the file fresh
// → change it in memory → write it back only if it really changed. Reading
// fresh each time is what makes edits from Obsidian or Syncthing safe: the app
// never writes over something it has not just seen.

import type { Storage } from '../platform/storage';
import { parseDoc, serializeDoc, type Doc } from './format/doc';
import { dayPath, ensureIds, newDayText } from './format/day';

export async function readDoc(files: Storage, path: string, fallback = ''): Promise<Doc> {
  return parseDoc((await files.read(path)) ?? fallback);
}

export async function editDoc(
  files: Storage,
  path: string,
  fallback: string,
  change: (doc: Doc) => void,
  options: { ids?: boolean } = {},
): Promise<Doc> {
  const before = await files.read(path);
  const doc = parseDoc(before ?? fallback);
  change(doc);
  if (options.ids) ensureIds(doc);
  const after = serializeDoc(doc);
  const unchanged = before === null ? after === fallback : after === before;
  if (!unchanged) await files.write(path, after);
  return parseDoc(after);
}

export function readDay(files: Storage, date: string): Promise<Doc> {
  return readDoc(files, dayPath(date), newDayText(date));
}

/** Changes a day file; lines without an id get one. */
export function editDay(files: Storage, date: string, change: (doc: Doc) => void): Promise<Doc> {
  return editDoc(files, dayPath(date), newDayText(date), change, { ids: true });
}

// Files of the Journal module that core commands also write to (moving a
// task to Future or Someday, archiving).
export const FUTURE = 'Journal/Future.md';
export const SOMEDAY = 'Journal/Someday.md';
export const archivePath = (month: string) => `Journal/Archive/${month}.md`;
