<script lang="ts">
  // The Future log: the next six months. Each month shows what is planned
  // for it without a day (Journal/Future.md) and, under that, what already
  // has a day in that month (from the day files, through the date spine).
  // When a month starts, its lines move into the Month page (Month start).
  import type { DateItem, PageProps } from '../../core/modules';
  import { isoDate, monthName, nextMonth } from '../../core/rules/time';
  import DateRow from '../../journal/DateRow.svelte';
  import JournalRow from '../../journal/JournalRow.svelte';
  import OpenLine from '../../journal/OpenLine.svelte';
  import PageHead from '../../journal/PageHead.svelte';
  import Section from '../../journal/Section.svelte';
  import ScrollArea from '../../ui/ScrollArea.svelte';
  import { futureMonth, futureMonths } from './lists';

  let { ctx }: PageProps = $props();

  $effect(() => {
    void ctx.ensurePage('future');
  });

  const thisMonth = $derived(ctx.today.slice(0, 7));
  const months = $derived.by(() => {
    const list = [nextMonth(ctx.today)];
    while (list.length < 6) list.push(nextMonth(`${list.at(-1)}-01`));
    return list;
  });
  const doc = $derived(ctx.page('future'));
  // Months left behind in the file (their month started but nothing moved them) are shown first.
  const behind = $derived(futureMonths(doc).filter((m) => m <= thisMonth && futureMonth(doc, m).some(({ entry }) => entry.state === 'open')));
  const later = $derived(futureMonths(doc).filter((m) => m > months.at(-1)!));

  let dated = $state<DateItem[]>([]);
  $effect(() => {
    void ctx.version;
    const last = months.at(-1)!;
    const end = isoDate(new Date(Number(last.slice(0, 4)), Number(last.slice(5, 7)), 0, 12));
    void ctx.between(`${months[0]}-01`, end).then((items) => (dated = items));
  });

  let target = $state<string | undefined>();
  const chosen = $derived(target ?? months[0]);
  let editing = $state<string | null>(null);
  const count = $derived([...behind, ...months, ...later].reduce((n, m) => n + futureMonth(doc, m).filter(({ entry }) => entry.state === 'open').length, 0));
</script>

{#snippet monthBlock(month: string)}
  {@const lines = futureMonth(doc, month)}
  {@const days = dated.filter((item) => item.date.startsWith(month))}
  <Section title={monthName(month, ctx.today)} note={lines.length + days.length ? `${lines.length + days.length}` : ''}>
    {#if month <= thisMonth}<span class="late label-s">month started · move these</span>{/if}
  </Section>
  {#each lines as { entry } (entry.id)}
    <JournalRow {entry} date="future" {ctx} editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
  {/each}
  {#each days as item (item.date + item.title + (item.id ?? ''))}
    <DateRow {item} onopen={() => ctx.open('journal', 'day', item.date)} />
  {/each}
  {#if !lines.length && !days.length}<p class="nothing label-s">Nothing yet</p>{/if}
{/snippet}

<div class="page">
  <PageHead tag="Future" tone="later" title="The next six months" meta="{count} planned without a day · things with a day live in that day" />

  <ScrollArea>
    <div data-rows role="list">
      {#each behind as month}{@render monthBlock(month)}{/each}
      {#each months as month}{@render monthBlock(month)}{/each}
      {#each later as month}{@render monthBlock(month)}{/each}
    </div>

    {#snippet footer()}
      <div class="pills" role="radiogroup" aria-label="Month">
        {#each months as month}
          <button class="pill label-s" class:on={chosen === month} role="radio" aria-checked={chosen === month} onclick={() => (target = month)}>
            {monthName(month, ctx.today).slice(0, 3)}
          </button>
        {/each}
      </div>
      <OpenLine today={ctx.today} marks={['task', 'event']} months target={monthName(chosen, ctx.today)}
        placeholder="something for {monthName(chosen, ctx.today)}… (a day: “4 dec”)"
        onsave={(mark, text, ignoreDate) => ctx.run('entry.add', { date: 'future', mark, text, ignoreDate, month: chosen })} />
    {/snippet}
  </ScrollArea>
</div>

<style>
  .page { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: var(--space-3); }
  [data-rows] { display: grid; gap: var(--space-1); padding: 2px 3px 4px; }
  .nothing { margin: 0 4px 4px 12px; color: var(--ink-placeholder); }
  .late { color: var(--signal-red); }
  .pills { display: flex; gap: 4px; margin-bottom: 6px; }
  .pill { padding: 3px 10px; border: 1px solid var(--line-default); border-radius: 12px; background: var(--bg-surface); cursor: pointer; font-weight: 700; color: var(--ink-secondary); }
  .pill:hover { border-color: var(--accent-sky); }
  .pill.on { color: var(--ink-on-fill); background: var(--accent-sky); border-color: var(--accent-sky); }
</style>
