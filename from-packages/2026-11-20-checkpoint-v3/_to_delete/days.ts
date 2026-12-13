// Reading and changing day files. Every change goes: read the file fresh →
// change it in memory → give new lines an id → write it back. Reading fresh
// each time is what makes edits from Obsidian or Syncthing safe: the app
// never writes over something it has not seen.

import type { Storage } from '../platform/storage';
import { parseDoc, serializeDoc, type Doc } from './format/doc';
import { dayPath, ensureIds, newDayText } from './format/day';

export interface Days {
  /** The day as it is on disk right now. A day without a file reads as an empty new day. */
  read(date: string): Promise<Doc>;
  /** Changes a day and saves it. The change gets the fresh doc. */
  mutate(date: string, change: (doc: Doc) => void): Promise<Doc>;
}

export function createDays(storage: Storage, onSaved?: (date: string, doc: Doc) => void): Days {
  async function read(date: string): Promise<Doc> {
    const text = (await storage.read(dayPath(date))) ?? newDayText(date);
    return parseDoc(text);
  }

  async function mutate(date: string, change: (doc: Doc) => void): Promise<Doc> {
    const before = await storage.read(dayPath(date));
    const doc = parseDoc(before ?? newDayText(date));
    change(doc);
    ensureIds(doc);
    const after = serializeDoc(doc);
    if (after !== before) await storage.write(dayPath(date), after);
    const saved = parseDoc(after); // a clean copy: nothing marked dirty any more
    onSaved?.(date, saved);
    return saved;
  }

  return { read, mutate };
}
