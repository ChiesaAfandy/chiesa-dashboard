<script lang="ts">
  // The Routines widget (Book, Day page): Daily · Weekly · Habits, each row
  // with this week's progress and today's tick.
  import type { PageProps } from '../../../core/modules';
  import { parseRhythm, weekCount } from '../../../core/rules/routines';
  import { addDays } from '../../../core/rules/time';
  import WidgetCard from '../../../journal/WidgetCard.svelte';
  import { routines, tickedIn } from '../lists';

  let { ctx }: PageProps = $props();
  $effect(() => {
    void ctx.ensurePage('routines');
    for (let back = 0; back < 7; back++) void ctx.ensureDay(addDays(ctx.today, -back));
  });

  let tab = $state<'daily' | 'weekly' | 'habits'>('daily');
  const all = $derived(routines(ctx.page('routines')).filter((r) => r.id));
  const shown = $derived(
    all.filter((r) => {
      const kind = parseRhythm(r.rhythm).kind;
      return tab === 'daily' ? kind === 'daily' : tab === 'weekly' ? kind === 'perWeek' || kind === 'days' : kind === 'whenever';
    }),
  );
  const ticked = (id: string) => (d: string) => tickedIn(ctx.day(d), id);
</script>

<WidgetCard icon="repeat" title="Routines">
  {#snippet aside()}
    <span class="tabs">
      {#each [['daily', 'Daily'], ['weekly', 'Weekly'], ['habits', 'Habits']] as [key, name]}
        <button class:on={tab === key} onclick={() => (tab = key as typeof tab)}>{name}</button>
      {/each}
    </span>
  {/snippet}
  {#each shown.slice(0, 4) as routine (routine.id)}
    {@const count = weekCount(parseRhythm(routine.rhythm), ctx.today, ticked(routine.id!))}
    {@const done = ticked(routine.id!)(ctx.today)}
    <div class="row">
      <span class="name">{routine.text}</span>
      <span class="bar"><i style:width="{count ? Math.min(100, (count.done / count.target) * 100) : 0}%"></i></span>
      <span class="count">{count ? `${count.done}/${count.target}` : ''}</span>
      <button class="tick" class:done onclick={() => ctx.run('routine.tick', { date: ctx.today, id: routine.id, text: routine.text })} aria-pressed={done} aria-label="Done today"></button>
    </div>
  {:else}
    <p class="none">No {tab} routines.</p>
  {/each}
</WidgetCard>

<style>
  .tabs { display: flex; gap: 2px; }
  .tabs button { height: 26px; padding: 0 14px; border: none; border-radius: 13px; background: none; cursor: pointer; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .tabs button.on { color: var(--ink-on-fill); background: var(--accent-sky); }
  .row { display: grid; grid-template-columns: 1fr 40px 30px; grid-template-rows: auto 6px; column-gap: 12px; align-items: center; min-height: 44px; }
  .name { grid-column: 1; font: 500 14px var(--font-text); }
  .bar { grid-column: 1; grid-row: 2; height: 4px; border-radius: 2px; background: var(--line-soft); overflow: hidden; }
  .bar i { display: block; height: 100%; background: var(--ink-primary); border-radius: 2px; }
  .count { grid-column: 2; grid-row: 1 / 3; font: 500 12px var(--font-text); color: var(--ink-secondary); text-align: right; }
  .tick { grid-column: 3; grid-row: 1 / 3; position: relative; width: 26px; height: 26px; padding: 0; border: none; background: none; cursor: pointer; }
  .tick::before { content: ''; position: absolute; inset: 5px; transform: rotate(45deg); border: 1.3px solid var(--line-default); border-radius: 3px; background: var(--bg-surface); }
  .tick.done::before { background: var(--accent-sky); border-color: var(--accent-sky); }
  .none { margin: 6px 0; font: 500 13px var(--font-text); color: var(--ink-secondary); }
</style>
