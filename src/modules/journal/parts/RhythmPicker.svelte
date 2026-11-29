<script lang="ts">
  // How often a routine is meant to happen: Every day · N× a week · set days · Whenever.
  import { formatRhythm, parseRhythm, type Rhythm } from '../rules/routines';

  let { value, onchange }: { value: string; onchange: (rhythm: string) => void } = $props();

  const rhythm = $derived(parseRhythm(value));
  const set = (next: Rhythm) => onchange(formatRhythm(next));
  const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const dayIndex = (i: number) => (i + 1) % 7; // Monday first on screen, 0 = Sunday in the file

  function toggleDay(day: number) {
    const days = rhythm.kind === 'days' ? rhythm.days : [];
    const next = days.includes(day) ? days.filter((d) => d !== day) : [...days, day].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
    set(next.length ? { kind: 'days', days: next } : { kind: 'daily' });
  }
  const times = $derived(rhythm.kind === 'perWeek' ? rhythm.times : 3);
</script>

<div class="rhythm" role="group" aria-label="Rhythm">
  <button class="pill label-s" class:on={rhythm.kind === 'daily'} onclick={() => set({ kind: 'daily' })}>Every day</button>
  <span class="pill label-s week" class:on={rhythm.kind === 'perWeek'}>
    <button aria-label="Fewer" onclick={() => set({ kind: 'perWeek', times: Math.max(1, times - 1) })}>−</button>
    <button class="label" onclick={() => set({ kind: 'perWeek', times })}>{times}× a week</button>
    <button aria-label="More" onclick={() => set({ kind: 'perWeek', times: Math.min(6, times + 1) })}>+</button>
  </span>
  <span class="days" class:on={rhythm.kind === 'days'}>
    {#each DAYS as label, i}
      <button class="day label-s" class:on={rhythm.kind === 'days' && rhythm.days.includes(dayIndex(i))}
        aria-label="Day {i + 1}" onclick={() => toggleDay(dayIndex(i))}>{label}</button>
    {/each}
  </span>
  <button class="pill label-s" class:on={rhythm.kind === 'whenever'} onclick={() => set({ kind: 'whenever' })}>Whenever</button>
</div>

<style>
  .rhythm { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; }
  .pill { display: inline-flex; align-items: center; height: 32px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: 16px; background: var(--bg-surface); cursor: pointer; font-weight: 700; color: var(--ink-secondary); }
  .pill.on { color: var(--ink-on-fill); background: var(--accent-sky); border-color: var(--accent-sky); }
  .week { padding: 0 2px; gap: 0; cursor: default; }
  .week button { min-width: 32px; height: 32px; padding: 0 6px; border: none; background: none; color: inherit; cursor: pointer; font: inherit; }
  .days { display: inline-flex; gap: 2px; padding: 2px; border: 1px solid var(--line-default); border-radius: 13px; background: var(--bg-surface); }
  .days.on { border-color: var(--accent-sky); }
  .day { width: 32px; height: 32px; padding: 0; border: none; border-radius: 50%; background: none; cursor: pointer; color: var(--ink-secondary); font-weight: 700; }
  .day.on { color: var(--ink-on-fill); background: var(--accent-sky); }
</style>
