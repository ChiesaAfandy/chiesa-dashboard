// Moving keeps history (BuJo migration). A task that moves stays where it was
// as "› moved to …" and a copy, with the same id and one more move counted,
// appears where it went. Events and notes simply go to the other day.
//
// Where it can go: a day ("2026-11-18"), a month in Future ("2026-12"),
// or "someday".

import type { Storage } from '../../platform/storage';
import { entryLine, findEntry, putInSection, takeEntry, updateEntry, type Line } from '../format/doc';
import { LOG } from '../format/day';
import { editDay, editDoc, FUTURE, readDay, SOMEDAY } from '../files';
import type { Entry } from '../model';
import type { Command } from './registry';
import { tracked } from './track';

const isDay = (to: string) => /^\d{4}-\d{2}-\d{2}$/.test(to);

/** Moves one line. Returns false when there was nothing that could move. */
export async function moveLine(files: Storage, date: string, id: string, to: string): Promise<boolean> {
  if (to === date) return false;
  const moving = { copy: null as Entry | null, lines: null as Line[] | null };

  // Going back to the day that still holds it as "› moved": that line opens
  // again and this copy goes away, so a task never has two open lines.
  const back = isDay(to) && (await isMovedOriginal(files, to, id, date));

  await editDay(files, date, (doc) => {
    const found = findEntry(doc, id);
    if (!found) return;
    const entry = found.entry;
    if (entry.mark === 'task') {
      if (entry.state !== 'open') return;
      if (back) {
        moving.copy = entry;
        takeEntry(doc, id);
        return;
      }
      moving.copy = { ...entry, indent: 0, state: 'open', link: undefined, loggedAt: undefined, moved: (entry.moved ?? 0) + 1 };
      updateEntry(doc, id, (original) => {
        original.state = isDay(to) ? 'moved' : 'scheduled';
        original.link = to === 'someday' ? 'Someday' : to;
      });
    } else if ((entry.mark === 'event' || entry.mark === 'note') && isDay(to)) {
      const start = found.line;
      let end = start + 1;
      while (end < doc.lines.length && (doc.lines[end].entry?.indent ?? 0) > entry.indent) end++;
      moving.lines = doc.lines.splice(start, end - start);
    }
  });

  const { copy, lines } = moving;
  if (!copy && !lines) return false;
  const arriving = copy ? [entryLine(copy)] : lines!;

  if (isDay(to)) {
    await editDay(files, to, (doc) => {
      if (back) {
        updateEntry(doc, id, (entry) => {
          entry.state = 'open';
          delete entry.link;
        });
      } else {
        putInSection(doc, LOG, arriving);
      }
    });
  } else if (to === 'someday') {
    await editDoc(files, SOMEDAY, '# Someday\n', (doc) => putInSection(doc, 'Ideas', arriving));
  } else {
    await editDoc(files, FUTURE, '# Future\n', (doc) => putInSection(doc, to, arriving));
  }
  return true;
}

async function isMovedOriginal(files: Storage, date: string, id: string, from: string): Promise<boolean> {
  const entry = findEntry(await readDay(files, date), id)?.entry;
  return !!entry && entry.mark === 'task' && entry.state === 'moved' && entry.link === from;
}

const move: Command<{ date: string; id: string; to: string }> = {
  name: 'entry.move',
  title: 'Move to another day',
  async run(ctx, { date, id, to }) {
    const undo = await tracked(ctx, async (files) => {
      await moveLine(files, date, id, to);
    });
    return { undo, toast: undo ? '✓ Moved' : undefined };
  },
};

export const moveCommands: Command[] = [move];
