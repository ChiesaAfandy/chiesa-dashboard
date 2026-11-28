<script lang="ts">
  // The Close the day diamond, bottom right of a day's spread (Day and Timeline, decided 28 Nov):
  // quiet by day, purple from the close-the-day time; quiet on an older day nobody closed (never red);
  // "Closed 00.35" afterwards, which opens Close the day again.
  import { isClosed } from '../../../core/format/day';
  import { getMeta } from '../../../core/format/doc';
  import type { PageProps } from '../../../core/modules';
  import { showTime } from '../../../core/rules/showtime.svelte';
  import Diamond from '../../../ui/Diamond.svelte';
  import Icon from '../../../ui/Icon.svelte';
  import { dayPhase } from '../rules/day';

  let { ctx, date }: { ctx: PageProps['ctx']; date: string } = $props();
  const doc = $derived(ctx.day(date));
  const closedAt = $derived.by(() => {
    const at = doc && isClosed(doc) ? getMeta(doc, 'closed') : undefined;
    return at && /T/.test(at) ? at.split('T')[1] : at ? 'looked at' : '';
  });
  const key = $derived(
    date > ctx.today ? null
      : closedAt ? { tone: 'glass' as const, icon: 'check', label: /\d/.test(closedAt) ? `Closed ${showTime(closedAt)}` : 'Closed', title: 'Open Close the day again' }
      : date === ctx.today ? { tone: dayPhase(doc, ctx.now, ctx.clock, date) === 'open' ? ('glass' as const) : ('purple' as const), icon: 'moon-stars', label: 'Close the day', title: '' }
      : { tone: 'glass' as const, icon: 'moon-stars', label: 'Close this day', title: '' },
  );
</script>

{#if key}
  <span class="close-key" class:done={!!closedAt}>
    <Diamond size={closedAt ? 84 : 112} keycap tone={key.tone} below label={key.label} title={key.title} onclick={() => ctx.openFull('day', date, 'closeDay')}>
      <Icon name={key.icon} size={closedAt ? 20 : 28} weight="bold" />
    </Diamond>
  </span>
{/if}

<style>
  .close-key { position: absolute; right: 44px; bottom: 50px; }
</style>
