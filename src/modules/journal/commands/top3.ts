// Priority: any number of tasks per day (and per month) can be marked (`- [ ] *2 …`, the bullet-journal
// sign with a rank); they keep their place in the log. Ranks are always 1, 2, 3… (1.2.0: "your priority
// numbers are a ranking, not the writing order", R6). The Top 3 on Home is the next three open by rank.

import { findEntry, putInSection, takeEntry, updateEntry, type Doc } from '../../../core/format/doc';
import { isInTop3, liftTop3, rerank, top3 } from '../../../core/format/day';
import { editPlace, mainSection, type Place } from '../../../core/places';
import type { Command } from '../../../core/commands/registry';
import { tracked } from '../../../core/commands/track';

type At = { date: Place; id: string };

const mark = (doc: Doc, id: string, on: boolean) => updateEntry(doc, id, (entry) => { if (on) entry.top = true; else delete entry.top; });

/** Takes a line out of the Top 3 (old files were lifted first, so it is only a mark). */
function unmark(doc: Doc, date: Place, id: string) {
  void date;
  mark(doc, id, false);
}

const add: Command<At> = {
  name: 'top3.add',
  title: 'Make it a priority',
  async run(ctx, { date, id }) {
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) => {
        liftTop3(doc, mainSection(date)); // an old file: its Top 3 goes back into the list, marked
        const found = findEntry(doc, id);
        if (!found || found.entry.mark !== 'task' || found.entry.state !== 'open' || isInTop3(doc, id)) return;
        rerank(doc, id, top3(doc).length + 1);
      });
    });
    return { undo };
  },
  async log({ date, id }, { find }) {
    const e = await find(date, id);
    return e && { kind: 'top', item: e.text, where: date, tag: e.tag, matters: true };
  },
};

const replace: Command<At & { replaceId: string }> = {
  name: 'top3.replace',
  title: 'Replace one of the Top 3',
  async run(ctx, { date, id, replaceId }) {
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) => {
        liftTop3(doc, mainSection(date)); // an old file: its Top 3 goes back into the list, marked
        const at = top3(doc).findIndex(({ entry }) => entry.id === replaceId) + 1;
        unmark(doc, date, replaceId);
        mark(doc, id, true);
        rerank(doc, id, at || undefined);
      });
    });
    return { undo };
  },
  async log({ date, id }, { find }) {
    const e = await find(date, id);
    return e && { kind: 'top', item: e.text, where: date, tag: e.tag, matters: true };
  },
};

const remove: Command<At> = {
  name: 'top3.remove',
  title: 'Not a priority',
  async run(ctx, { date, id }) {
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) => {
        liftTop3(doc, mainSection(date)); // an old file: its Top 3 goes back into the list, marked
        if (!isInTop3(doc, id)) return;
        rerank(doc, id, 0);
      });
    });
    return { undo };
  },
  async log({ date, id }, { find }) {
    const e = await find(date, id);
    return e && { kind: 'untop', item: e.text, where: date, tag: e.tag, matters: false };
  },
};

/** Put a priority at a rank (1–5); the others shift to make room. 0 takes it out. */
const rank: Command<At & { rank: number }> = {
  name: 'top3.rank',
  title: 'Set the priority',
  async run(ctx, { date, id, rank: to }) {
    let said = '';
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) => {
        liftTop3(doc, mainSection(date));
        const found = findEntry(doc, id);
        if (!found || found.entry.mark !== 'task' || (found.entry.state !== 'open' && found.entry.state !== 'done')) return;
        rerank(doc, id, to);
        said = to ? `Priority ${found.entry.rank ?? to} · ${found.entry.text}` : `Not a priority · ${found.entry.text}`;
      });
    });
    return { undo, toast: undo && said ? said : undefined };
  },
  async log({ date, id, rank: to }, { find }) {
    const e = await find(date, id);
    return e && { kind: to ? 'top' : 'untop', item: e.text, detail: to ? `#${to}` : undefined, where: date, tag: e.tag, matters: !!to };
  },
};

export const top3Commands: Command[] = [add, replace, remove, rank];
