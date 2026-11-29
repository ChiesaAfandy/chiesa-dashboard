<script lang="ts">
  // The month's diamond, bottom right of the Month page (the same spot as Close the day; R9 §9):
  // "Start December" in the last 3 days of November (the method sets a month up at the end of the
  // one before), purple; "Start November" while November itself hasn't been started, quiet.
  // Close the week sits beside it (1.3.0): from Sunday 18:00 until Wednesday, while the week isn't closed.
  import { getMeta } from '../../../core/format/doc';
  import type { PageContext } from '../../../core/modules';
  import { monthPlace, weekPlace } from '../../../core/places';
  import { closableWeek, weekName } from '../rules/week';
  import { addDays, nextMonth } from '../../../core/rules/time';
  import Diamond from '../../../ui/Diamond.svelte';
  import Icon from '../../../ui/Icon.svelte';

  let { ctx, month }: { ctx: PageContext; month: string } = $props();
  const thisMonth = $derived(ctx.today.slice(0, 7));
  const next = $derived(nextMonth(`${thisMonth}-01`));
  const week = $derived(closableWeek(ctx.today, ctx.now.getHours()));
  const weekOpen = $derived(!!week && (() => { const doc = ctx.page(weekPlace(week)); return !doc || !getMeta(doc, 'closed'); })());
  const showWeek = $derived(weekOpen && month === thisMonth);
  $effect(() => {
    void ctx.ensurePage(monthPlace(thisMonth));
    void ctx.ensurePage(monthPlace(next));
    if (week) void ctx.ensurePage(weekPlace(week));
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

{#if key || showWeek}
  <span class="month-key">
    {#if showWeek}
      <Diamond size={key ? 96 : 112} keycap tone="purple" below label="Close {weekName(week!)}" onclick={() => ctx.openFull('month', ctx.today, 'weekClose')}>
        <Icon name="calendar-check" size={key ? 24 : 28} weight="bold" />
      </Diamond>
    {/if}
    {#if key}
    <Diamond size={112} keycap tone={key.tone} below label="Start {name(key.month)}" onclick={() => ctx.openFull('month', `${key.month}-01`, 'monthStart')}>
      <Icon name="sparkle" size={28} weight="bold" />
    </Diamond>
    {/if}
  </span>
{/if}

<style>
  .month-key { position: absolute; right: 44px; bottom: 50px; display: flex; align-items: flex-end; gap: 18px; }
</style>
