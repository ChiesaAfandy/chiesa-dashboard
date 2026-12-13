<script lang="ts">
  // Quiet days: days with nothing written. One optional line each, or skip.
  // Nothing turns red and nothing resets.
  import type { RitualProps } from '../../core/modules';
  import { shortDate } from '../../core/rules/time';
  import RitualPanel from '../../ui/RitualPanel.svelte';

  let { ctx, dates = [] }: RitualProps = $props();
  let lines = $state<Record<string, string>>({});

  async function finish(withLines: boolean) {
    await ctx.run('day.catchUp', { dates, lines: withLines ? lines : {} });
    ctx.close();
  }
</script>

<RitualPanel title={dates.length >= 3 ? 'Welcome back' : 'Quiet days'}
  meta="{dates.length} {dates.length === 1 ? 'day' : 'days'} with nothing written" onclose={ctx.close}>
  <p class="lead body-s">
    {dates.length >= 3 ? 'Good to see you again. ' : ''}Want to leave a line for these days? Skip is fine too; nothing is lost.
  </p>
  {#each dates as date}
    <label class="day">
      <span class="label-m">{shortDate(date)}</span>
      <input class="body-m" bind:value={lines[date]} placeholder="what happened, in a few words (optional)" />
    </label>
  {/each}

  {#snippet footer()}
    <button onclick={() => finish(false)}>Skip all</button>
    <button class="primary" onclick={() => finish(true)}>Done</button>
  {/snippet}
</RitualPanel>

<style>
  .lead { margin: 0; }
  .day { display: grid; grid-template-columns: 96px 1fr; align-items: center; gap: 12px; }
  .day span { color: var(--ritual-deep); }
  input { height: 36px; padding: 0 12px; border: 1px solid var(--line-default); border-radius: var(--radius-row); background: var(--bg-surface); user-select: text; }
  input:focus-visible { border-color: var(--ritual-purple); box-shadow: 0 0 0 3px var(--ritual-soft); }
</style>
