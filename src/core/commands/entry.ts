// Commands on single lines: add, done, cancel, tag, edit, archive.
// They work on every journal page; `date` is a place (core/places.ts): a day
// like "2026-11-17", or "month:2026-11", "future", "someday", "routines".

import { setPick } from '../format/onMonth';
import { entryLine, findEntry, nestEntry, placeEntry, putInSection, sectionOf, shiftEntry, takeEntry, updateEntry, type Line } from '../format/doc';
import { parseDraft } from '../format/draft';
import { newId } from '../format/ids';
import { archivePath, editDoc } from '../files';
import type { Mark } from '../model';
import { editPlace, kindOf, mainSection, monthPlace, monthTarget, placeLink, placeName, type Place } from '../places';
import { fileTime, isoDate, monthName, nextMonth } from '../dates/time';
import { moveLine } from './move';
import type { Command } from './registry';
import type { LogNote } from '../activity';
import { tracked } from './track';

type At = { date: Place; id: string };

/** Tick a task, or untick it. The time it was finished is written as @hh.mm. */
const done: Command<At> = {
  name: 'entry.done',
  title: 'Mark done / not done',
  async run(ctx, { date, id }) {
    let said = '';
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) =>
        updateEntry(doc, id, (entry) => {
          if (entry.mark !== 'task' && entry.mark !== 'event') return;
          if (entry.state === 'open') {
            entry.state = 'done';
            // The time it was finished, only when that is today: ticking an old day's line now
            // would stamp today's clock on it (report 26 Nov, filling in past days).
            if (date === ctx.today()) entry.loggedAt = fileTime(ctx.now());
            else delete entry.loggedAt;
            said = `✓ Done · ${entry.text}`;
          } else if (entry.state === 'done') {
            entry.state = 'open';
            delete entry.loggedAt;
            said = `Not done · ${entry.text}`;
          }
        }),
      );
    });
    // Ticking says so, with Undo (flow review 20 Nov: it was silent, and the toast still on
    // screen offered an Undo that would have taken back the tick instead of its own change).
    return { undo, toast: undo && said ? said : undefined };
  },
  async log({ date, id }, { find }) {
    const e = await find(date, id);
    return e && { kind: e.state === 'done' ? 'done' : 'undone', item: e.text, where: date, tag: e.tag, matters: e.state === 'done' };
  },
};

/** Cross a task out, or bring it back. It stays visible, struck through. */
const cancel: Command<At> = {
  name: 'entry.cancel',
  title: 'Cancel / bring back',
  async run(ctx, { date, id }) {
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) =>
        updateEntry(doc, id, (entry) => {
          if (entry.mark !== 'task') return;
          if (entry.state === 'open') entry.state = 'cancelled';
          else if (entry.state === 'cancelled') entry.state = 'open';
        }),
      );
    });
    return { undo };
  },
  async log({ date, id }, { find }) {
    const e = await find(date, id);
    return e && { kind: e.state === 'cancelled' ? 'cancelled' : 'restored', item: e.text, where: date, tag: e.tag, matters: e.state === 'cancelled' };
  },
};

const setTag: Command<At & { tag: string }> = {
  name: 'entry.setTag',
  title: 'Change the tag',
  async run(ctx, { date, id, tag }) {
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) => updateEntry(doc, id, (entry) => (entry.tag = tag)));
    });
    return { undo };
  },
  async log({ date, id, tag }, { find }) {
    const e = await find(date, id);
    return e && { kind: 'tagged', item: e.text, detail: `#${tag}`, where: date, tag, matters: false };
  },
};

/**
 * Change what a line is: task, event, note or mood (report 26 Nov: "how do I set this up as
 * event/task/notes/mood"). A task keeps done/cancelled only as a task; a mood has no tag.
 */
const setMark: Command<At & { mark: Mark }> = {
  name: 'entry.setMark',
  title: 'Change the kind of line',
  async run(ctx, { date, id, mark }) {
    let said = '';
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) =>
        updateEntry(doc, id, (entry) => {
          if (entry.mark === mark || entry.mark === 'focus' || mark === 'focus') return;
          entry.mark = mark;
          if (mark !== 'task') delete entry.top;
          if (mark !== 'task') entry.state = 'open';
          if (mark !== 'event' && mark !== 'task') { delete entry.time; delete entry.endTime; delete entry.remind; } // tasks keep their time (1.2.0)
          if (mark === 'mood') delete entry.tag;
          else entry.tag ??= 'me';
          said = `${({ task: 'Task', event: 'Event', note: 'Note', mood: 'Mood' } as Record<string, string>)[mark]} · ${entry.text}`;
        }),
      );
    });
    return { undo, toast: undo && said ? said : undefined };
  },
  async log({ date, id, mark }, { find }) {
    const e = await find(date, id);
    return e && { kind: 'edited', item: e.text, detail: mark, where: date, tag: e.tag, matters: false };
  },
};

