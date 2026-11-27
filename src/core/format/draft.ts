// Turns what was typed in an open line into an Entry, and finds the day it
// belongs to.
//
//   "Call Rina #wo"              task, tag wo
//   "19.00 Kelas bahasa Jepang"  a time in front: the line keeps its kind (task or event)
//   "7-9 Kelas"                  a range in front: 07.00–09.00 (also "07.00–09.00", "7-9pm")
//   "Dentist fri 15.00"          event on Friday at 15.00 (when the mark is event)
//   "Pay the deposit 21 nov"     task on 21 November
//
//   "Call the venue tmr 15.00"   a time right after a day word, or after "at", is a time too
// A number like "2.50" in a task stays text otherwise: only a time in front, after a
// day word or "at", or any time in an event, is read as a time.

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

  // Flow review 20 Nov: people type the time after the day ("tmr 15.00"), as in Todoist.
  let timeAfterDay: RegExpExecArray | null = null;
  if (!options.ignoreDate && today && mark !== 'mood') {
    const found = findDate(text, today);
    if (found) {
      date = found.date;
      timeAfterDay = /^\s*(?:at\s+)?(\d{1,2})[.:](\d{2})(?=\s|$)/.exec(text.slice(found.end));
      if (timeAfterDay) {
        // Take the time out now, so it doesn't stay in the text.
        const at = found.end + timeAfterDay.index;
        text = cut(text, at, at + timeAfterDay[0].length);
      }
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
    // A range in front: "7-9", "07.00–09.00", "7.30 - 9", "7-9pm" (report 28 Nov 00.41: "7-9" broke).
    const range = /^(\d{1,2})(?:[.:](\d{2}))?\s*[-–]\s*(\d{1,2})(?:[.:](\d{2}))?\s*(am|pm)?(?=\s|$)/i.exec(text);
    if (range) {
      const pm = range[5]?.toLowerCase() === 'pm';
      const hour = (h: string) => String(pm && Number(h) < 12 ? Number(h) + 12 : Number(h));
      const from = validTime(hour(range[1]), range[2] ?? '00');
      const to = validTime(hour(range[3]), range[4] ?? '00');
      if (from && to && to > from) {
        entry.time = from;
        entry.endTime = to;
        entry.text = text.slice(range[0].length).replace(/\s+/g, ' ').trim();
        return { entry, date, month };
      }
    }
    const afterDay = timeAfterDay && validTime(timeAfterDay[1], timeAfterDay[2]);
    const lead = afterDay ? null : /^(\d{1,2})[.:](\d{2})(?:\s|$)/.exec(text) ?? /(?:^|\s)at\s+(\d{1,2})[.:](\d{2})(?=\s|$)/.exec(text);
    const time = lead ?? (mark === 'event' && !afterDay ? TIME.exec(text) : null);
    const valid = afterDay || (time && validTime(time[1], time[2]));
    if (valid) {
      entry.time = valid; // a time keeps a task a task (decided 28 Nov)
      if (time && !afterDay) text = cut(text, time.index, time.index + time[0].length);
    }
  }

  entry.text = text.replace(/\s+/g, ' ').trim();
  return { entry, date, month };
}
