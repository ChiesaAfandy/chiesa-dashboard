<script lang="ts">
  // Routines: every routine with its rhythm and the last 14 days.
  // "This week" counts the last 7 days (rolling), so nothing resets on Monday.
  import type { PageProps } from '../../core/modules';
  import { isOnTrack, parseRhythm } from '../../core/rules/routines';
  import { addDays } from '../../core/rules/time';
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

  let rhythm = $state('daily');
  let editing = $state<string | null>(null);
  let showPaused = $state(false);
</script>

<div class="page">
  <PageHead tag="Routines" tone="later" title="Routines"
    meta={counted.length ? `This week · ${onTrack} of ${counted.length} on track · missing a day resets nothing` : 'Things you do again and again'} />

  <ScrollArea>
    {#if !active.length && !paused.length}
      <EmptyCard text="No routines yet. Write one below and pick how often: every day, a few times a week, set days, or whenever." />
    {:else}
      <div data-rows role="list">
        <Section title="Every routine" note="last 14 days →" />
        {#each active as routine (routine.id)}
          <RoutineRow {routine} {ctx} editing={editing === routine.id} onedit={(on) => (editing = on ? routine.id! : null)} />
        {/each}
        {#if paused.length}
          <Section title="Paused" note={`${paused.length}`}>
            <button class="toggle label-s" onclick={() => (showPaused = !showPaused)}>{showPaused ? 'hide' : 'show'}</button>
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
      <OpenLine today={ctx.today} marks={['note']} noDates placeholder="a new routine… (#tag works)"
        onsave={(_, text) => ctx.run('routine.add', { text, rhythm })} />
    {/snippet}
  </ScrollArea>
</div>

<style>
  .page { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: var(--space-3); }
  [data-rows] { display: grid; gap: 2px; padding: 2px 3px 4px; }
  .picker { margin-bottom: 6px; }
  .toggle { padding: 0; border: none; background: none; color: var(--accent-sky-deep); cursor: pointer; }
</style>
