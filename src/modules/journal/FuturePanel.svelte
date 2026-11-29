<script lang="ts">
  // Future · Panel (1.2.9): the short version of the full page. The next three months, each with its
  // targets, waiting lines and what your days already hold, then any later month that has something.
  // The add line writes into the month picked with the month buttons.
  import type { DateItem, PageProps } from '../../core/modules';
  import { isoDate, monthName, nextMonth } from '../../core/rules/time';
  import FutureMonth from './parts/FutureMonth.svelte';
  import OpenLine from './parts/OpenLine.svelte';
  import PageHead from './parts/PageHead.svelte';
  import ScrollArea from '../../ui/ScrollArea.svelte';
  import { futureMonths } from './lists';

  let { ctx }: PageProps = $props();
  $effect(() => void ctx.ensurePage('future'));
  const thisMonth = $derived(ctx.today.slice(0, 7));
  const months = $derived.by(() => {
    const list = [nextMonth(`${thisMonth}-01`)];
    while (list.length < 3) list.push(nextMonth(`${list.at(-1)}-01`));
    return list;
  });
  const later = $derived(futureMonths(ctx.page('future')).filter((m) => m > months[2]));
  const ahead = $derived([...months, ...later]);
  let dated = $state<DateItem[]>([]);
  $effect(() => {
    void ctx.version;
    const end = ahead.at(-1)!;
    void ctx.between(`${months[0]}-01`, isoDate(new Date(Number(end.slice(0, 4)), Number(end.slice(5, 7)), 0, 12)))
      .then((items) => (dated = items.filter((i) => i.kind === 'event' || i.kind === 'task')));
  });
  let picked = $state<string | undefined>();
  const chosen = $derived(picked && ahead.includes(picked) ? picked : ahead[0]);
  const short = (m: string) => monthName(m, ctx.today).split(' ')[0].slice(0, 3);
</script>

<div class="page">
  <PageHead {ctx} onfull={() => ctx.openFull('future')} tag="Future" title="Coming months" meta="{monthName(months[0], ctx.today)} – {monthName(months[2], ctx.today)}" />
  <ScrollArea>
    <div data-rows role="list">
      {#each ahead as month (month)}<FutureMonth {ctx} {month} {dated} />{/each}
    </div>
    {#snippet footer()}
      <div class="pills" role="radiogroup" aria-label="Month">
        {#each ahead as month (month)}
          <button class="pill" class:on={chosen === month} role="radio" aria-checked={chosen === month} onclick={() => (picked = month)}>{short(month)}</button>
        {/each}
      </div>
      <OpenLine today={ctx.today} marks={['task', 'event', 'note']} months target={monthName(chosen, ctx.today)} placeholder="plan for {monthName(chosen, ctx.today).split(' ')[0]}…"
        onsave={(mark, text, ignoreDate, day) => ctx.run('entry.add', { date: 'future', mark, text, ignoreDate, month: chosen, day })} />
    {/snippet}
  </ScrollArea>
</div>

<style>
  .page { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 14px; }
  [data-rows] { display: grid; gap: 2px; padding: 2px 0 4px; }
  .pills { display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 6px; }
  .pill { height: 26px; padding: 0 12px; border: 1px solid var(--line-default); border-radius: 13px; background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .pill:hover { border-color: var(--accent-sky); }
  .pill.on { color: var(--ink-on-fill); background: var(--accent-sky); border-color: var(--accent-sky); }
</style>
