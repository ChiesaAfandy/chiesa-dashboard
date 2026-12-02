// Close the day, as a draft held in memory while the parts are filled in (1.2.0, R7, Figma page 4
// "Close the day, rebuilt"). Nothing about today is written until `finish`, which runs one command
// (one Undo). Lines added for tomorrow are the exception: they go into tomorrow's page right away,
// like the add line anywhere else, so tomorrow's list below it is the real one.

import type { OpenChoice } from './commands/day';
import { dayLines, top3 } from '../../core/format/day';
import { sectionText } from '../../core/format/doc';
import { MIND } from './commands/day';
import type { Entry, Mood } from '../../core/model';
import type { PageContext } from '../../core/modules';
import { dayPhase } from './rules/day';
import { addDays, minutesOf } from '../../core/rules/time';
import { closeSide } from './closeSide.svelte';

export function closeDayDraft(ctx: PageContext, getDate: () => string) {
  const date = $derived(getDate());
  const tomorrow = $derived(addDays(date, 1));
  const doc = $derived(ctx.day(date));
  const every = $derived(doc ? dayLines(doc).map(({ entry }) => entry) : []);
  const all = $derived(every.filter((e) => e.indent === 0));
  /** Ticked tasks. Events are not "done": they happened (report 28 Nov 00.28). */
  const done = $derived(all.filter((e) => e.mark === 'task' && e.state === 'done'));
  const happened = $derived(all.filter((e) => e.mark === 'event'));
  /** Notes and = feelings, nested ones too: the day's own words. */
  const noted = $derived(every.filter((e) => e.mark === 'note' || e.mark === 'mood'));
  const open = $derived(all.filter((e) => e.mark === 'task' && e.state === 'open'));
  const tomorrowDoc = $derived(ctx.day(tomorrow));

  const state = $state({
    mood: undefined as Mood | undefined,
    moodLine: '',
    /** The day's Journal ("## On my mind" in the file): the same text as the Day page's box, never a mood line (reports 1 Dec 21.34–35). */
    journal: null as string | null,
    choices: {} as Record<string, OpenChoice>,
    /** Tomorrow's priorities in rank order (ids). Set once both pages are loaded. */
    ranks: [] as string[],
    ranked: false,
  });

  const choiceOf = (id: string): OpenChoice => state.choices[id] ?? 'tomorrow';
  const going = $derived(open.filter((e) => choiceOf(e.id!) === 'tomorrow'));
  const planned = $derived(tomorrowDoc ? dayLines(tomorrowDoc).map(({ entry }) => entry).filter((e) => e.indent === 0 && e.state === 'open' && (e.mark === 'task' || e.mark === 'event')) : []);
  /** Tomorrow as it will start: timed lines first by time, then the rest in order; lines going from today at the end. */
  const tomorrowLines = $derived.by(() => {
    const list = [...planned.map((entry) => ({ entry, fromToday: false })), ...going.filter((e) => !planned.some((p) => p.id === e.id)).map((entry) => ({ entry, fromToday: true }))];
    const timed = list.filter(({ entry }) => entry.time).sort((a, b) => minutesOf(a.entry.time!) - minutesOf(b.entry.time!));
    return [...timed, ...list.filter(({ entry }) => !entry.time)];
  });
  const rankOf = (id: string) => state.ranks.indexOf(id) + 1;

  // What the button will do, for the card beside the book (rule R-visible: nothing closing does stays hidden).
  $effect(() => {
    const moved = (c: OpenChoice) => open.filter((e) => choiceOf(e.id!) === c);
    const first = tomorrowLines.find(({ entry }) => entry.time);
    closeSide.summary = {
      date,
      tomorrow,
      mood: state.mood,
      journal: !!state.journal?.trim(),
      thoughts: state.moodLine.trim().split('\n').filter((l) => l.trim()).length,
      toTomorrow: moved('tomorrow').map((e) => ({ text: e.text, moved: (e.moved ?? 0) + 1 })),
      toLater: [...moved('future'), ...moved('someday')].map((e) => e.text),
      dropped: moved('drop').map((e) => e.text),
      doneNow: moved('done').map((e) => e.text),
      tomorrowCount: tomorrowLines.length,
      priorities: state.ranks.filter((id) => tomorrowLines.some(({ entry }) => entry.id === id)).length,
      first: first ? { time: first.entry.time!, text: first.entry.text } : null,
    };
  });

  return {
    state,
    get date() { return date; },
    get tomorrow() { return tomorrow; },
    get doc() { return doc; },
    get done() { return done; },
    get happened() { return happened; },
    get noted() { return noted; },
    get open() { return open; },
    get tomorrowLines() { return tomorrowLines; },
    get yesterday() { return date < ctx.today; },
    // Red only for yesterday left open or a late night; an older day filled in afterwards is just closed calmly (R6 finding 5).
    get late() { return date === addDays(ctx.today, -1) || dayPhase(doc, ctx.now, ctx.clock, date) === 'late'; },
    get counts() {
      return {
        moved: every.filter((e) => e.mark === 'task' && (e.state === 'moved' || e.state === 'scheduled')).length,
        cancelled: every.filter((e) => e.mark === 'task' && e.state === 'cancelled'),
      };
    },
    load() {
      void ctx.ensureDay(date);
      void ctx.ensureDay(tomorrow);
    },
    /** Start the Journal box from what the day file already holds (once). */
    startJournal() {
      if (state.journal === null && doc) state.journal = sectionText(doc, MIND);
    },
    choiceOf,
    rankOf,
    /** Tomorrow's priorities start as what is ranked there, then today's priorities going there. */
    startRanks() {
      if (state.ranked || !doc) return;
      state.ranked = true;
      const there = tomorrowDoc ? top3(tomorrowDoc).map(({ entry }) => entry).filter((e) => e.state === 'open').map((e) => e.id!) : [];
      const mine = doc ? top3(doc).map(({ entry }) => entry).filter((e) => e.state === 'open' && choiceOf(e.id!) === 'tomorrow').map((e) => e.id!) : [];
      state.ranks = [...there, ...mine.filter((id) => !there.includes(id))];
    },
    /** Put a line at a rank (1–5), or take it out (0). */
    setRank(entry: Entry, rank: number) {
      const rest = state.ranks.filter((id) => id !== entry.id);
      if (rank > 0) rest.splice(Math.min(rank - 1, rest.length), 0, entry.id!);
      state.ranks = rest;
    },
    async finish() {
      await ctx.run('day.close', {
        date,
        mood: state.mood,
        moodLine: state.moodLine,
        journal: state.journal === null || !doc || state.journal.trim() === sectionText(doc, MIND).trim() ? undefined : state.journal,
        choices: Object.fromEntries(open.map((e) => [e.id!, choiceOf(e.id!)])),
        ranks: state.ranks.filter((id) => tomorrowLines.some(({ entry }) => entry.id === id && entry.mark === 'task')),
      });
      ctx.close();
    },
  };
}

export type CloseDayDraft = ReturnType<typeof closeDayDraft>;

/** Where a still-open line goes, as buttons (report 28 Nov: real buttons, not small underlined words). */
export const CHOICES: Array<{ key: OpenChoice; name: string }> = [
  { key: 'done', name: 'Done' },
  { key: 'tomorrow', name: 'Tomorrow' },
  { key: 'future', name: 'Next month' },
  { key: 'someday', name: 'Someday' },
  { key: 'drop', name: 'Drop' },
];
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
