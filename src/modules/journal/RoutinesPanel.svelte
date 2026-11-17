<script lang="ts">
  // Routines (Figma "Routines · Panel"): this week's count in big type, then
  // every routine with the last 14 days as diamonds (filled = done; today's
  // column is highlighted) and its rhythm on the right. "This week" is the last
  // 7 days (rolling), so nothing resets on Monday.
  import type { PageProps } from '../../core/modules';
  import { isOnTrack, parseRhythm } from '../../core/rules/routines';
  import { addDays, dateOf } from '../../core/rules/time';
  import EmptyCard from '../../journal/EmptyCard.svelte';
  import OpenLine from '../../journal/OpenLine.svelte';
  import PageHead from '../../journal/PageHead.svelte';
  import RhythmPicker from '../../journal/RhythmPicker.svelte';
  import Section from '../../journal/Section.svelte';
  import ScrollArea from '../../ui/ScrollArea.svelte';
  import { pausedRoutines, routines, tickedIn } from './lists';
  import RoutineRow from './RoutineRow.svelte';

  let { ctx }: PageProps = $props();

  $effect(() => {
    void ctx.ensurePage('routines');
    for (let back = 0; back < 14; back++) void ctx.ensureDay(addDays(ctx.today, -back));
  });

  const doc = $derived(ctx.page('routines'));
  const active = $derived(routines(doc).filter((r) => r.id));
  const paused = $derived(pausedRoutines(doc).filter((r) => r.id));
  const counted = $derived(active.filter((r) => parseRhythm(r.rhythm).kind !== 'whenever'));
  const onTrack = $derived(counted.filter((r) => isOnTrack(parseRhythm(r.rhythm), ctx.today, (d) => tickedIn(ctx.day(d), r.id!))).length);
  const letters = $derived(Array.from({ length: 14 }, (_, i) => 'SMTWTFS'[dateOf(addDays(ctx.today, i - 13)).getDay()]));

  let rhythm = $state('daily');
  let editing = $state<string | null>(null);
  let showPaused = $state(false);
</script>

<div class="page">
  <PageHead onfull={() => ctx.openFull('routines')} tag="Routines" title="Routines" meta="Small daily quests. Missing a day never resets anything." />

  <ScrollArea>
    {#if !active.length && !paused.length}
      <EmptyCard text="No routines yet. Name one below and pick how often: every day, a few times a week, set days, or whenever." />
    {:else}
      <div class="stat">
        <Section title="This week" />
        <p class="big">{onTrack} of {counted.length} on track</p>
      </div>
      <div class="list" data-rows role="list">
        <div class="head">
          <Section title="Every routine" />
          <span class="letters" aria-hidden="true">{#each letters as letter, i}<i class:today={i === 13}>{letter}</i>{/each}</span>
        </div>
        <span class="today-col" aria-hidden="true"></span>
        {#each active as routine (routine.id)}
          <RoutineRow {routine} {ctx} editing={editing === routine.id} onedit={(on) => (editing = on ? routine.id! : null)} />
        {/each}
        {#if paused.length}
          <Section title="Paused" note={`${paused.length}`}>
            <button class="toggle" onclick={() => (showPaused = !showPaused)}>{showPaused ? 'hide' : 'show'}</button>
          </Section>
          {#if showPaused}
            {#each paused as routine (routine.id)}
              <RoutineRow {routine} {ctx} paused editing={editing === routine.id} onedit={(on) => (editing = on ? routine.id! : null)} />
            {/each}
          {/if}
        {/if}
      </div>
    {/if}

    {#snippet footer()}
      <div class="picker"><RhythmPicker value={rhythm} onchange={(value) => (rhythm = value)} /></div>
      <OpenLine today={ctx.today} marks={['task']} noDates placeholder="name a routine…"
        onsave={(_, text) => ctx.run('routine.add', { text, rhythm })} />
      <p class="hint">Filled = done. Today is the highlighted column.</p>
    {/snippet}
  </ScrollArea>
</div>

<style>
  .page { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 14px; }
  .big { margin: 0; font: 400 30px/1.2 var(--font-title); }
  .list { position: relative; display: grid; gap: 4px; margin-top: 6px; }
  .head { display: flex; align-items: flex-end; justify-content: space-between; }
  /* Letters line up with the 14 strip cells: the strip ends 140 px from the right (status column + gap). */
  .letters { display: grid; grid-template-columns: repeat(14, 18px); margin-right: 160px; }
  .letters i { font: 500 12px/1 var(--font-text); font-style: normal; text-align: center; color: var(--ink-secondary); }
  .letters i.today { color: var(--accent-sky-deep); font-weight: 700; }
  .list { isolation: isolate; }
  .today-col { position: absolute; top: 4px; bottom: 0; right: 158px; width: 22px; border-radius: 8px; background: var(--accent-sky-soft); z-index: 0; pointer-events: none; }
  .list > :global(*:not(.today-col)) { position: relative; z-index: 1; }
  .picker { margin-bottom: 6px; }
  .toggle { padding: 0; border: none; background: none; color: var(--accent-sky-deep); cursor: pointer; font: 600 12px var(--font-text); }
  .hint { margin: 6px 0 0; font: 500 12px var(--font-text); color: var(--ink-secondary); }
</style>
