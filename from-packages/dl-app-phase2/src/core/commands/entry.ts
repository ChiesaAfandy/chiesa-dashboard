// Commands on single lines of a day: add, done, cancel, tag, edit, archive.
// Day files belong to the core, so every module can run these.

import { entryLine, findEntry, putInSection, takeEntry, updateEntry, type Line } from '../format/doc';
import { LOG } from '../format/day';
import { parseDraft } from '../format/draft';
import { newId } from '../format/ids';
import { archivePath, editDay, editDoc } from '../files';
import type { Mark } from '../model';
import { fileTime, isoDate, shortDate } from '../rules/time';
import { moveLine } from './move';
import type { Command } from './registry';
import { tracked } from './track';

type At = { date: string; id: string };

/** Tick a task, or untick it. The time it was finished is written as @hh.mm. */
const done: Command<At> = {
  name: 'entry.done',
  title: 'Mark done / not done',
  async run(ctx, { date, id }) {
    const undo = await tracked(ctx, async (files) => {
      await editDay(files, date, (doc) =>
        updateEntry(doc, id, (entry) => {
          if (entry.mark !== 'task') return;
          if (entry.state === 'open') {
            entry.state = 'done';
            entry.loggedAt = fileTime(ctx.now());
          } else if (entry.state === 'done') {
            entry.state = 'open';
            delete entry.loggedAt;
          }
        }),
      );
    });
    return { undo };
  },
};

/** Cross a task out, or bring it back. It stays visible, struck through. */
const cancel: Command<At> = {
  name: 'entry.cancel',
  title: 'Cancel / bring back',
  async run(ctx, { date, id }) {
    const undo = await tracked(ctx, async (files) => {
      await editDay(files, date, (doc) =>
        updateEntry(doc, id, (entry) => {
          if (entry.mark !== 'task') return;
          if (entry.state === 'open') entry.state = 'cancelled';
          else if (entry.state === 'cancelled') entry.state = 'open';
        }),
      );
    });
    return { undo };
  },
};

const setTag: Command<At & { tag: string }> = {
  name: 'entry.setTag',
  title: 'Change the tag',
  async run(ctx, { date, id, tag }) {
    const undo = await tracked(ctx, async (files) => {
      await editDay(files, date, (doc) => updateEntry(doc, id, (entry) => (entry.tag = tag)));
    });
    return { undo };
  },
};

/** Add a line from what was typed. Day words in it ("fri") send it to that day. */
const add: Command<{ date: string; mark: Mark; text: string; ignoreDate?: boolean }> = {
  name: 'entry.add',
  title: 'Add a line',
  async run(ctx, { date, mark, text, ignoreDate }) {
    const { entry, date: typedDate } = parseDraft(mark, text, ctx.today(), { ignoreDate });
    if (!entry.text) return {};
    entry.id = newId();
    // Notes and moods remember when they were written; the Timeline needs it.
    if (entry.mark === 'note' || entry.mark === 'mood') entry.loggedAt = fileTime(ctx.now());
    const target = typedDate ?? date;

    const undo = await tracked(ctx, async (files) => {
      await editDay(files, target, (doc) => putInSection(doc, LOG, [entryLine(entry)]));
    });
    const where = target === date ? 'Logged' : `Added to ${shortDate(target)}`;
    return { undo, toast: `✓ ${where} · ${entry.text}` };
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
    const state = { moveTo: undefined as string | undefined };
    const undo = await tracked(ctx, async (files) => {
      await editDay(files, date, (doc) =>
        updateEntry(doc, id, (entry) => {
          const draftMark = entry.mark === 'event' ? 'event' : entry.mark;
          const { entry: typed, date: typedDate } = parseDraft(draftMark, text, ctx.today());
          if (!typed.text) return;
          entry.text = typed.text;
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
      if (state.moveTo) await moveLine(files, date, id, state.moveTo);
    });
    return { undo, toast: state.moveTo ? `✓ Moved to ${shortDate(state.moveTo)}` : undefined };
  },
};

/**
 * There is no delete. Archiving takes the line (and its focus lines) out of
 * the day and keeps it in Journal/Archive/<month>.md with where it came from.
 */
const archive: Command<At> = {
  name: 'entry.archive',
  title: 'Archive',
  async run(ctx, { date, id }) {
    const taken = { lines: null as Line[] | null };
    const undo = await tracked(ctx, async (files) => {
      await editDay(files, date, (doc) => (taken.lines = takeEntry(doc, id)));
      if (!taken.lines) return;
      const [first, ...children] = taken.lines;
      const now = ctx.now();
      const archived = { ...first.entry!, from: date, archivedAt: `${isoDate(now)}T${fileTime(now)}` };
      const month = isoDate(now).slice(0, 7);
      await editDoc(files, archivePath(month), `# Archive · ${month}\n`, (doc) =>
        putInSection(doc, 'Archived', [entryLine(archived), ...children]),
      );
    });
    const text = taken.lines?.[0].entry?.text ?? '';
    return { undo, toast: undo ? `✓ Archived “${text}”` : undefined };
  },
};

export const entryCommands: Command[] = [add, done, cancel, setTag, edit, archive];

/** Exported for the tests. */
export { findEntry };
