<script lang="ts">
  // Focus's peek (Figma 135): drawn inside the Focus card when it grows (the
  // card takes the Today card's place): Today (the day strip and the
  // sessions, or the day's goal waiting) · Week (a bar a day).
  import type { PageContext } from '../../core/modules';
  import DayStrip from './DayStrip.svelte';
  import { loadSessions, weekOf } from './load';
  import { duration, total, type Session } from './stats';
  import WeekBars from './WeekBars.svelte';

  let { ctx, id }: { ctx: PageContext; id: string } = $props();

  let sessions = $state<Session[]>([]);
  $effect(() => {
    void ctx.version;
    void ctx.focus.state.logged;
    void loadSessions(ctx, 2).then((all) => (sessions = all));
  });
  const today = $derived(sessions.filter((s) => s.day === ctx.today));
  const week = $derived(weekOf(ctx.today));
  const inWeek = $derived(sessions.filter((s) => week.includes(s.day)));
  const goal = $derived(ctx.prefs.shared.focus.goal);
</script>

{#if id === 'today'}
  <p class="title"><span>Today</span><small>{duration(total(today))} focused · {today.length} {today.length === 1 ? 'session' : 'sessions'}</small></p>
  {#if today.length}
    <DayStrip {ctx} sessions={today} rows={3} />
  {:else}
    <!-- Nothing yet: the day's goal, waiting. -->
    <p class="waiting">
      <span class="dias">{#each { length: goal } as _}<i></i>{/each}</span>
      <span>{goal} to go today · start the first one above</span>
    </p>
  {/if}
{:else}
  <p class="title"><span>This week</span><small>{duration(total(inWeek))} · {inWeek.length} sessions</small></p>
  <WeekBars days={week} today={ctx.today} sessions={inWeek} height={110} />
{/if}

<style>
  .title { display: flex; align-items: baseline; gap: 10px; margin: 0 0 12px; }
  .title span { font: 500 20px/1 var(--font-title); }
  .title small { font: 500 12px var(--font-text); color: var(--ink-secondary); }
  .waiting { display: flex; align-items: center; gap: 14px; margin: 6px 0 4px; padding: 14px 16px; border: 1px dashed var(--line-default); border-radius: 10px; font: 600 13px var(--font-text); color: var(--ink-secondary); }
  .dias { display: flex; gap: 8px; }
  .dias i { width: 11px; height: 11px; transform: rotate(45deg); border: 1.5px solid var(--accent-sky); border-radius: 2px; }
</style>
