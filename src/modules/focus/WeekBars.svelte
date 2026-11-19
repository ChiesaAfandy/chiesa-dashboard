<script lang="ts">
  // This week's focus, a bar a day (today sky).
  import { duration, total, type Session } from './stats';

  let { days, today, sessions, height = 80 }: { days: string[]; today: string; sessions: Session[]; height?: number } = $props();
  const per = $derived(days.map((d) => total(sessions.filter((s) => s.day === d))));
  const most = $derived(Math.max(60, ...per));
  const NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
</script>

<div class="bars" style:--h="{height}px">
  {#each days as d, i (d)}
    <div class="bar" class:today={d === today}>
      <span class="v">{per[i] ? duration(per[i]).replace(' min', 'm') : ''}</span>
      <i style:height="{Math.max(4, (per[i] / most) * height)}px" class:none={!per[i]}></i>
      <span class="d">{NAMES[i]}</span>
    </div>
  {/each}
</div>

<style>
  .bars { display: grid; grid-template-columns: repeat(7, 1fr); align-items: end; gap: 10px; height: calc(var(--h) + 36px); }
  .bar { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 4px; height: 100%; }
  i { width: 100%; max-width: 42px; border-radius: 8px; background: #9fdcf5; }
  i.none { background: var(--line-soft); }
  .today i:not(.none) { background: var(--accent-sky); }
  .v { font: 700 10px var(--font-text); color: var(--ink-secondary); white-space: nowrap; }
  .d { font: 700 11px var(--font-text); color: var(--ink-placeholder); }
  .today .d { color: var(--accent-sky-deep); }
</style>
