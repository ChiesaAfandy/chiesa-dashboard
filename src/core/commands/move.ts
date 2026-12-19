// Moving keeps history (BuJo migration). A task that moves stays where it was
// as "› moved to …" (or "‹ scheduled" for a month or Someday) and a copy, with
// the same id and one more move counted, appears where it went. Events and
// notes simply go there. Inside one file (Future month → Future month) a
// line just changes section.
//
// From: any place (core/places.ts).
// To:   a day ("2026-11-18"), a month ("2026-12": the month plan once it has
//       started, else the Future log), or "someday".

import type { Storage } from '../../platform/storage';
import { entryLine, findEntry, putInSection, takeEntry, updateEntry, type Line } from '../format/doc';
import type { Entry } from '../model';
import { IDEAS, editPlace, isDay, kindOf, mainSection, monthTarget, placeName, placePath, readPlace, type Place } from '../places';
import type { Command } from './registry';
import { tracked } from './track';
import { writeDate } from '../dates';

/** Where a move lands: which file and which section. */
function destination(to: string, today: string): { place: Place; section: string } {
  if (isDay(to)) return { place: to, section: mainSection(to) };
  if (to === 'someday') return { place: 'someday', section: IDEAS };
  return monthTarget(to, today);
}

/** Moves one line. Returns false when there was nothing that could move. */
export async function moveLine(files: Storage, from: Place, id: string, to: string, today: string): Promise<boolean> {
  if (to === from) return false;
  const dest = destination(to, today);

  // Inside one file: just change section, no history needed.
  if (placePath(dest.place) === placePath(from)) {
    let moved = false;
    await editPlace(files, from, (doc) => {
      const lines = takeEntry(doc, id);
      if (!lines) return;
      putInSection(doc, dest.section, lines);
      moved = true;
    });
    return moved;
  }

  // Going back to the day that still holds it as "› moved": that line opens
  // again and this copy goes away, so a task never has two open lines.
  const back = kindOf(dest.place) === 'day' && (await isMovedOriginal(files, dest.place, id, from));
  const moving = { copy: null as Entry | null, lines: null as Line[] | null };

  await editPlace(files, from, (doc) => {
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
      // Into Someday it remembers the day it came from ("from Fri 21 Nov", waiting since); out of
      // Someday that is dropped again (1.2.7).
      const since = to === 'someday' ? (kindOf(from) === 'day' ? from : today) : undefined;
      moving.copy = { ...entry, top: undefined, indent: 0, state: 'open', link: undefined, loggedAt: undefined, from: since, moved: (entry.moved ?? 0) + 1 };
      updateEntry(doc, id, (original) => {
        original.state = isDay(to) ? 'moved' : 'scheduled';
        original.link = to === 'someday' ? 'Someday' : to;
      });
    } else if (entry.mark === 'event' || entry.mark === 'note') {
      moving.lines = takeEntry(doc, id);
    }
  });

  const { copy, lines } = moving;
  if (!copy && !lines) return false;

  await editPlace(files, dest.place, (doc) => {
    if (back) {
      updateEntry(doc, id, (entry) => {
        entry.state = 'open';
        delete entry.link;
      });
    } else {
      putInSection(doc, dest.section, copy ? [entryLine(copy)] : lines!);
    }
  });
  return true;
}

async function isMovedOriginal(files: Storage, date: string, id: string, from: Place): Promise<boolean> {
  const entry = findEntry(await readPlace(files, date), id)?.entry;
  return !!entry && entry.mark === 'task' && entry.state === 'moved' && entry.link === from;
}

const move: Command<{ date: Place; id: string; to: string }> = {
  name: 'entry.move',
  title: 'Move',
  async run(ctx, { date, id, to }) {
    const line = findEntry(await readPlace(ctx.files, date), id)?.entry;
    const undo = await tracked(ctx, async (files) => {
      await moveLine(files, date, id, to, ctx.today());
    });
    const log = line && { kind: 'moved' as const, item: line.text, detail: isDay(to) ? placeName(to, ctx.today()) : /^\d{4}-\d{2}$/.test(to) ? writeDate(new Date(`${to}-01T12:00:00`), 'month') : to[0].toUpperCase() + to.slice(1), where: date, tag: line.tag, matters: true };
    return { undo, log: undo ? log : undefined, toast: undo ? '✓ Moved' : undefined };
  },
};

/** The place a moved or scheduled line points to ("2026-12-01", "2026-12", "Someday"). */
function linkedPlace(link: string, today: string): Place | null {
  if (isDay(link)) return link;
  if (link === 'Someday') return 'someday';
  if (/^\d{4}-\d{2}$/.test(link)) return monthTarget(link, today).place;
  return null;
}

/**
 * Takes a move back (report 26 Nov: "cancel moving"): the copy where it went goes away and the
 * line here opens again. Only while the copy is still open there; returns false otherwise.
 */
export async function unmoveLine(files: Storage, date: Place, id: string, today: string): Promise<boolean> {
  const original = findEntry(await readPlace(files, date), id)?.entry;
  if (!original || original.mark !== 'task' || (original.state !== 'moved' && original.state !== 'scheduled') || !original.link) return false;
  const there = linkedPlace(original.link, today);
  if (!there) return false;
  const copy = findEntry(await readPlace(files, there), id)?.entry;
  if (copy && copy.state !== 'open') throw new Error(`It has changed in ${placeName(there, today)} since; open it there instead.`);
  if (copy) await editPlace(files, there, (doc) => void takeEntry(doc, id));
  await editPlace(files, date, (doc) => {
    updateEntry(doc, id, (entry) => {
      entry.state = 'open';
      delete entry.link;
    });
  });
  return true;
}

const unmove: Command<{ date: Place; id: string }> = {
  name: 'entry.unmove',
  title: 'Bring it back',
  async run(ctx, { date, id }) {
    const undo = await tracked(ctx, async (files) => {
      await unmoveLine(files, date, id, ctx.today());
    });
    return { undo, toast: undo ? '✓ Brought back' : undefined };
  },
};

/** A new date for a line that was already moved: back here first, then to the new place, in one Undo. */
const redate: Command<{ date: Place; id: string; to: string }> = {
  name: 'entry.redate',
  title: 'Move somewhere else',
  async run(ctx, { date, id, to }) {
    const undo = await tracked(ctx, async (files) => {
      await unmoveLine(files, date, id, ctx.today());
      if (to !== date) await moveLine(files, date, id, to, ctx.today());
    });
    return { undo, toast: undo ? '✓ Moved' : undefined };
  },
};

export const moveCommands: Command[] = [move, unmove, redate];
