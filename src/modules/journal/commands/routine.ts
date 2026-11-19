// Routines: the list lives in Journal/Routines.md; a tick is one line in that
// day's "## Routines" section: "- [x] Water the plants ^r-water". The id ties
// the tick to the routine, so renaming a routine keeps its history.

import { entryLine, putInSection, sectionEntries, takeEntry, updateEntry } from '../../../core/format/doc';
import { parseDraft } from '../../../core/format/draft';
import { newId } from '../../../core/format/ids';
import { PAUSED, ROUTINES, editPlace } from '../../../core/places';
import { fileTime } from '../../../core/rules/time';
import type { Command } from '../../../core/commands/registry';
import { tracked } from '../../../core/commands/track';

/** Section of the day file that holds the ticks. */
export const TICKS = 'Routines';

/** "Japanese practice" → "r-japanese-k3f9" (readable, still unique). */
function routineId(text: string): string {
  const word = text.toLowerCase().normalize('NFKD').replace(/[^a-z0-9 ]/g, '').split(' ').filter((w) => w.length > 2)[0] ?? 'routine';
  return `r-${word.slice(0, 12)}-${newId().slice(0, 4)}`;
}

const add: Command<{ text: string; rhythm: string }> = {
  name: 'routine.add',
  title: 'Add a routine',
  async run(ctx, { text, rhythm }) {
    const { entry } = parseDraft('note', text, '', { ignoreDate: true });
    if (!entry.text) return {};
    entry.rhythm = rhythm;
    entry.id = routineId(entry.text);
    delete entry.loggedAt;
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, 'routines', (doc) => putInSection(doc, ROUTINES, [entryLine(entry)]));
    });
    return { undo, log: { kind: 'added', item: entry.text, where: 'routines', tag: entry.tag, matters: true }, toast: `✓ Routine added · ${entry.text}` };
  },
};

/** Tick a routine on a day, or take the tick back. */
const tick: Command<{ date: string; id: string; text: string }> = {
  name: 'routine.tick',
  title: 'Tick a routine',
  async run(ctx, { date, id, text }) {
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) => {
        if (sectionEntries(doc, TICKS).some(({ entry }) => entry.id === id)) takeEntry(doc, id);
        else putInSection(doc, TICKS, [entryLine({ mark: 'task', state: 'done', text, indent: 0, id, loggedAt: date === ctx.today() ? fileTime(ctx.now()) : undefined })]);
      });
    });
    return { undo };
  },
  async log({ date, id, text }, { find }) {
    const ticked = !!(await find(date, id));
    return { kind: ticked ? 'routine' : 'undone', item: text, where: date, matters: ticked };
  },
};

/** Pause or resume: the line moves between "## Routines" and "## Paused". */
const pause: Command<{ id: string }> = {
  name: 'routine.pause',
  title: 'Pause / resume',
  async run(ctx, { id }) {
    let paused = false;
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, 'routines', (doc) => {
        const isPaused = sectionEntries(doc, PAUSED).some(({ entry }) => entry.id === id);
        const lines = takeEntry(doc, id);
        if (!lines) return;
        putInSection(doc, isPaused ? ROUTINES : PAUSED, lines);
        paused = !isPaused;
      });
    });
    return { undo, toast: undo ? (paused ? '✓ Paused · it waits under Paused' : '✓ Running again') : undefined };
  },
  async log({ id }, { find }) {
    const e = await find('routines', id);
    return e && { kind: 'edited', item: e.text, detail: 'paused or resumed', where: 'routines', matters: false };
  },
};

const setRhythm: Command<{ id: string; rhythm: string }> = {
  name: 'routine.setRhythm',
  title: 'Change the rhythm',
  async run(ctx, { id, rhythm }) {
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, 'routines', (doc) => updateEntry(doc, id, (entry) => (entry.rhythm = rhythm)));
    });
    return { undo };
  },
  async log({ id }, { find }) {
    const e = await find('routines', id);
    return e && { kind: 'edited', item: e.text, where: 'routines', matters: false };
  },
};

export const routineCommands: Command[] = [add, tick, pause, setRhythm];
