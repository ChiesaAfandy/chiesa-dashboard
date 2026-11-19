// Focus writes what was worked into the day file:
//   - [ ] Finish Glow Up phase 2 #fx ^t4glow
//     - ◷ 25 min focus 18.20–18.45 ^f8k2ma     ← under its task
// Without a task the line goes at the end of the Log.

import { LOG } from '../../../core/format/day';
import { entryLine, findEntry, putInSection, updateEntry } from '../../../core/format/doc';
import { newId } from '../../../core/format/ids';
import { editPlace } from '../../../core/places';
import type { Command } from '../../../core/commands/registry';
import { tracked } from '../../../core/commands/track';

const log: Command<{ date: string; under?: string; text: string; id?: string }> = {
  name: 'focus.log',
  title: 'Write a focus session in the log',
  async run(ctx, { date, under, text, id = newId() }) {
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) => {
        const parent = under ? findEntry(doc, under) : null;
        if (!parent) {
          putInSection(doc, LOG, [entryLine({ mark: 'focus', state: 'open', text, indent: 0, id })]);
          return;
        }
        let at = parent.line + 1;
        while (at < doc.lines.length && (doc.lines[at].entry?.indent ?? 0) > parent.entry.indent) at++;
        doc.lines.splice(at, 0, entryLine({ mark: 'focus', state: 'open', text, indent: parent.entry.indent + 2, id }));
      });
    });
    return { undo };
  },
  async log({ date, under, text }, { find }) {
    const task = under ? await find(date, under) : undefined;
    const minutes = /^(\d+) min/.exec(text)?.[1];
    return { kind: 'focus', item: task?.text, detail: minutes ? `${minutes} min` : text, where: date, tag: task?.tag, matters: true };
  },
};

/** "Edit time" on the stopwatch card: rewrite the minutes of a focus line. */
const setText: Command<{ date: string; id: string; text: string }> = {
  name: 'focus.edit',
  title: 'Change a focus line',
  async run(ctx, { date, id, text }) {
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) => updateEntry(doc, id, (entry) => void (entry.text = text)));
    });
    return { undo, log: { kind: 'edited', item: text, where: date, matters: false }, toast: `✓ Changed · ${text}` };
  },
};

export const focusCommands: Command[] = [log, setText];
