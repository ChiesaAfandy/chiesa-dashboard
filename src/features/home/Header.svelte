<script lang="ts">
  // The header card: the date as a journal heading, a greeting, and today's intention in handwriting.
  import { intention } from '../../core/format/day';
  import { dateOf, greeting } from '../../core/rules/time';
  import { clock } from '../../state/clock.svelte';
  import { vault } from '../../state/vault.svelte';
  import { intentionFor, settings } from '../../state/settings.svelte';

  const day = $derived(dateOf(vault.today));
  const weekday = $derived(day.toLocaleDateString('en-GB', { weekday: 'short' }));
  const month = $derived(day.toLocaleDateString('en-GB', { month: 'long' }));
  const doc = $derived(vault.days[vault.today]);
  // The day file's intention, or (no day file, the Journal off) the one from Settings.
  const line = $derived((doc && intention(doc)) || intentionFor(vault.today));
</script>

<header class="card" data-hit>
  <div class="date">
    <span class="big">{weekday} {day.getDate()}</span>
    <span class="side label-m">
      <span>{month}</span>
      <span class="hello">{greeting(clock.now)}, {settings.name}</span>
    </span>
  </div>
  {#if line}
    <p class="intention">{line}</p>
  {/if}
</header>

<style>
  .card {
    padding: 16px 24px 20px 22px;
    background: var(--surface-glass-soft);
    border: 1px solid var(--line-soft);
    border-radius: var(--radius-glass);
    box-shadow: var(--shadow-card);
  }
  .date { display: flex; align-items: center; gap: 18px; }
  .big { font: 200 68px/1.25 var(--font-title); letter-spacing: -1px; }
  .side { display: grid; gap: 6px; color: var(--ink-secondary); }
  .hello { font-weight: 500; }
  .intention {
    margin: 4px 0 0 2px;
    padding-bottom: 6px;
    font: 400 18px/1.3 var(--font-hand);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    border-bottom: 3px solid var(--accent-sky);
    border-radius: 0 0 40px 40px / 0 0 6px 6px;
  }
</style>
