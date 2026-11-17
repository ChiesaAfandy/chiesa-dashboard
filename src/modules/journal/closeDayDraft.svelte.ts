// Close the day, as a draft held in memory while the steps are filled in.
// Both the Panel ritual (CloseDay.svelte) and the Full page spread
// (CloseDayBook.svelte) show the same draft; nothing is written until
// `finish`, which runs one command (one Undo).

import type { OpenChoice, Top3Pick } from '../../core/commands/day';
import { intention, log, top3 } from '../../core/format/day';
import type { Entry, Mood } from '../../core/model';
import type { PageContext } from '../../core/modules';
import { dayPhase } from '../../core/rules/day';
import { addDays } from '../../core/rules/time';

/** What was filled in when switching between the Panel and the Full page. */
let carried: { date: string; state: unknown } | null = null;

export function closeDayDraft(ctx: PageContext, getDate: () => string) {
  const date = $derived(getDate());
  const tomorrow = $derived(addDays(date, 1));
  const doc = $derived(ctx.day(date));
  const all = $derived(doc ? [...top3(doc), ...log(doc)].map(({ entry }) => entry).filter((e) => e.indent === 0) : []);
  const done = $derived(all.filter((e) => (e.mark === 'task' && e.state === 'done') || e.mark === 'event'));
  const open = $derived(all.filter((e) => e.mark === 'task' && e.state === 'open'));
  const tomorrowDoc = $derived(ctx.day(tomorrow));

  const state = $state({
    mood: undefined as Mood | undefined,
    moodLine: '',
    choices: {} as Record<string, OpenChoice>,
    picks: [] as Array<Top3Pick & { label: string }>,
    picked: false,
    newTop: '',
    nextIntention: '',
  });
  if (carried && carried.date === getDate()) Object.assign(state, carried.state);
  carried = null;

  const choiceOf = (id: string): OpenChoice => state.choices[id] ?? 'tomorrow';
  /** Tasks that will be on tomorrow's page: what is planned there plus what goes there now. */
  const candidates = $derived([
    ...(tomorrowDoc ? [...top3(tomorrowDoc), ...log(tomorrowDoc)].map(({ entry }) => entry).filter((e) => e.mark === 'task' && e.state === 'open' && e.indent === 0) : []),
    ...open.filter((e) => choiceOf(e.id!) === 'tomorrow'),
  ]);

  return {
    state,
    get date() { return date; },
    get tomorrow() { return tomorrow; },
    get doc() { return doc; },
    get all() { return all; },
    get done() { return done; },
    get open() { return open; },
    get candidates() { return candidates; },
    get yesterday() { return date < ctx.today; },
    get late() { return date < ctx.today || dayPhase(doc, ctx.now, ctx.clock) === 'late'; },
    get usualIntention() { return (tomorrowDoc && intention(tomorrowDoc)) || ctx.intentionFor(tomorrow); },
    get counts() {
      return {
        events: all.filter((e) => e.mark === 'event').length,
        notes: all.filter((e) => e.mark === 'note').length,
        moods: all.filter((e) => e.mark === 'mood').length,
      };
    },
    /** Keep what was filled in, for the other view of the same ritual. */
    carry() {
      carried = { date, state: $state.snapshot(state) };
    },
    load() {
      void ctx.ensureDay(date);
      void ctx.ensureDay(tomorrow);
    },
    choiceOf,
    /** Tomorrow's Top 3 starts as what is planned there, or the first carried tasks. */
    startPicks() {
      if (state.picked) return;
      state.picked = true;
      const planned = tomorrowDoc ? top3(tomorrowDoc).map(({ entry }) => entry).filter((e) => e.state === 'open') : [];
      state.picks = (planned.length ? planned : candidates).slice(0, 3).map((e) => ({ id: e.id!, label: e.text }));
    },
    togglePick(entry: Entry) {
      const at = state.picks.findIndex((p) => 'id' in p && p.id === entry.id);
      if (at >= 0) state.picks.splice(at, 1);
      else if (state.picks.length < 3) state.picks.push({ id: entry.id!, label: entry.text });
    },
    addNew() {
      const text = state.newTop.trim();
      if (!text || state.picks.length >= 3) return;
      state.picks.push({ text, label: text });
      state.newTop = '';
    },
    async finish() {
      await ctx.run('day.close', {
        date,
        mood: state.mood,
        moodLine: state.moodLine,
        choices: Object.fromEntries(open.map((e) => [e.id!, choiceOf(e.id!)])),
        top3: state.picks.map((p) => ('id' in p ? { id: p.id } : { text: p.text })),
        intention: state.nextIntention.trim() || undefined,
      });
      ctx.close();
    },
  };
}

export type CloseDayDraft = ReturnType<typeof closeDayDraft>;

export const CHOICES: Array<{ key: OpenChoice; name: string }> = [
  { key: 'tomorrow', name: '› tomorrow' },
  { key: 'future', name: 'future' },
  { key: 'someday', name: 'someday' },
  { key: 'drop', name: 'drop' },
];
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
