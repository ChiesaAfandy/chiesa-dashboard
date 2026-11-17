<script lang="ts">
  // The Month page (Figma "Month · Panel"): the month as big date diamonds
  // (dots = lines written that day), Coming up from the date spine, then the
  // month's Top 3 and "Also this month". Pick a date and the open line writes
  // to that day's file; click the picked date again to open that day.
  // The calendar stays put; the lists under it scroll.
  import { previousMonth } from '../../core/commands/month';
  import { top3Slots } from '../../core/format/day';
  import { getMeta } from '../../core/format/doc';
  import type { DateItem, PageProps } from '../../core/modules';
  import { monthPlace } from '../../core/places';
  import { dateOf, isoDate, monthName, nextMonth, shortDate } from '../../core/rules/time';
  import DateDiamonds from '../../journal/DateDiamonds.svelte';
  import DateRow from '../../journal/DateRow.svelte';
  import JournalRow from '../../journal/JournalRow.svelte';
  import OpenLine from '../../journal/OpenLine.svelte';
  import PageHead from '../../journal/PageHead.svelte';
  import Section from '../../journal/Section.svelte';
  import ScrollArea from '../../ui/ScrollArea.svelte';
  import { monthAlso, monthTop3 } from './lists';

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
  const tasks = $derived([...top, ...also].map((e) => e.entry).filter((e) => e.mark === 'task'));
  const days = $derived(Number(last.slice(8)));
  const meta = $derived(
    `${Object.keys(dots).length} of ${days} days logged · ${tasks.filter((t) => t.state === 'done').length} of ${tasks.length} month tasks done`,
  );

  let picked = $state<string | undefined>();
  let editing = $state<string | null>(null);
  const pickedItems = $derived(picked ? coming.filter((i) => i.date === picked).length : 0);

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
  const short = (m: string) => monthName(m, ctx.today).split(' ')[0].slice(0, 3);
</script>

<div class="page">
  <PageHead onfull={() => ctx.openFull('month', first)} tag="Month" title={dateOf(first).toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })} {meta}
    intention={doc ? (getMeta(doc, 'intention') ?? '') : ''}
    note={month < thisMonth ? 'Looking back at a past month.' : month > thisMonth ? 'Planning ahead. A picked date writes to that day.' : ''}
    nav={{ back: () => go(previousMonth(month)), home: () => go(thisMonth), next: () => go(nextMonth(first)), backLabel: short(previousMonth(month)), homeLabel: 'This month', nextLabel: short(nextMonth(first)), atHome: month === thisMonth }} />

  <div class="calendar">
    <Section title="Calendar" />
    <DateDiamonds {month} today={ctx.today} {dots} selected={picked} size={36} wide onpick={pick} />
  </div>

  <ScrollArea>
    <div data-rows role="list">
      <Section title="Coming up" />
      {#each coming as item (item.date + item.title + (item.id ?? ''))}
        <DateRow {item} onopen={() => ctx.open('journal', 'day', item.date)} />
      {:else}
        <p class="nothing">Nothing planned on a date yet. Pick a date and write it below.</p>
      {/each}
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

    {#snippet footer()}
      {#if picked}<p class="hint">{shortDate(picked)} · {pickedItems} {pickedItems === 1 ? 'thing' : 'things'} that day. Click another date to change it, or click it again to open the day.</p>{/if}
      <OpenLine today={ctx.today} marks={['task', 'event', 'note']} months target={picked ? shortDate(picked) : undefined}
        onclearTarget={() => (picked = undefined)} placeholder={picked ? 'write a plan for that day…' : 'write a plan…'}
        onsave={(mark, text, ignoreDate, day) => ctx.run('entry.add', { date: place, mark, text, ignoreDate, day: day ?? picked })} />
    {/snippet}
  </ScrollArea>
</div>

<style>
  .page { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 10px; }
  .calendar { flex: none; }
  [data-rows] { display: grid; gap: 4px; padding: 2px 0 4px; }
  .nothing { margin: 2px 4px; font: 500 14px var(--font-text); color: var(--ink-secondary); }
  .hint { margin: 0 0 6px; font: 500 12px var(--font-text); color: var(--ink-secondary); }
</style>
