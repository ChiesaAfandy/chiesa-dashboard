<script lang="ts">
  // The month's diamond, bottom right of the Month page (the same spot as Close the day; R9 §9):
  // "Start December" in the last 3 days of November (the method sets a month up at the end of the
  // one before), purple; "Start November" while November itself hasn't been started, quiet.
  // Close the week will sit beside it (Batch B).
  import { getMeta } from '../../../core/format/doc';
  import type { PageContext } from '../../../core/modules';
  import { monthPlace } from '../../../core/places';
  import { addDays, nextMonth } from '../../../core/rules/time';
  import Diamond from '../../../ui/Diamond.svelte';
  import Icon from '../../../ui/Icon.svelte';

  let { ctx, month }: { ctx: PageContext; month: string } = $props();
  const thisMonth = $derived(ctx.today.slice(0, 7));
  const next = $derived(nextMonth(`${thisMonth}-01`));
  $effect(() => {
    void ctx.ensurePage(monthPlace(thisMonth));
    void ctx.ensurePage(monthPlace(next));
  });
  const started = (m: string) => { const doc = ctx.page(monthPlace(m)); return !!doc && !!getMeta(doc, 'started'); };
  const name = (m: string) => new Date(`${m}-01T12:00:00`).toLocaleDateString('en-GB', { month: 'long' });
  /** The last 3 days of the month. */
  const ending = $derived(addDays(ctx.today, 3).slice(0, 7) !== thisMonth);
  const key = $derived(
    month !== thisMonth ? null
      : ending && !started(next) ? { month: next, tone: 'purple' as const }
      : !started(thisMonth) ? { month: thisMonth, tone: 'glass' as const }
      : null,
  );
</script>

{#if key}
  <span class="month-key">
    <Diamond size={112} keycap tone={key.tone} below label="Start {name(key.month)}" onclick={() => ctx.openFull('month', `${key.month}-01`, 'monthStart')}>
      <Icon name="sparkle" size={28} weight="bold" />
    </Diamond>
  </span>
{/if}

<style>
  .month-key { position: absolute; right: 44px; bottom: 50px; }
</style>
