// Reading and changing files as Docs. Every change goes: read the file fresh
// → change it in memory → write it back only if it really changed. Reading
// fresh each time is what makes edits from Obsidian or Syncthing safe: the app
// never writes over something it has not just seen. If the file changes in the
// moment between the read and the write, Rust refuses the write (safe saves)
// and the change is made again on the fresh file, up to three times.

import { isChangedOnDisk, type Storage } from '../platform/storage';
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
  /** `ids` gives new lines their ^id before the file is written. */
  options: { ids?: (doc: Doc) => void } = {},
): Promise<Doc> {
  for (let attempt = 1; ; attempt++) {
    const before = await files.read(path);
    const doc = parseDoc(before ?? fallback);
    change(doc);
    options.ids?.(doc);
    const after = serializeDoc(doc);
    const unchanged = before === null ? after === fallback : after === before;
    try {
      if (!unchanged) await files.write(path, after);
      return parseDoc(after);
    } catch (error) {
      if (!isChangedOnDisk(error) || attempt === 3) throw error;
    }
  }
}

export function readDay(files: Storage, date: string): Promise<Doc> {
  return readDoc(files, dayPath(date), newDayText(date));
}

/** Changes a day file; lines without an id get one. */
export function editDay(files: Storage, date: string, change: (doc: Doc) => void): Promise<Doc> {
  return editDoc(files, dayPath(date), newDayText(date), change, { ids: (doc) => ensureIds(doc) });
}

export const archivePath = (month: string) => `Journal/Archive/${month}.md`;
