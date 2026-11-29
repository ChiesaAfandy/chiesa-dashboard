// Routines: the list lives in Journal/Routines.md; a tick is one line in that
// day's "## Routines" section: "- [x] Water the plants ^r-water". The id ties
// the tick to the routine, so renaming a routine keeps its history.

import { entryLine, putInSection, sectionEntries, takeEntry, updateEntry } from '../../../core/format/doc';
import { parseDraft } from '../../../core/format/draft';
import { newId } from '../../../core/format/ids';
import { PAUSED, REMINDERS, ROUTINES, editPlace } from '../../../core/places';
import { joinRhythm, splitRhythm } from '../rules/routines';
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

/** A reminder (kind "reminder": times after "@") or a habit (the "## Routines" list). */
const add: Command<{ text: string; rhythm: string; kind?: 'habit' | 'reminder'; times?: string[] }> = {
  name: 'routine.add',
  title: 'Add a reminder or a habit',
  async run(ctx, { text, rhythm, kind = 'habit', times = [] }) {
    const { entry } = parseDraft('note', text, '', { ignoreDate: true });
    if (!entry.text) return {};
    const reminder = kind === 'reminder';
    entry.rhythm = reminder ? joinRhythm(splitRhythm(rhythm).base, times) : splitRhythm(rhythm).base;
    entry.id = routineId(entry.text);
    delete entry.loggedAt;
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, 'routines', (doc) => putInSection(doc, reminder ? REMINDERS : ROUTINES, [entryLine(entry)]));
    });
    return { undo, log: { kind: 'added', item: entry.text, where: 'routines', tag: entry.tag, matters: true }, toast: `✓ Routine added · ${entry.text}` };
  },
};

/**
 * Tick a routine on a day, or take the tick back. A planned replacement day ("- [ ] Workout from:[[…]]")
 * is ticked in place and goes back to planned when taken back. For a reminder's time, `id` is its slot.
 */
const tick: Command<{ date: string; id: string; text: string }> = {
  name: 'routine.tick',
  title: 'Tick a routine',
  async run(ctx, { date, id, text }) {
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, date, (doc) => {
        const line = sectionEntries(doc, TICKS).find(({ entry }) => entry.id === id)?.entry;
        const at = date === ctx.today() ? fileTime(ctx.now()) : undefined;
        if (!line) putInSection(doc, TICKS, [entryLine({ mark: 'task', state: 'done', text, indent: 0, id, loggedAt: at })]);
        else if (line.state === 'open') updateEntry(doc, id, (e) => { e.state = 'done'; e.loggedAt = at; });
        else if (line.state === 'done' && line.from) updateEntry(doc, id, (e) => { e.state = 'open'; delete e.loggedAt; });
        else takeEntry(doc, id);
      });
    });
    return { undo };
  },
  async log({ date, id, text }, { find }) {
    const ticked = !!(await find(date, id));
    return { kind: ticked ? 'routine' : 'undone', item: text, where: date, matters: ticked };
  },
};

/**
 * A habit missed on a planned day gets a replacement day (R9 §11): the missed day says where it went
 * ("- [>] Workout → [[2026-12-01]]") and the new day holds it as planned ("- [ ] Workout from:[[2026-11-24]]").
 * "skip" says it's fine this week ("- [-] Workout").
 */
const replace: Command<{ id: string; text: string; missed: string; to: string }> = {
  name: 'routine.replace',
  title: 'Give a missed habit another day',
  async run(ctx, { id, text, missed, to }) {
    const skip = to === 'skip';
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, missed, (doc) => putInSection(doc, TICKS, [entryLine({ mark: 'task', state: skip ? 'cancelled' : 'moved', link: skip ? undefined : to, text, indent: 0, id })]));
      if (!skip) await editPlace(files, to, (doc) => {
        if (!sectionEntries(doc, TICKS).some(({ entry }) => entry.id === id)) putInSection(doc, TICKS, [entryLine({ mark: 'task', state: 'open', text, indent: 0, id, from: missed })]);
      });
    });
    return { undo, toast: skip ? `Skipped this week · ${text}` : `✓ ${text} · on ${to.slice(8).replace(/^0/, '')}` };
  },
};

/** A reminder's times ("08.00", "13.00"…). */
const setTimes: Command<{ id: string; times: string[] }> = {
  name: 'routine.setTimes',
  title: "Change a reminder's times",
  async run(ctx, { id, times }) {
    const undo = await tracked(ctx, async (files) => {
      await editPlace(files, 'routines', (doc) => updateEntry(doc, id, (e) => (e.rhythm = joinRhythm(splitRhythm(e.rhythm).base, times))));
    });
    return { undo };
  },
};

/** Pause or resume: the line moves between its list and "## Paused" (a reminder goes back to Reminders). */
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
        const reminder = splitRhythm(lines[0].entry?.rhythm).reminder;
        putInSection(doc, isPaused ? (reminder ? REMINDERS : ROUTINES) : PAUSED, lines);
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
      // A reminder keeps its times.
      await editPlace(files, 'routines', (doc) => updateEntry(doc, id, (entry) => {
        const was = splitRhythm(entry.rhythm);
        entry.rhythm = was.reminder ? joinRhythm(splitRhythm(rhythm).base, was.times) : splitRhythm(rhythm).base;
      }));
    });
    return { undo };
  },
  async log({ id }, { find }) {
    const e = await find('routines', id);
    return e && { kind: 'edited', item: e.text, where: 'routines', matters: false };
  },
};

export const routineCommands: Command[] = [add, tick, replace, setTimes, pause, setRhythm];
