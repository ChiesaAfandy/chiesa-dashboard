// Commands on single entries of a day. Day files belong to the core, so
// these are core commands that every module can run.

import { addToSection, findEntry, removeEntry, updateEntry } from '../format/doc';
import { LOG } from '../format/day';
import { entryFromDraft } from '../format/draft';
import { newId } from '../format/ids';
import type { Mark } from '../model';
import { fileTime } from '../rules/time';
import type { Command } from './registry';

/** Tick a task, or untick it. The time it was finished is written as @hh.mm. */
const done: Command<{ date: string; id: string }> = {
  name: 'entry.done',
  title: 'Mark done / not done',
  async run(ctx, { date, id }) {
    let before: { state: string; loggedAt?: string } | null = null;
    await ctx.days.mutate(date, (doc) => {
      updateEntry(doc, id, (entry) => {
        if (entry.mark !== 'task' || (entry.state !== 'open' && entry.state !== 'done')) return;
        before = { state: entry.state, loggedAt: entry.loggedAt };
        if (entry.state === 'open') {
          entry.state = 'done';
          entry.loggedAt = fileTime(ctx.now());
        } else {
          entry.state = 'open';
          delete entry.loggedAt;
        }
      });
    });
    if (!before) return {};
    const was = before as { state: 'open' | 'done'; loggedAt?: string };
    return {
      undo: async () => {
        await ctx.days.mutate(date, (doc) => {
          updateEntry(doc, id, (entry) => {
            entry.state = was.state;
            if (was.loggedAt) entry.loggedAt = was.loggedAt;
            else delete entry.loggedAt;
          });
        });
      },
    };
  },
};

/** Add a line to a day's log from what was typed in the open line. */
const add: Command<{ date: string; mark: Mark; text: string }> = {
  name: 'entry.add',
  title: 'Add a line',
  async run(ctx, { date, mark, text }) {
    const entry = entryFromDraft(mark, text);
    if (!entry.text) return {};
    entry.id = newId();
    // Notes and moods remember when they were written; the Timeline needs it.
    if (mark === 'note' || mark === 'mood') entry.loggedAt = fileTime(ctx.now());
    const id = entry.id;

    await ctx.days.mutate(date, (doc) => addToSection(doc, LOG, entry));
    return {
      toast: `✓ Logged · ${entry.text}`,
      undo: async () => {
        await ctx.days.mutate(date, (doc) => {
          if (findEntry(doc, id)) removeEntry(doc, id);
        });
      },
    };
  },
};

export const entryCommands: Command[] = [done, add];
