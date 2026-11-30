<script lang="ts">
  // Month · Full page (decided with Chiesa 29 Nov, R9 §8, mock "time order").
  //   Left   the month as a record: This month (the focus and the targets), then every day 1 → last (a label per week), the
  //          lines you put on the month, the routines done that day. Opens at today; a day you pick
  //          gets its own add line (written into that day, and put on the month).
  //   Right  this month's tasks: the priorities, then the rest by tag (Me first), the add line,
  //          what waits in the Future log, and the month in numbers.
  // The calendar grid and Coming up are gone: the Calendar module has the month grid.
  import { previousMonth } from '../commands/month';
  import { top3Slots } from '../../../core/format/day';
  import { picksOf } from '../../../core/format/onMonth';
  import type { PageProps } from '../../../core/modules';
  import type { Entry } from '../../../core/model';
  import { monthPlace, weekPlace } from '../../../core/places';
  import { weekReview } from '../parts/weekLook';
  import { addDays, dateOf, monthName, nextMonth, shortDate } from '../../../core/rules/time';
  import BookHead from '../parts/BookHead.svelte';
  import JournalRow from '../parts/JournalRow.svelte';
  import MonthKey from '../parts/MonthKey.svelte';
  import MonthStory from '../parts/MonthStory.svelte';
  import ThisMonth from '../parts/ThisMonth.svelte';
  import OpenLine from '../parts/OpenLine.svelte';
  import Row from '../parts/Row.svelte';
  import Section from '../parts/Section.svelte';
  import ScrollArea from '../../../ui/ScrollArea.svelte';
  import { moodCounts, monthStory } from '../parts/monthStory';
  import { futureMonth, monthAlso, monthTop3, routines } from '../lists';

  let { ctx, date: shown }: PageProps = $props();

  const month = $derived((shown ?? ctx.today).slice(0, 7));
  const place = $derived(monthPlace(month));
  const first = $derived(`${month}-01`);
  const thisMonth = $derived(ctx.today.slice(0, 7));
  const dates = $derived.by(() => {
    const all: string[] = [];
    for (let d = first; d.startsWith(month); d = addDays(d, 1)) all.push(d);
    return all;
  });
  $effect(() => {
    void ctx.ensurePage(place);
    void ctx.ensurePage('future');
    void ctx.ensurePage('routines');
    // The days of the month that have a file (a missing one is not created). A week before the 1st too,
    // so routines asked "4 times a week" count right on the first days.
    for (const w of weeks) void ctx.ensurePage(weekPlace(w.id));
    for (let i = -6; i < dates.length; i++) void ctx.ensureDay(i < 0 ? addDays(first, i) : dates[i]);
  });

  const doc = $derived(ctx.page(place));
  const picks = $derived(picksOf(doc));
  const weeks = $derived((void ctx.version, monthStory(month, ctx.today, picks, (d) => ctx.day(d), routines(ctx.page('routines')))));
  const top = $derived(monthTop3(doc));
  const also = $derived(monthAlso(doc));
  const slots = $derived(doc ? top3Slots(doc) : []);
  const waiting = $derived(futureMonth(ctx.page('future'), month).filter(({ entry }) => entry.mark !== 'task' || entry.state === 'open'));
  const tasks = $derived([...top, ...also].map((e) => e.entry).filter((e) => e.mark === 'task'));
  const onMonth = $derived(weeks.reduce((n, w) => n + w.days.reduce((m, d) => m + d.lines.length, 0), 0));
  const routineDays = $derived(weeks.reduce((n, w) => n + w.days.filter((d) => d.routines).length, 0));
  const meta = $derived(`${onMonth} on the month · ${tasks.filter((t) => t.state === 'done').length} of ${tasks.length} month tasks done`);

  /** The rest of the month's lines, by tag: Me first, then the tags in Settings order. */
  const groups = $derived.by(() => {
    const order = ['me', ...ctx.tags.map((t) => t.key).filter((k) => k !== 'me')];
    const by = new Map<string, Entry[]>();
    for (const { entry } of also) {
      const key = entry.tag ?? 'me';
      by.set(key, [...(by.get(key) ?? []), entry]);
    }
    const name = (key: string) => (key === 'me' ? 'Me' : (ctx.tags.find((t) => t.key === key)?.short ?? key));
    return [...by.keys()].sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99)).map((key) => ({ key, name: name(key), entries: by.get(key)! }));
  });

  /** How the month felt: each day's mood from Close the day, counted (1.4.0). */
  const moods = $derived(moodCounts(weeks));
  let picked = $state<string | undefined>();
  $effect(() => {
    // Today is picked when the page opens on this month (its add line ready); none on another month.
    picked = month === thisMonth ? ctx.today : undefined;
  });
  let editing = $state<string | null>(null);
  let story = $state<{ scrollToToday: (smooth?: boolean) => void }>();
  const go = (m: string) => ctx.openFull('month', `${m}-01`);
  const rankOf = (id?: string) => {
    const index = slots.findIndex(({ entry }) => entry.id === id);
    return index < 0 ? undefined : index + 1;
  };
  const short = (m: string) => monthName(m, ctx.today).slice(0, 3);
