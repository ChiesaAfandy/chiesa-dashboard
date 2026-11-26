// Top 3: at most three tasks per day (and per month on the Month page) that matter most. Moving or cancelling
// one frees its slot; a fourth asks which one to replace. A Top 3 task is only marked (`- [ ] * …`):
// it keeps its place in the log (report 26 Nov).

import { findEntry, putInSection, takeEntry, updateEntry, type Doc } from '../../../core/format/doc';
import { isInTop3, liftTop3, top3Slots } from '../../../core/format/day';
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
  title: 'Put in Top 3',
  async run(ctx, { date, id }) {
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) => {
        liftTop3(doc, mainSection(date)); // an old file: its Top 3 goes back into the list, marked
        const found = findEntry(doc, id);
        if (!found || found.entry.mark !== 'task' || found.entry.state !== 'open' || isInTop3(doc, id)) return;
        if (top3Slots(doc).length >= 3) throw new Error('Top 3 is full. Replace one instead.');
        mark(doc, id, true);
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
        unmark(doc, date, replaceId);
        mark(doc, id, true);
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
  title: 'Take out of Top 3',
  async run(ctx, { date, id }) {
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) => {
        liftTop3(doc, mainSection(date)); // an old file: its Top 3 goes back into the list, marked
        if (!isInTop3(doc, id)) return;
        unmark(doc, date, id);
      });
    });
    return { undo };
  },
  async log({ date, id }, { find }) {
    const e = await find(date, id);
    return e && { kind: 'untop', item: e.text, where: date, tag: e.tag, matters: false };
  },
};

export const top3Commands: Command[] = [add, replace, remove];
