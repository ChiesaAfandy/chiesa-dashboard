<script lang="ts">
  import Icon from '../../ui/Icon.svelte';
  // Quiet days (Figma "Catch up blank days" / "Welcome back"): days with
  // nothing written. One optional line each, or skip. Nothing resets, and it
  // stays calm purple (decided 16 Nov), never red.
  import type { RitualProps } from '../../core/modules';
  import { shortDate } from '../../core/rules/time';
  import RitualPanel from '../../ui/RitualPanel.svelte';

  let { ctx, dates = [] }: RitualProps = $props();
  let lines = $state<Record<string, string>>({});

  async function finish(withLines: boolean) {
    await ctx.run('day.catchUp', { dates, lines: withLines ? lines : {} });
    ctx.close();
  }
  const welcome = $derived(dates.length >= 3);
  const names = $derived(dates.map((d) => shortDate(d).replace(/ \w+$/, '')));
</script>

<RitualPanel icon={welcome ? 'sparkle' : 'note-pencil'} title={welcome ? `Welcome back, ${ctx.prefs.shared.name}` : `${dates.length} quiet ${dates.length === 1 ? 'day' : 'days'}`}
  meta={welcome ? `you were away ${dates.length} days` : dates.length <= 2 ? names.join(' and ') : `${names[0]} – ${names.at(-1)}`} onclose={() => ctx.close()}>
  <p class="note">{welcome ? 'One line per day if you like. All optional, nothing resets.' : `Nothing was logged on ${dates.length === 1 ? 'this day' : 'these days'}. One line each if you like, or skip. Nothing resets.`}</p>
  {#each dates as date, i}
    <label class="day">
      <span>{shortDate(date)}</span>
      <input class:first={i === 0} bind:value={lines[date]} placeholder="one line, or leave it blank" />
    </label>
  {/each}

  {#snippet footer()}
    <button class="btn small" onclick={() => finish(false)}>Skip all</button>
    <span class="spacer"></span>
    <button class="btn main" onclick={() => finish(true)}><Icon name="check" size={14} weight="bold" />Done</button>
  {/snippet}
</RitualPanel>

<style>
  .day { display: grid; grid-template-columns: 80px 1fr; align-items: center; gap: 12px; }
  .day span { font: 500 13px var(--font-text); color: var(--ink-secondary); }
  input { height: 34px; padding: 0 12px; border: 1px solid var(--line-default); border-radius: var(--radius-row); background: var(--bg-surface); font: 400 16px var(--font-hand); user-select: text; }
  input:focus-visible { border-color: var(--ritual-purple); box-shadow: 0 0 0 3px var(--ritual-soft); }
</style>
