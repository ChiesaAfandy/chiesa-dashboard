<script lang="ts">
  // Future · Full page (Figma "Future · Full page"): the quarter over both
  // pages. Left: last month and this month; right: the months ahead and the
  // open line after the last one. Each page scrolls on its own.
  import { previousMonth } from '../../../core/commands/month';
  import type { DateItem, PageProps } from '../../../core/modules';
  import { dateOf, isoDate, monthName, nextMonth } from '../../../core/rules/time';
  import BookHead from '../../../journal/BookHead.svelte';
  import DateRow from '../../../journal/DateRow.svelte';
  import JournalRow from '../../../journal/JournalRow.svelte';
  import OpenLine from '../../../journal/OpenLine.svelte';
  import Section from '../../../journal/Section.svelte';
  import ScrollArea from '../../../ui/ScrollArea.svelte';
  import { futureMonth, futureMonths } from '../lists';

  let { ctx }: PageProps = $props();
  $effect(() => {
    void ctx.ensurePage('future');
  });

  const thisMonth = $derived(ctx.today.slice(0, 7));
  const lastMonth = $derived(previousMonth(thisMonth));
  const ahead = $derived.by(() => {
    const list = [nextMonth(ctx.today)];
    while (list.length < 4) list.push(nextMonth(`${list.at(-1)}-01`));
    return [...list, ...futureMonths(ctx.page('future')).filter((m) => m > list.at(-1)!)];
  });
  const doc = $derived(ctx.page('future'));

  let dated = $state<DateItem[]>([]);
  $effect(() => {
    void ctx.version;
    const end = ahead[3];
    void ctx.between(`${lastMonth}-01`, isoDate(new Date(Number(end.slice(0, 4)), Number(end.slice(5, 7)), 0, 12))).then((items) => (dated = items.filter((i) => i.kind === 'event' || i.date > ctx.today)));
  });

  let editing = $state<string | null>(null);
  let target = $state<string | undefined>();
  const chosen = $derived(target ?? ahead[0]);
  const name = (m: string) => dateOf(`${m}-01`).toLocaleDateString('en-GB', { month: 'short' });
  const note = (m: string) => (m === lastMonth ? '· last month' : m === thisMonth ? '· this month' : '');
</script>

{#snippet monthBlock(month: string)}
  {@const lines = futureMonth(doc, month)}
  {@const days = dated.filter((item) => item.date.startsWith(month))}
  <Section title={monthName(month, ctx.today)} note={note(month)} />
  {#each lines as { entry } (entry.id)}
    <JournalRow {entry} date="future" {ctx} editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
  {/each}
  {#each days as item (item.date + item.title + (item.id ?? ''))}
    <DateRow {item} variant="inline" onopen={() => ctx.openFull('day', item.date)} />
  {/each}
  {#if !lines.length && !days.length}<p class="nothing">– Nothing yet</p>{/if}
{/snippet}

<div class="book-page">
  <div class="left">
    <BookHead tag="Future" title="{name(lastMonth)} — {name(ahead[0])} {ahead[0].slice(0, 4)}" meta="Plans further out. Each month's items move into that month when it starts." />
    <ScrollArea>
      <div class="rows" data-rows role="list">
        {@render monthBlock(lastMonth)}
        {@render monthBlock(thisMonth)}
      </div>
    </ScrollArea>
  </div>
  <div class="right">
    <ScrollArea>
      <div class="rows" data-rows role="list">
        {#each ahead as month}{@render monthBlock(month)}{/each}
      </div>
      {#snippet footer()}
        <div class="pills">
          {#each ahead.slice(0, 4) as m}<button class:on={chosen === m} onclick={() => (target = m)}>{name(m)}</button>{/each}
        </div>
        <OpenLine today={ctx.today} marks={['task']} months target={monthName(chosen, ctx.today)} placeholder="plan for a later month…"
          onsave={(mark, text, ignoreDate, day) => ctx.run('entry.add', { date: 'future', mark, text, ignoreDate, month: chosen, day })} />
      {/snippet}
    </ScrollArea>
  </div>
</div>

<style>
  .book-page { display: contents; }
  .rows { display: grid; gap: 2px; padding: 2px 0 4px; }
  .nothing { margin: 2px 0 4px 8px; font: 500 17px var(--font-text); color: var(--ink-secondary); }
  .pills { display: flex; gap: 4px; margin-bottom: 6px; }
  .pills button { height: 26px; padding: 0 12px; border: 1px solid var(--line-default); border-radius: 13px; background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .pills button.on { color: var(--ink-on-fill); background: var(--accent-sky); border-color: var(--accent-sky); }
</style>
