// Someday (1.2.7, R9 §10): plans without a time yet. The method's filter is migration: what isn't
// worth rewriting doesn't matter, so an idea can be **let go** (struck out, it stays in the file
// with the day, shown for a year with "Bring back"), **kept** (rewritten: it waits 3 months again)
// or **planned** (Plan it…, which is entry.move).

import { updateEntry } from '../../../core/format/doc';
import { editPlace } from '../../../core/places';
import { fileTime, isoDate } from '../../../core/rules/time';
import type { Command } from '../../../core/commands/registry';
import { tracked } from '../../../core/commands/track';

const letGo: Command<{ id: string }> = {
  name: 'someday.letGo',
  title: 'Let an idea go',
  async run(ctx, { id }) {
    let text = '';
    const undo = await tracked(ctx, async (files) => {
      const now = ctx.now();
      await editPlace(files, 'someday', (doc) => updateEntry(doc, id, (e) => {
        text = e.text;
        e.state = 'cancelled';
        e.archivedAt = `${isoDate(now)}T${fileTime(now)}`;
      }));
    });
    return { undo, toast: `Let go · ${text}`, log: { kind: 'archived', item: text, where: 'someday', matters: false } };
  },
};

const bringBack: Command<{ id: string }> = {
  name: 'someday.bringBack',
  title: 'Bring an idea back',
  async run(ctx, { id }) {
    let text = '';
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, 'someday', (doc) => updateEntry(doc, id, (e) => {
        text = e.text;
        e.state = 'open';
        delete e.archivedAt;
        e.from = ctx.today();
      }));
    });
    return { undo, toast: `✓ Back in Someday · ${text}` };
  },
};

export const somedayCommands: Command[] = [letGo, bringBack];
