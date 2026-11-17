<script lang="ts">
  // The routines asked for on a day, at the end of the Day page. A click
  // ticks one for that day (and takes the tick back).
  import type { PageContext } from '../../core/modules';
  import { isDue, parseRhythm } from '../../core/rules/routines';
  import { addDays } from '../../core/rules/time';
  import Section from '../../journal/Section.svelte';
  import { routines, tickedIn } from './lists';

  let { ctx, date }: { ctx: PageContext; date: string } = $props();

  $effect(() => {
    void ctx.ensurePage('routines');
    for (let back = 0; back < 7; back++) void ctx.ensureDay(addDays(date, -back)); // "4× a week" looks back a week
  });

  const due = $derived(
    routines(ctx.page('routines'))
      .filter((r) => r.id)
      .map((r) => ({ routine: r, done: tickedIn(ctx.day(date), r.id!) }))
      .filter(({ routine, done }) => done || isDue(parseRhythm(routine.rhythm), date, (d) => tickedIn(ctx.day(d), routine.id!))),
  );
  const doneCount = $derived(due.filter((d) => d.done).length);
</script>

{#if due.length}
  <Section title="Routines" note="{doneCount} of {due.length}" />
  <div class="ticks">
    {#each due as { routine, done } (routine.id)}
      <button class="tick label-m" class:done onclick={() => ctx.run('routine.tick', { date, id: routine.id, text: routine.text })}
        aria-pressed={done} title={done ? 'Take the tick back' : 'Done today'}>
        <span class="shape"></span>{routine.text}
      </button>
    {/each}
  </div>
{/if}

<style>
  .ticks { display: flex; flex-wrap: wrap; gap: 6px; padding: 0 3px 6px; }
  .tick {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    height: 30px;
    padding: 0 12px 0 10px;
    border: 1px solid var(--line-default);
    border-radius: 15px;
    background: var(--bg-surface);
    cursor: pointer;
    color: var(--ink-primary);
  }
  .tick:hover { border-color: var(--accent-sky); background: var(--accent-sky-soft); }
  .tick.done { color: var(--ink-secondary); }
  .shape { width: 9px; height: 9px; transform: rotate(45deg); border: 1.5px solid var(--ink-primary); border-radius: 2px; }
  .done .shape { background: var(--accent-sky); border-color: var(--accent-sky); }
</style>
