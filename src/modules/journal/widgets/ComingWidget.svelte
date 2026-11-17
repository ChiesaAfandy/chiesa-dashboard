<script lang="ts">
  // The Coming months widget (Book, Someday page): what is planned for the next two months.
  import type { DateItem, PageProps } from '../../../core/modules';
  import { dateOf, isoDate, nextMonth } from '../../../core/rules/time';
  import WidgetCard from '../../../journal/WidgetCard.svelte';
  import { futureMonth } from '../lists';

  let { ctx }: PageProps = $props();
  $effect(() => {
    void ctx.ensurePage('future');
  });
  const months = $derived([nextMonth(ctx.today), nextMonth(`${nextMonth(ctx.today)}-01`)]);
  let dated = $state<DateItem[]>([]);
  $effect(() => {
    void ctx.version;
    const m = months[1];
    void ctx.between(`${months[0]}-01`, isoDate(new Date(Number(m.slice(0, 4)), Number(m.slice(5, 7)), 0, 12))).then((items) => (dated = items.filter((i) => i.kind === 'event')));
  });
  const short = (m: string) => dateOf(`${m}-01`).toLocaleDateString('en-GB', { month: 'short' });
  const rows = $derived([
    ...dated.map((i) => ({ text: `${i.title} · ${dateOf(i.date).getDate()} ${short(i.date.slice(0, 7))}`, month: short(i.date.slice(0, 7)) })),
    ...months.flatMap((m) => futureMonth(ctx.page('future'), m).map(({ entry }) => ({ text: entry.text, month: short(m) }))),
  ]);
</script>

<WidgetCard icon="calendar" title="Coming months" note="{short(months[0])} · {short(months[1])}">
  {#each rows.slice(0, 4) as row}
    <div class="row"><span class="text">{row.text}</span><span class="m">{row.month}</span></div>
  {:else}
    <p class="none">Nothing yet for {short(months[0])} or {short(months[1])}.</p>
  {/each}
</WidgetCard>

<style>
  .row { display: flex; align-items: center; gap: 12px; min-height: 44px; font: 500 14px var(--font-text); }
  .text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .m { font: 500 12px var(--font-text); color: var(--ink-secondary); }
  .none { margin: 6px 0; font: 500 13px var(--font-text); color: var(--ink-secondary); }
</style>