/**
 * A line's time, end and reminder, set from the When button on the line (report 28 Nov 00.37:
 * "I can't edit the schedule timing"). An empty time takes the time off.
 */
const setWhen: Command<At & { time: string; endTime?: string; remind?: number }> = {
  name: 'entry.setWhen',
  title: 'Change the time',
  async run(ctx, { date, id, time, endTime, remind }) {
    let said = '';
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) =>
        updateEntry(doc, id, (entry) => {
          if (entry.mark !== 'task' && entry.mark !== 'event') return;
          if (time) entry.time = time; else delete entry.time;
          if (time && endTime && endTime > time) entry.endTime = endTime; else delete entry.endTime;
          if (time && remind !== undefined && remind >= 0) entry.remind = remind; else delete entry.remind; // 0 = no reminder, none = the usual one
          said = time ? `${entry.endTime ? `${time}–${entry.endTime}` : time} · ${entry.text}` : `No time · ${entry.text}`;
        }),
      );
    });
    return { undo, toast: undo && said ? said : undefined };
  },
  async log({ date, id, time }, { find }) {
    const e = await find(date, id);
    return e && { kind: 'edited', item: e.text, detail: time || 'no time', where: date, tag: e.tag, matters: false };
  },
};

interface AddParams {
  /** The page the line was typed on. */
  date: Place;
  mark: Mark;
  text: string;
  /** The × on the chip: day and month words stay plain text. */
  ignoreDate?: boolean;
  /** A day picked on the page (Month: the selected date diamond). */
  day?: string;
  /** A month picked on the page (Future: the month chip). */
  month?: string;
  /** Also put it on the month's timeline (written from the Month page into a day; R9 §8). */
  onMonth?: boolean;
}

/**
 * Add a line from what was typed. A day word ("fri") sends it to that day's
 * file: a dated plan always lives in its day. On Month and Future a month
 * word ("jan") picks the month. Someday ignores dates.
 */
const add: Command<AddParams> = {
  name: 'entry.add',
  title: 'Add a line',
  async run(ctx, params) {
    const kind = kindOf(params.date);
    const today = ctx.today();
    const ignoreDate = params.ignoreDate || kind === 'someday' || kind === 'routines';
    const draft = parseDraft(params.mark, params.text, today, { ignoreDate, months: kind === 'future' || kind === 'month' });
    const { entry } = draft;
    if (!entry.text) return {};
    entry.id = newId();
    const day = draft.date ?? params.day;
    const month = draft.month ?? params.month ?? (kind === 'future' ? nextMonth(today) : undefined);
    const target = day
      ? { place: day, section: mainSection(day) }
      : month && kind !== 'day'
        ? monthTarget(month, today)
        : { place: params.date, section: mainSection(params.date) };

    // Notes and moods remember when they were written (the Timeline needs it), but only on
    // today's page: a line written now into an old day has no time of its own (report 26 Nov).
    if ((entry.mark === 'note' || entry.mark === 'mood') && target.place === today) entry.loggedAt = fileTime(ctx.now());
    // Someday remembers the day an idea was written, so "waiting 3 months" can be seen (1.2.7).
    if (kindOf(target.place) === 'someday') entry.from = today;

    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, target.place, (doc) => putInSection(doc, target.section, [entryLine(entry)]));
      if (params.onMonth && kindOf(target.place) === 'day') await editPlace(files, monthPlace(target.place.slice(0, 7)), (doc) => void setPick(doc, target.place, entry.id!, true));
    });
    // "Added" when it stayed on the day you are on; otherwise say where it went ("Added to Someday").
    const stayed = kindOf(target.place) === 'day' && target.place === params.date && !draft.date;
    const label = target.place === 'future' ? monthName(target.section, today) : placeName(target.place, today);
    const log: LogNote = { kind: 'added', item: entry.text, where: target.place, tag: entry.tag, ref: { place: target.place, id: entry.id! }, matters: true };
    return { undo, log, toast: `✓ ${stayed ? 'Added' : `Added to ${label}`} · ${entry.text}` };
  },
};

