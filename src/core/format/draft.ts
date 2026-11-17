// Turns what was typed in an open line into an Entry, and finds the day it
// belongs to.
//
//   "Call Rina #wo"              task, tag wo
//   "19.00 Kelas bahasa Jepang"  a time in front makes it an event
//   "Dentist fri 15.00"          event on Friday at 15.00 (when the mark is event)
//   "Pay the deposit 21 nov"     task on 21 November
//
// A number like "2.50" in a task stays text: only a time in front, or any
// time in an event, is read as a time.

import type { Entry, Mark } from '../model';
import { blankEntry } from './day';
import { findDate, findMonth } from './dates';

export interface Draft {
  entry: Entry;
  /** The day the typed words point at ("fri", "21 nov"), if any. */
  date?: string;
  /** A month on its own ("jan"), when `months` was asked for. */
  month?: string;
}

const TIME = /(?:^|\s)(\d{1,2})[.:](\d{2})(?=\s|$)/;

function validTime(hours: string, minutes: string): string | null {
  return Number(hours) < 24 && Number(minutes) < 60 ? `${hours.padStart(2, '0')}.${minutes}` : null;
}

function cut(text: string, start: number, end: number): string {
  return `${text.slice(0, start)} ${text.slice(end)}`;
}

export function parseDraft(
  mark: Mark,
  typed: string,
  today: string,
  options: { defaultTag?: string; ignoreDate?: boolean; months?: boolean } = {},
): Draft {
  const entry = blankEntry(mark);
  let text = typed.trim();
  let date: string | undefined;
  let month: string | undefined;

  const tag = /(?:^|\s)#([\p{L}\p{N}_-]+)/u.exec(text);
  if (tag) {
    entry.tag = tag[1].toLowerCase();
    text = cut(text, tag.index, tag.index + tag[0].length);
  } else if (mark !== 'mood') {
    entry.tag = options.defaultTag ?? 'me'; // every task, event and note is "Me" unless told otherwise
  }

  if (!options.ignoreDate && today && mark !== 'mood') {
    const found = findDate(text, today);
    if (found) {
      date = found.date;
      text = cut(text, found.start, found.end);
    } else if (options.months) {
      const word = findMonth(text, today);
      if (word) {
        month = word.month;
        text = cut(text, word.start, word.end);
      }
    }
  }

  text = text.replace(/\s+/g, ' ').trim();
  if (mark === 'task' || mark === 'event') {
    const lead = /^(\d{1,2})[.:](\d{2})(?:\s|$)/.exec(text);
    const time = lead ?? (mark === 'event' ? TIME.exec(text) : null);
    const valid = time && validTime(time[1], time[2]);
    if (time && valid) {
      entry.mark = 'event';
      entry.time = valid;
      text = cut(text, time.index, time.index + time[0].length);
    }
  }

  entry.text = text.replace(/\s+/g, ' ').trim();
  return { entry, date, month };
}
