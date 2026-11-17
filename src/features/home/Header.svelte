<script lang="ts">
  // The header card: the date as a journal heading, a greeting, and today's intention in handwriting.
  import { intention } from '../../core/format/day';
  import { dateOf, greeting } from '../../core/rules/time';
  import { clock } from '../../state/clock.svelte';
  import { journal } from '../../state/journal.svelte';
  import { settings } from '../../state/settings.svelte';

  const day = $derived(dateOf(journal.today));
  const weekday = $derived(day.toLocaleDateString('en-GB', { weekday: 'short' }));
  const month = $derived(day.toLocaleDateString('en-GB', { month: 'long' }));
  const doc = $derived(journal.days[journal.today]);
</script>

<header class="card" data-hit>
  <div class="date">
    <span class="big">{weekday} {day.getDate()}</span>
    <span class="side label-m">
      <span>{month}</span>
      <span class="hello">{greeting(clock.now)}, {settings.name}</span>
    </span>
  </div>
  {#if doc && intention(doc)}
    <p class="intention">{intention(doc)}</p>
  {/if}
</header>

<style>
  .card {
    padding: 16px 24px 20px 22px;
    background: rgb(255 255 255 / 0.86);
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