/**
 * Edit in place. The text is read like the open line, so "#fx" changes the
 * tag and a day word ("fri") moves the line there.
 */
const edit: Command<At & { text: string }> = {
  name: 'entry.edit',
  title: 'Edit a line',
  async run(ctx, { date, id, text }) {
    const state = { moveTo: undefined as string | undefined, text: '', tag: undefined as string | undefined };
    const ignoreDate = ['someday', 'routines'].includes(kindOf(date));
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) =>
        updateEntry(doc, id, (entry) => {
          const { entry: typed, date: typedDate } = parseDraft(entry.mark, text, ctx.today(), { ignoreDate });
          if (!typed.text) return;
          entry.text = typed.text;
          state.text = typed.text;
          if (entry.mark !== 'mood') entry.tag = typed.tag;
          if (entry.mark === 'event' || (entry.mark === 'task' && entry.state === 'open' && typed.mark === 'event')) {
            entry.mark = 'event';
            entry.state = 'open';
            if (typed.time) entry.time = typed.time;
            else delete entry.time;
            delete entry.endTime;
          }
          if (typedDate && typedDate !== date) state.moveTo = typedDate;
        }),
      );
      if (state.moveTo) await moveLine(files, date, id, state.moveTo, ctx.today());
    });
    const log: LogNote = state.moveTo
      ? { kind: 'moved', item: state.text, detail: placeName(state.moveTo, ctx.today()), where: date, to: state.moveTo, matters: true }
      : { kind: 'edited', item: state.text, where: date, matters: false };
    return { undo, log: state.text ? log : undefined, toast: state.moveTo ? `✓ Moved to ${placeName(state.moveTo, ctx.today())}` : undefined };
  },
};

/**
 * There is no delete. Archiving takes the line (and its focus lines) out of
 * its page and keeps it in Journal/Archive/<month>.md with where it came from.
 */
const archive: Command<At> = {
  name: 'entry.archive',
  title: 'Archive',
  async run(ctx, { date, id }) {
    const taken = { lines: null as Line[] | null, section: undefined as string | undefined };
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) => {
        const found = findEntry(doc, id);
        if (found) taken.section = sectionOf(doc, found.line);
        taken.lines = takeEntry(doc, id);
      });
      if (!taken.lines) return;
      const [first, ...children] = taken.lines;
      const now = ctx.now();
      const from = kindOf(date) === 'future' && taken.section ? `${placeLink(date)}#${taken.section}` : placeLink(date);
      const archived = { ...first.entry!, from, archivedAt: `${isoDate(now)}T${fileTime(now)}` };
      const month = isoDate(now).slice(0, 7);
      await editDoc(files, archivePath(month), `# Archive · ${month}\n`, (doc) =>
        putInSection(doc, 'Archived', [entryLine(archived), ...children]),
      );
    });
    const text = taken.lines?.[0].entry?.text ?? '';
    const log: LogNote = { kind: 'archived', item: text, where: date, tag: taken.lines?.[0].entry?.tag, matters: true };
    return { undo, log: undo ? log : undefined, toast: undo ? `✓ Archived “${text}”` : undefined };
  },
};

/** Up or down by one (Alt+↑ / Alt+↓, or the right-click menu); what is under the line goes with it. */
const shift: Command<At & { by: -1 | 1 }> = {
  name: 'entry.shift',
  title: 'Move up / down',
  async run(ctx, { date, id, by }) {
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) => shiftEntry(doc, id, by));
    });
    return { undo };
  },
};

/** Drag and drop: just before or after another line on the same page. */
const place: Command<At & { target: string; after: boolean }> = {
  name: 'entry.place',
  title: 'Drag to a new place',
  async run(ctx, { date, id, target, after }) {
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) => placeEntry(doc, id, target, after));
    });
    return { undo, toast: undo ? 'Moved' : undefined };
  },
};

/** A note or mood goes under the line above it (Alt+→), or back out (Alt+←). */
const nest: Command<At & { by: -1 | 1 }> = {
  name: 'entry.nest',
  title: 'Put under the line above / bring out',
  async run(ctx, { date, id, by }) {
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) => {
        const found = findEntry(doc, id);
        if (found && (found.entry.mark === 'note' || found.entry.mark === 'mood')) nestEntry(doc, id, by);
      });
    });
    return { undo };
  },
};

export const entryCommands: Command[] = [add, done, cancel, setTag, setMark, setWhen, edit, archive, shift, place, nest];
