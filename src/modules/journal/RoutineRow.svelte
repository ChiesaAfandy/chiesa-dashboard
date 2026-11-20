<script lang="ts">
  // One routine: its name, rhythm, the last 14 days as diamonds (filled =
  // done, today's column highlighted) and whether this week is on track.
  // Hover: II pause · ✎ edit. Clicking today's diamond ticks it.
  import type { Entry } from '../../core/model';
  import type { PageContext } from '../../core/modules';
  import { isOnTrack, parseRhythm, rhythmLabel, strip, weekCount } from './rules/routines';
  import { shortDate } from '../../core/rules/time';
  import ActionDiamond from './parts/ActionDiamond.svelte';
  import RhythmPicker from './parts/RhythmPicker.svelte';
  import { tickedIn } from './lists';

  let { routine, ctx, paused = false, bare = false, editing, onedit }: {
    routine: Entry;
    ctx: PageContext;
    paused?: boolean;
    /** Full page: name and rhythm only (the days are on the right page). */
    bare?: boolean;
    editing: boolean;
    onedit: (on: boolean) => void;
  } = $props();

  const rhythm = $derived(parseRhythm(routine.rhythm));
  const ticked = (date: string) => tickedIn(ctx.day(date), routine.id!);
  const days = $derived(strip(rhythm, ctx.today, ticked));
  const onTrack = $derived(isOnTrack(rhythm, ctx.today, ticked));
  // The sky text on the right (Figma): "every day", "4× a week · 3 of 4", "once a week · done".
  const status = $derived.by(() => {
    if (paused) return 'paused';
    const label =
      rhythm.kind === 'daily' ? 'every day' : rhythm.kind === 'whenever' ? 'whenever' : rhythm.kind === 'perWeek' && rhythm.times === 1 ? 'once a week' : rhythmLabel(rhythm);
    const count = weekCount(rhythm, ctx.today, ticked);
    if (rhythm.kind === 'perWeek' && count) return `${label} · ${count.done >= count.target ? 'done' : `${count.done} of ${count.target}`}`;
    return label;
  });

  let name = $state('');
  $effect(() => {
    if (editing) name = [routine.text, routine.tag ? `#${routine.tag}` : ''].filter(Boolean).join(' ');
  });

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      onedit(false);
      void ctx.run('entry.edit', { date: 'routines', id: routine.id, text: name });
    } else if (event.key === 'Escape') {
      event.stopPropagation();
      onedit(false);
    }
  }
  const focus = (node: HTMLInputElement) => node.focus();
</script>

{#if editing}
  <div class="edit">
    <input class="body-m" bind:value={name} {onkeydown} use:focus aria-label="Routine name" />
    <RhythmPicker value={routine.rhythm ?? 'daily'} onchange={(value) => ctx.run('routine.setRhythm', { id: routine.id, rhythm: value })} />
    <div class="buttons">
      <button class="label-s" onclick={() => { onedit(false); void ctx.run('routine.pause', { id: routine.id }); }}>{paused ? 'Resume' : 'Pause'}</button>
      <button class="label-s" onclick={() => { onedit(false); void ctx.run('entry.archive', { date: 'routines', id: routine.id }); }}>Archive</button>
      <span class="label-s hint">Enter saves the name · Esc closes · history is kept by its id</span>
    </div>
  </div>
{:else}
  <div class="row" class:paused data-row tabindex="-1" role="listitem" ondblclick={() => onedit(true)}>
    <span class="ring" aria-hidden="true"></span>
    <span class="text">{routine.text}</span>
    <span class="actions">
      <ActionDiamond icon={paused ? 'play' : 'pause'} title={paused ? 'Resume' : 'Pause'} onclick={() => ctx.run('routine.pause', { id: routine.id })} />
      <ActionDiamond icon="pencil-simple" title="Edit" onclick={() => onedit(true)} />
    </span>
    {#if !bare}<div class="strip" aria-label="Last 14 days">
      {#each days as day (day.date)}
        {#if day.date === ctx.today && !paused}
          <button class="cell" class:done={day.done} title="Today · {day.done ? 'done, click to take back' : 'click when done'}"
            aria-pressed={day.done} onclick={() => ctx.run('routine.tick', { date: ctx.today, id: routine.id, text: routine.text })}><span></span></button>
        {:else}
          <span class="cell" class:done={day.done} class:off={!day.due} title="{shortDate(day.date)} · {day.done ? 'done' : day.due ? 'not done' : 'not asked'}"><span></span></span>
        {/if}
      {/each}
    </div>{/if}
    <span class="status" class:behind={!paused && !onTrack}>{status}{!paused && !onTrack ? ' · behind' : ''}</span>
  </div>
{/if}

<style>
  .row { position: relative; display: flex; align-items: center; gap: 10px; min-height: 40px; padding: 0 0 0 4px; border-radius: var(--radius-row); outline: none; }
  .row:hover { background: color-mix(in srgb, var(--accent-sky-soft) 60%, transparent); }
  .row.paused { opacity: 0.7; }
  .ring { flex: none; width: 36px; height: 11px; background: radial-gradient(circle, transparent 3.2px, var(--ink-primary) 3.5px, var(--ink-primary) 5px, transparent 5.3px); }
  .text { flex: 1; min-width: 0; font: 500 19px/1.3 var(--font-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .actions { display: none; }
  .row:hover .actions { display: flex; }
  /* 14 days, 18 px apart (Figma); today is the last column. */
  .strip { display: grid; grid-template-columns: repeat(14, 18px); flex: none; }
  .cell { width: 18px; height: 22px; display: grid; place-items: center; padding: 0; border: none; background: none; }
  .cell span { width: 7px; height: 7px; transform: rotate(45deg); border: 1.2px solid var(--line-strong); border-radius: 1.5px; background: var(--bg-surface); }
  .cell.off span { border-color: var(--line-soft); }
  .cell.done span { background: var(--accent-sky); border-color: var(--accent-sky); }
  button.cell { cursor: pointer; }
  button.cell:hover span { border-color: var(--accent-sky); box-shadow: var(--shadow-glow); }
  .status { width: 150px; flex: none; text-align: right; font: 600 12px var(--font-text); color: var(--accent-sky-deep); }
  .status.behind { color: var(--ritual-deep); }
  .edit { display: grid; gap: 8px; padding: 10px 12px; background: var(--bg-surface); border: 2px solid var(--accent-sky); border-radius: var(--radius-row); }
  input { height: 32px; border: none; outline: none; background: none; user-select: text; }
  input:focus-visible { box-shadow: none; }
  .buttons { display: flex; align-items: center; gap: 6px; }
  .buttons button { padding: 3px 10px; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: var(--bg-surface); cursor: pointer; font-weight: 700; color: var(--ink-secondary); }
  .buttons button:hover { background: var(--accent-sky-soft); border-color: var(--accent-sky); }
  .hint { color: var(--ink-secondary); }
</style>
