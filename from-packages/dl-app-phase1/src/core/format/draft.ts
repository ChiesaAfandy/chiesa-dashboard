// Turns what was typed in the open line into an Entry.
// Phase 1 understands the tag ("#wo") and, for events, a time at the front
// ("19.00 Kelas"). Day words ("fri", "tomorrow") arrive in Phase 2.

import type { Entry, Mark } from '../model';
import { blankEntry } from './day';

export function entryFromDraft(mark: Mark, typed: string, defaultTag = 'me'): Entry {
  const entry = blankEntry(mark);
  let text = typed.trim();

  const tag = /(?:^|\s)#([\p{L}\p{N}_-]+)/u.exec(text);
  if (tag) {
    entry.tag = tag[1].toLowerCase();
    text = (text.slice(0, tag.index) + text.slice(tag.index + tag[0].length)).trim();
  } else if (mark !== 'mood') {
    entry.tag = defaultTag; // every task, event and note is "Me" unless told otherwise
  }

  if (mark === 'event') {
    const time = /^(\d{1,2})[.:](\d{2})\s+/.exec(text);
    if (time && Number(time[1]) < 24 && Number(time[2]) < 60) {
      entry.time = `${time[1].padStart(2, '0')}.${time[2]}`;
      text = text.slice(time[0].length);
    }
  }

  entry.text = text.replace(/\s+/g, ' ');
  return entry;
}
