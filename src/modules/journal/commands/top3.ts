// Top 3: at most three tasks per day (and per month on the Month page) that matter most. Moving or cancelling
// one frees its slot; a fourth asks which one to replace (the replaced one
// goes back to the log).

import { findEntry, putInSection, takeEntry } from '../../../core/format/doc';
import { TOP3, isInTop3, top3Slots } from '../../../core/format/day';
import { editPlace, mainSection, type Place } from '../../../core/places';
import type { Command } from '../../../core/commands/registry';
import { tracked } from '../../../core/commands/track';

type At = { date: Place; id: string };

const add: Command<At> = {
  name: 'top3.add',
  title: 'Put in Top 3',
  async run(ctx, { date, id }) {
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) => {
        const found = findEntry(doc, id);
        if (!found || found.entry.mark !== 'task' || found.entry.state !== 'open' || isInTop3(doc, id)) return;
        if (top3Slots(doc).length >= 3) throw new Error('Top 3 is full. Replace one instead.');
        putInSection(doc, TOP3, takeEntry(doc, id)!);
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
        const out = takeEntry(doc, replaceId);
        const into = takeEntry(doc, id);
        if (out) putInSection(doc, mainSection(date), out);
        if (into) putInSection(doc, TOP3, into);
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
        if (!isInTop3(doc, id)) return;
        putInSection(doc, mainSection(date), takeEntry(doc, id)!);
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
