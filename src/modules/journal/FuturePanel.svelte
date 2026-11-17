<script lang="ts">
  // The Future log as a quarter (Figma "Future · Panel"): last month (what
  // became of its plans), this month, then the months ahead; it scrolls for
  // later months. Each month shows its Future-log lines (no day yet) and the
  // plans that already have a day, inline: "Cousin's wedding · 18 Oct".
  import { previousMonth } from '../../core/commands/month';
  import type { DateItem, PageProps } from '../../core/modules';
  import { dateOf, isoDate, monthName, nextMonth } from '../../core/rules/time';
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
  const lastMonth = $derived(previousMonth(thisMonth));
  /** Last month, this month, and four ahead (the first three are the quarter in the title). */
  const months = $derived.by(() => {
    const list = [lastMonth, thisMonth];
    while (list.length < 6) list.push(nextMonth(`${list.at(-1)}-01`));
    return list;
  });
  const doc = $derived(ctx.page('future'));
  const later = $derived(futureMonths(doc).filter((m) => m > months.at(-1)!));

  let dated = $state<DateItem[]>([]);
  $effect(() => {
    void ctx.version;
    const end = months.at(-1)!;
    const last = isoDate(new Date(Number(end.slice(0, 4)), Number(end.slice(5, 7)), 0, 12));
    // Last month: only what happened from here on is interesting, so events only.
    void ctx.between(`${lastMonth}-01`, last).then((items) => (dated = items.filter((i) => i.kind === 'event' || i.date > ctx.today)));
  });

  let target = $state<string | undefined>();
  const ahead = $derived(months.slice(2));
  const chosen = $derived(target ?? ahead[0]);
  let editing = $state<string | null>(null);

  const name = (m: string) => dateOf(`${m}-01`).toLocaleDateString('en-GB', { month: 'short' });
  const title = $derived(`${name(months[0])} — ${name(months[2])} ${months[2].slice(0, 4)}`);
  const note = (m: string) => (m === lastMonth ? 'last month' : m === thisMonth ? 'this month' : '');
</script>

{#snippet monthBlock(month: string)}
  {@const lines = futureMonth(doc, month)}
  {@const days = dated.filter((item) => item.date.startsWith(month))}
  <Section title={monthName(month, ctx.today)} note={note(month) ? `· ${note(month)}` : ''} />
  {#each lines as { entry } (entry.id)}
    <JournalRow {entry} date="future" {ctx} editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
  {/each}
  {#each days as item (item.date + item.title + (item.id ?? ''))}
    <DateRow {item} variant="inline" onopen={() => ctx.open('journal', 'day', item.date)} />
  {/each}
  {#if !lines.length && !days.length}<p class="nothing">Nothing yet</p>{/if}
{/snippet}

<div class="page">
  <PageHead onfull={() => ctx.openFull('future')} tag="Future" {title} meta="Plans further out. Each month's items move into that month when it starts." />

  <ScrollArea>
    <div data-rows role="list">
      {#each months as month}{@render monthBlock(month)}{/each}
      {#each later as month}{@render monthBlock(month)}{/each}
    </div>

    {#snippet footer()}
      <div class="pills" role="radiogroup" aria-label="Month">
        {#each ahead as month}
          <button class="pill" class:on={chosen === month} role="radio" aria-checked={chosen === month} onclick={() => (target = month)}>{name(month)}</button>
        {/each}
      </div>
      <OpenLine today={ctx.today} marks={['task']} months target={monthName(chosen, ctx.today)}
        placeholder="plan for a later month… (a day: “4 dec”)"
        onsave={(mark, text, ignoreDate, day) => ctx.run('entry.add', { date: 'future', mark, text, ignoreDate, month: chosen, day })} />
    {/snippet}
  </ScrollArea>
</div>

<style>
  .page { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 14px; }
  [data-rows] { display: grid; gap: 2px; padding: 2px 0 4px; }
  .nothing { margin: 2px 0 4px 40px; font: 500 14px var(--font-text); color: var(--ink-placeholder); }
  .pills { display: flex; gap: 4px; margin-bottom: 6px; }
  .pill { height: 26px; padding: 0 12px; border: 1px solid var(--line-default); border-radius: 13px; background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .pill:hover { border-color: var(--accent-sky); }
  .pill.on { color: var(--ink-on-fill); background: var(--accent-sky); border-color: var(--accent-sky); }
</style>
