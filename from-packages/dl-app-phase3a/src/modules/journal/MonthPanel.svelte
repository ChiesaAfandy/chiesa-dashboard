<script lang="ts">
  // The Month page: the month as date diamonds with Coming up beside it, then
  // the month's Top 3 and "Also this month". Pick a date and the open line
  // writes to that day (a dated plan lives in its day file); click the picked
  // date again to open that day.
  import { top3Slots } from '../../core/format/day';
  import type { DateItem, PageProps } from '../../core/modules';
  import { monthPlace } from '../../core/places';
  import { dateOf, isoDate, nextMonth, shortDate } from '../../core/rules/time';
  import { previousMonth } from '../../core/commands/month';
  import DateDiamonds from '../../journal/DateDiamonds.svelte';
  import DateRow from '../../journal/DateRow.svelte';
  import EmptyCard from '../../journal/EmptyCard.svelte';
  import JournalRow from '../../journal/JournalRow.svelte';
  import OpenLine from '../../journal/OpenLine.svelte';
  import PageHead from '../../journal/PageHead.svelte';
  import Section from '../../journal/Section.svelte';
  import ScrollArea from '../../ui/ScrollArea.svelte';
  import { monthAlso, monthTop3 } from './lists';
  import { getMeta } from '../../core/format/doc';

  let { ctx, date: shown }: PageProps = $props();

  const month = $derived((shown ?? ctx.today).slice(0, 7));
  const place = $derived(monthPlace(month));
  const first = $derived(`${month}-01`);
  const last = $derived(isoDate(new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0, 12)));
  const thisMonth = $derived(ctx.today.slice(0, 7));

  $effect(() => {
    void ctx.ensurePage(place);
  });

  // The spine and the dots are asked again whenever a journal file changes.
  let coming = $state<DateItem[]>([]);
  let dots = $state<Record<string, number>>({});
  $effect(() => {
    void ctx.version;
    const from = month === thisMonth ? ctx.today : first;
    // Events from today on; open tasks only from tomorrow (today's are on the Day page).
    void ctx.between(from, last).then((items) => (coming = items.filter((i) => i.kind !== 'task' || i.date > ctx.today)));
    void ctx.loggedDays(first, last).then((found) => (dots = found));
  });

  const doc = $derived(ctx.page(place));
  const top = $derived(monthTop3(doc));
  const also = $derived(monthAlso(doc));
  const slots = $derived(doc ? top3Slots(doc) : []);
  const open = $derived([...top, ...also].filter(({ entry }) => entry.mark === 'task' && entry.state === 'open').length);
  const written = $derived(Object.keys(dots).length);
  const title = $derived(dateOf(first).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }));
  const kind = $derived(month === thisMonth ? 'This month' : month < thisMonth ? 'Past month' : 'Next months');

  let picked = $state<string | undefined>();
  let editing = $state<string | null>(null);

  function pick(date: string) {
    if (picked === date) ctx.open('journal', 'day', date);
    else picked = date;
  }
  function go(to: string) {
    picked = undefined;
    editing = null;
    ctx.open('journal', 'month', `${to}-01`);
  }
  const rankOf = (id?: string) => {
    const index = slots.findIndex(({ entry }) => entry.id === id);
    return index < 0 ? undefined : index + 1;
  };
</script>

<div class="page">
  <PageHead tag={kind} tone={month === thisMonth ? 'now' : month < thisMonth ? 'past' : 'later'} {title}
    meta="{open} open · {written} {written === 1 ? 'day' : 'days'} written{doc && !getMeta(doc, 'started') && month === thisMonth ? ' · not started yet' : ''}"
    intention={doc ? (getMeta(doc, 'intention') ?? '') : ''}
    nav={{ back: () => go(previousMonth(month)), home: () => go(thisMonth), next: () => go(nextMonth(first)), homeLabel: 'This month', atHome: month === thisMonth }} />

  <div class="top">
    <div class="calendar">
      <DateDiamonds {month} today={ctx.today} {dots} selected={picked} size={33} onpick={pick} />
      <p class="hint label-s">{picked ? `Writing to ${shortDate(picked)} · click it again to open the day` : 'Pick a date to plan on it'}</p>
    </div>
    <div class="coming">
      <Section title="Coming up" />
      {#each coming.slice(0, 7) as item (item.date + item.title + (item.id ?? ''))}
        <DateRow {item} onopen={() => ctx.open('journal', 'day', item.date)} />
      {:else}
        <p class="nothing body-s">Nothing planned on a date yet.</p>
      {/each}
      {#if coming.length > 7}<p class="more label-s">+{coming.length - 7} more this month</p>{/if}
    </div>
  </div>

  <ScrollArea>
    {#if !top.length && !also.length}
      <EmptyCard text="Nothing for the month yet. Write what this month is about below, or pick a date first." />
    {:else}
      <div data-rows role="list">
        {#if top.length}
          <Section title="Top 3 of the month" />
          {#each top as { entry } (entry.id)}
            <JournalRow {entry} date={place} {ctx} rank={rankOf(entry.id)} inTop3={rankOf(entry.id) !== undefined} {slots}
              editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
          {/each}
        {/if}
        {#if also.length}
          <Section title="Also this month" />
          {#each also as { entry } (entry.id)}
            <JournalRow {entry} date={place} {ctx} {slots} editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
          {/each}
        {/if}
      </div>
    {/if}

    {#snippet footer()}
      <OpenLine today={ctx.today} marks={['task', 'event']} months target={picked ? shortDate(picked) : undefined}
        onclearTarget={() => (picked = undefined)} placeholder={picked ? `plan something on ${shortDate(picked)}…` : 'something for this month…'}
        onsave={(mark, text, ignoreDate) => ctx.run('entry.add', { date: place, mark, text, ignoreDate, day: picked })} />
    {/snippet}
  </ScrollArea>
</div>

<style>
  .page { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: var(--space-3); }
  .top { display: grid; grid-template-columns: auto 1fr; gap: 24px; }
  .hint { margin: 6px 0 0; color: var(--ink-secondary); }
  .coming { min-width: 0; }
  .nothing { margin: 4px; color: var(--ink-secondary); }
  .more { margin: 4px; color: var(--ink-secondary); }
  [data-rows] { display: grid; gap: var(--space-1); padding: 2px 3px 4px; }
</style>