</script>

<div class="book-page">
  <div class="left">
    <BookHead tag="Month" title={dateOf(first).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })} {meta}
      nav={{ back: () => go(previousMonth(month)), home: () => (month === thisMonth ? story?.scrollToToday() : go(thisMonth)), next: () => go(nextMonth(first)), backLabel: short(previousMonth(month)), homeLabel: month === thisMonth ? 'Today' : 'This month', nextLabel: short(nextMonth(first)), atHome: false }} />
    <ThisMonth {ctx} {month} />
    <ScrollArea>
      <MonthStory bind:this={story} {weeks} selected={picked} review={(w) => weekReview(ctx.page(weekPlace(w)))}
        onselect={(d) => (picked = picked === d ? undefined : d)}
        onopen={(d) => ctx.openFull('day', d)}
        onunpick={(d, id) => void ctx.run('month.pick', { date: d, id, on: false })}>
        {#snippet add(day)}
          <OpenLine today={ctx.today} date={day} noDates placeholder="write on the {Number(day.slice(8))}{['th', 'st', 'nd', 'rd'][(Number(day.slice(8)) % 100 > 10 && Number(day.slice(8)) % 100 < 14) || Number(day.slice(8)) % 10 > 3 ? 0 : Number(day.slice(8)) % 10]}…"
            onsave={(mark, text) => ctx.run('entry.add', { date: day, mark, text, ignoreDate: true, onMonth: true })} />
        {/snippet}
      </MonthStory>
    </ScrollArea>
  </div>

  <div class="right">
    <ScrollArea>
      <div class="rows" data-rows role="list">
        <Section title="Tasks this month" />
        {#each top as { entry } (entry.id)}
          <JournalRow {entry} date={place} {ctx} rank={rankOf(entry.id)} inTop3={rankOf(entry.id) !== undefined} {slots} editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
        {/each}
        {#each groups as group (group.key)}
          <h3 class="group">{group.name}</h3>
          {#each group.entries as entry (entry.id)}
            <JournalRow {entry} date={place} {ctx} {slots} editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
          {/each}
        {/each}
        {#if !top.length && !groups.length}<p class="nothing">Nothing planned for {monthName(month, ctx.today)} yet.</p>{/if}
        {#if waiting.length}
          <Section title="From the Future log" />
          {#each waiting as { entry } (entry.id)}
            <div class="waiting">
              <Row {entry} today={ctx.today} />
              <button onclick={() => ctx.run('entry.move', { date: 'future', id: entry.id, to: ctx.today })}>Put on today</button>
            </div>
          {/each}
        {/if}
      </div>
      {#snippet footer()}
        <OpenLine today={ctx.today} marks={['task', 'event', 'note']} months placeholder="add to {monthName(month, ctx.today)}…"
          onsave={(mark, text, ignoreDate, day) => ctx.run('entry.add', { date: place, mark, text, ignoreDate, day })} />
        <Section title="The month in numbers" />
        <div class="numbers">
          <span><b>{tasks.filter((t) => t.state === 'done').length}</b>done</span>
          <span><b>{tasks.filter((t) => t.state === 'open').length}</b>open</span>
          <span><b>{onMonth}</b>on the month</span>
          <span><b>{routineDays}</b>habit days</span>
        </div>
        {#if moods.some((m) => m.n)}
          <div class="moods" aria-label="How the month felt">
            {#each moods as m (m.mood)}<span class:none={!m.n}><i style:--c="var(--mood-{m.mood})"></i><b>{m.n}</b>{m.mood}</span>{/each}
          </div>
        {/if}
      {/snippet}
    </ScrollArea>
    <MonthKey {ctx} {month} />
  </div>
</div>

<style>
  .book-page { display: contents; }
  .group { margin: 12px 0 2px; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .numbers { display: flex; flex-wrap: wrap; gap: 8px 22px; margin: 2px 0 8px; }
  .numbers span { display: grid; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .numbers b { font: 400 30px/1.1 var(--font-title); color: var(--ink-primary); }
  .rows { display: grid; gap: 4px; padding: 2px 0 4px; }
  .nothing { margin: 2px 4px; font: 500 14px var(--font-text); color: var(--ink-secondary); }
  .waiting { position: relative; }
  .waiting :global(.row) { color: var(--ink-placeholder); }
  .waiting button { position: absolute; right: 8px; top: 11px; padding: 0; border: none; background: none; cursor: pointer; font: 600 12px var(--font-text); color: var(--accent-sky-deep); }
  .moods { display: flex; flex-wrap: wrap; gap: 4px 14px; margin: 0 0 8px; }
  .moods span { display: inline-flex; align-items: center; gap: 5px; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .moods span.none { opacity: 0.5; }
  .moods b { font: 700 13px var(--font-text); color: var(--ink-primary); }
  .moods i { width: 9px; height: 9px; transform: rotate(45deg); border-radius: 1.5px; background: var(--c); }
</style>
