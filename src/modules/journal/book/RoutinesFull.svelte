<script lang="ts">
  // Routines · Full page (Figma "Routines · Full page"). Left: every routine
  // with its rhythm, and the line to add one. Right: this week's count and
  // the last 14 days as a grid, one row per routine, today's column highlighted.
  import type { PageProps } from '../../../core/modules';
  import { isOnTrack, parseRhythm, strip } from '../../../core/rules/routines';
  import { addDays, dateOf, shortDate } from '../../../core/rules/time';
  import BookHead from '../../../journal/BookHead.svelte';
  import EmptyCard from '../../../journal/EmptyCard.svelte';
  import OpenLine from '../../../journal/OpenLine.svelte';
  import RhythmPicker from '../../../journal/RhythmPicker.svelte';
  import Section from '../../../journal/Section.svelte';
  import RoutineRow from '../RoutineRow.svelte';
  import { routines, tickedIn } from '../lists';

  let { ctx }: PageProps = $props();
  $effect(() => {
    void ctx.ensurePage('routines');
    for (let back = 0; back < 14; back++) void ctx.ensureDay(addDays(ctx.today, -back));
  });

  const active = $derived(routines(ctx.page('routines')).filter((r) => r.id));
  const ticked = (id: string) => (d: string) => tickedIn(ctx.day(d), id);
  const counted = $derived(active.filter((r) => parseRhythm(r.rhythm).kind !== 'whenever'));
  const onTrack = $derived(counted.filter((r) => isOnTrack(parseRhythm(r.rhythm), ctx.today, ticked(r.id!))).length);
  const days = $derived(Array.from({ length: 14 }, (_, i) => addDays(ctx.today, i - 13)));

  let rhythm = $state('daily');
  let editing = $state<string | null>(null);
</script>

<div class="book-page">
  <div class="left">
    <BookHead tag="Routines" title="Routines" meta="Small daily quests. Missing a day never resets anything." />
    <Section title="Every routine" />
    {#if active.length}
      <div class="list" data-rows role="list">
        {#each active as routine (routine.id)}
          <div class="lrow"><RoutineRow {routine} {ctx} bare editing={editing === routine.id} onedit={(on) => (editing = on ? routine.id! : null)} /></div>
        {/each}
      </div>
    {:else}
      <EmptyCard text="No routines yet. Name one below and pick how often." />
    {/if}
    <div class="add">
      <RhythmPicker value={rhythm} onchange={(v) => (rhythm = v)} />
      <OpenLine today={ctx.today} marks={['task']} noDates placeholder="name a routine…" onsave={(_, text) => ctx.run('routine.add', { text, rhythm })} />
    </div>
  </div>

  <div class="right">
    <Section title="This week" />
    <p class="big">{onTrack} of {counted.length} on track</p>
    <Section title="Last 14 days" />
    <div class="grid" style:--rows={active.length}>
      <span class="today-col" aria-hidden="true"></span>
      {#each days as d (d)}<span class="letter" class:today={d === ctx.today}>{'SMTWTFS'[dateOf(d).getDay()]}</span>{/each}
      {#each active as routine (routine.id)}
        {#each strip(parseRhythm(routine.rhythm), ctx.today, ticked(routine.id!)) as cell (cell.date)}
          {#if cell.date === ctx.today}
            <button class="cell" class:done={cell.done} title="{routine.text} · today" onclick={() => ctx.run('routine.tick', { date: ctx.today, id: routine.id, text: routine.text })}><i></i></button>
          {:else}
            <span class="cell" class:done={cell.done} class:off={!cell.due} title="{routine.text} · {shortDate(cell.date)}"><i></i></span>
          {/if}
        {/each}
      {/each}
    </div>
    <p class="note">Filled = done. Today is the highlighted column; click it to tick.</p>
  </div>
</div>

<style>
  .book-page { display: contents; }
  .list { display: grid; gap: 0; }
  /* The left list shows names and rhythms only; the grid on the right holds the days. */
  .lrow { min-height: 44px; }
  .add { margin-top: auto; display: grid; gap: 6px; }
  .big { margin: 0 0 22px; font: 400 30px/1.2 var(--font-title); }
  .grid { position: relative; width: max-content; display: grid; grid-template-columns: repeat(14, 30px); grid-auto-rows: 44px; grid-template-rows: 22px; align-items: center; justify-items: center; isolation: isolate; }
  .today-col { position: absolute; right: 2px; top: 0; bottom: 0; width: 26px; border-radius: 8px; background: var(--accent-sky-soft); z-index: -1; }
  .letter { font: 500 12px var(--font-text); color: var(--ink-secondary); }
  .letter.today { color: var(--accent-sky-deep); font-weight: 700; }
  .cell { width: 26px; height: 26px; display: grid; place-items: center; padding: 0; border: none; background: none; }
  .cell i { width: 9px; height: 9px; transform: rotate(45deg); border: 1.3px solid var(--line-strong); border-radius: 2px; background: var(--bg-surface); }
  .cell.off i { border-color: var(--line-soft); }
  .cell.done i { background: var(--accent-sky); border-color: var(--accent-sky); }
  button.cell { cursor: pointer; }
  .note { margin: 14px 0 0; font: 500 12px var(--font-text); color: var(--ink-secondary); }
</style>
