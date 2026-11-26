<script lang="ts">
  // The Month widget (Book, Future page): this month's Top 3 and the next plan with a date.
  import { top3Slots } from '../../../core/format/day';
  import type { DateItem, PageProps } from '../../../core/modules';
  import { monthPlace } from '../../../core/places';
  import { monthName, shortDate } from '../../../core/rules/time';
  import WidgetCard from '../parts/WidgetCard.svelte';
  import Tag from '../../../ui/Tag.svelte';

  let { ctx }: PageProps = $props();
  const place = $derived(monthPlace(ctx.today.slice(0, 7)));
  $effect(() => {
    void ctx.ensurePage(place);
  });
  const slots = $derived(ctx.page(place) ? top3Slots(ctx.page(place)!).slice(0, 3) : []);
  let next = $state<DateItem | undefined>();
  $effect(() => {
    void ctx.version;
    void ctx.between(ctx.today, `${ctx.today.slice(0, 7)}-31`).then((items) => (next = items.find((i) => i.kind === 'event' && i.date > ctx.today)));
  });
</script>

<WidgetCard icon="calendar" title={monthName(ctx.today.slice(0, 7), ctx.today)} note="this month's top 3">
  {#each slots as { entry } (entry.id)}
    <div class="row">
      <span class="text" class:done={entry.state === 'done'}>{entry.text}</span>
      {#if entry.tag && entry.tag !== 'me'}<Tag tag={entry.tag} />{/if}
      <button class="tick" class:done={entry.state === 'done'} onclick={() => ctx.run('entry.done', { date: place, id: entry.id })} aria-label="Done"></button>
    </div>
  {:else}
    <p class="none">No Top 3 for the month yet.</p>
  {/each}
  {#if next}<div class="row"><span class="text">Next · {shortDate(next.date).replace(/ \w+$/, '')} · {next.title}</span>{#if next.tag}<Tag tag={next.tag} />{/if}</div>{/if}
</WidgetCard>

<style>
  .row { display: flex; align-items: center; gap: 12px; min-height: 44px; font: 500 14px var(--font-text); }
  .text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .text.done { color: var(--ink-placeholder); }
  .tick { position: relative; width: 26px; height: 26px; padding: 0; border: none; background: none; cursor: pointer; flex: none; }
  .tick::before { content: ''; position: absolute; inset: 5px; transform: rotate(45deg); border: 1.3px solid var(--line-default); border-radius: 3px; background: var(--bg-surface); }
  .tick.done::before { background: var(--accent-sky); border-color: var(--accent-sky); }
  .none { margin: 6px 0; font: 500 13px var(--font-text); color: var(--ink-secondary); }
</style>
