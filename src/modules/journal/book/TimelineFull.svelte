<script lang="ts">
  import { ensureRitualPages, ritualsToday } from '../rituals';
  $effect(() => ensureRitualPages(ctx));
  import { openReminderTimes } from '../lists';
  // Timeline · Full page (option A, tried 28 Nov; reports 22.23, 22.25, 22.51). The same story as the
  // Timeline panel, with more detail, and the open tasks beside it:
  //   left   Still to come at the real time (ranges, how long, the lines under them), now, and the day
  //          so far grouped by part of the day
  //   right  Anytime today: the open tasks without a time, as real lines (tick, priority, When…), the
  //          add line, the day in numbers, and the Close the day diamond in its usual spot
  // No hour grid: only things that have a time (a meeting, a class) sit at one (no micro-managing).
  import { counts, dayLines, isClosed, isInTop3, top3Slots } from '../../../core/format/day';
  import { getMeta } from '../../../core/format/doc';
  import type { PageProps } from '../../../core/modules';
  import { addDays, longDate, shortDate } from '../../../core/rules/time';
  import BookHead from '../parts/BookHead.svelte';
  import CloseKey from '../parts/CloseKey.svelte';
  import DayStory from '../parts/DayStory.svelte';
  import JournalRow from '../parts/JournalRow.svelte';
  import OpenLine from '../parts/OpenLine.svelte';
  import Section from '../parts/Section.svelte';
  import { dayStory } from '../parts/timeline';
  import ScrollArea from '../../../ui/ScrollArea.svelte';

  let { ctx, date: shown }: PageProps = $props();
  const date = $derived(shown ?? ctx.today);
  const isToday = $derived(date === ctx.today);
  $effect(() => void ctx.ensureDay(date));
  const doc = $derived(ctx.day(date));
  const story = $derived(dayStory(doc, ctx.now, ctx.clock, { today: isToday, closed: doc ? isClosed(doc) : false, reminders: openReminderTimes(ctx.page('routines'), doc, ctx.today), rituals: ritualsToday(ctx) }));
  const next = $derived(story.coming.find((i) => i.soon));
  const slots = $derived(doc ? top3Slots(doc) : []);
  /** Today: the open tasks without a time. Another day: what was left open that day. */
  const open = $derived(
    isToday ? story.anytime : doc ? dayLines(doc).map(({ entry }) => entry).filter((e) => e.indent === 0 && e.mark === 'task' && e.state === 'open') : [],
  );
  const numbers = $derived.by(() => {
    const all = doc ? dayLines(doc).map(({ entry }) => entry) : [];
    const tasks = all.filter((e) => e.mark === 'task' && e.indent === 0);
    const focus = all.filter((e) => e.mark === 'focus').reduce((m, e) => m + (Number(/(\d+) min/.exec(e.text)?.[1]) || 0), 0);
    return [
      { n: tasks.filter((t) => t.state === 'done').length, word: 'done' },
      { n: tasks.filter((t) => t.state === 'open').length, word: 'open' },
      { n: all.filter((e) => e.mark === 'event' && e.indent === 0).length, word: 'events' },
      { n: tasks.filter((t) => t.state === 'moved' || t.state === 'scheduled').length, word: 'moved on' },
      { n: focus, word: 'min focus' },
    ];
  });
  const mood = $derived(doc ? getMeta(doc, 'mood') : '');
  const meta = $derived(`${doc ? counts(doc).logged : 0} logged${next ? ` · next: ${next.text} ${next.soon}` : ''}`);
  let editing = $state<string | null>(null);
  let storyView = $state<{ scrollToNow: (smooth?: boolean) => void }>();
  const go = (to: string) => ctx.openFull('timeline', to);
  const short = (d: string) => shortDate(d).replace(/ \w+$/, '');
  const rankOf = (id?: string) => {
    const index = slots.findIndex(({ entry }) => entry.id === id);
    return index < 0 ? undefined : index + 1;
  };
  $effect(() => void ctx.ensurePage('routines'));
</script>

<div class="book-page">
  <div class="left">
    <BookHead tag={isToday ? 'Timeline' : date < ctx.today ? 'Past day' : 'Planned'} title={longDate(date)} {meta}
      nav={{ back: () => go(addDays(date, -1)), home: () => (isToday ? storyView?.scrollToNow() : go(ctx.today)), next: () => go(addDays(date, 1)), backLabel: short(addDays(date, -1)), homeLabel: isToday ? 'Now' : 'Today', nextLabel: short(addDays(date, 1)), atHome: false }} />
    <ScrollArea>
      <DayStory bind:this={storyView} coming={story.coming} groups={story.groups} now={story.now} today={isToday} detail />
    </ScrollArea>
  </div>

  <div class="right">
    <Section title={isToday ? 'Anytime today' : 'Left open'} />
    <div class="rows" data-rows role="list">
      {#each open as entry (entry.id)}
        <JournalRow {entry} {date} {ctx} rank={rankOf(entry.id)} inTop3={doc ? isInTop3(doc, entry.id!) : false} {slots} editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
      {:else}
        <p class="nothing">{isToday ? 'Nothing open without a time.' : 'Nothing was left open.'}</p>
      {/each}
    </div>
    <div class="add">
      <OpenLine today={ctx.today} {date} onsave={(mark, text, ignoreDate, day) => ctx.run('entry.add', { date, mark, text, ignoreDate, day })} />
    </div>

    <Section title="The day in numbers" />
    <div class="numbers">
      {#each numbers as { n, word } (word)}<span><b>{n}</b>{word}</span>{/each}
      {#if mood}<span><b class="mood">{mood}</b>mood</span>{/if}
    </div>

    <CloseKey {ctx} {date} />
  </div>
</div>

<style>
  .book-page { display: contents; }
  .rows { display: grid; gap: 2px; max-height: 330px; overflow-y: auto; }
  .nothing { margin: 4px 0; font: 500 14px var(--font-text); color: var(--ink-secondary); }
  .add { margin: 8px 0 14px; }
  .numbers { display: flex; flex-wrap: wrap; gap: 8px 22px; max-width: 330px; }
  .numbers span { display: grid; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .numbers b { font: 400 30px/1.1 var(--font-title); color: var(--ink-primary); }
  .numbers b.mood { font-size: 22px; line-height: 1.5; text-transform: capitalize; }
</style>
