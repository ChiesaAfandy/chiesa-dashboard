<script lang="ts">
  // One routine: its name, rhythm, the last 14 days as diamonds (filled =
  // done, today's column highlighted) and whether this week is on track.
  // Hover: II pause · ✎ edit. Clicking today's diamond ticks it.
  import type { Entry } from '../../core/model';
  import type { PageContext } from '../../core/modules';
  import { isOnTrack, parseRhythm, rhythmLabel, strip } from '../../core/rules/routines';
  import { shortDate } from '../../core/rules/time';
  import ActionDiamond from '../../journal/ActionDiamond.svelte';
  import RhythmPicker from '../../journal/RhythmPicker.svelte';
  import Tag from '../../ui/Tag.svelte';
  import { tickedIn } from './lists';

  let { routine, ctx, paused = false, editing, onedit }: {
    routine: Entry;
    ctx: PageContext;
    paused?: boolean;
    editing: boolean;
    onedit: (on: boolean) => void;
  } = $props();

  const rhythm = $derived(parseRhythm(routine.rhythm));
  const ticked = (date: string) => tickedIn(ctx.day(date), routine.id!);
  const days = $derived(strip(rhythm, ctx.today, ticked));
  const onTrack = $derived(isOnTrack(rhythm, ctx.today, ticked));
  const status = $derived(paused ? 'paused' : rhythm.kind === 'whenever' ? '' : onTrack ? 'on track' : 'behind');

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
    <div class="name">
      <span class="text">{routine.text}</span>
      <span class="rhythm label-s">{rhythmLabel(rhythm)}</span>
    </div>
    <span class="actions">
      <ActionDiamond label="II" title={paused ? 'Resume' : 'Pause'} onclick={() => ctx.run('routine.pause', { id: routine.id })} />
      <ActionDiamond label="✎" title="Edit" onclick={() => onedit(true)} />
    </span>
    {#if routine.tag}<Tag tag={routine.tag} />{/if}
    <div class="strip" aria-label="Last 14 days">
      {#each days as day (day.date)}
        {#if day.date === ctx.today && !paused}
          <button class="cell today" class:done={day.done} class:due={day.due} title="Today · {day.done ? 'done' : 'not yet'}"
            aria-pressed={day.done} onclick={() => ctx.run('routine.tick', { date: ctx.today, id: routine.id, text: routine.text })}><span></span></button>
        {:else}
          <span class="cell" class:done={day.done} class:due={day.due} title="{shortDate(day.date)} · {day.done ? 'done' : day.due ? 'not done' : 'not asked'}"><span></span></span>
        {/if}
      {/each}
    </div>
    <span class="status label-s" class:behind={status === 'behind'}>{status}</span>
  </div>
{/if}

<style>
  .row { display: flex; align-items: center; gap: 10px; min-height: 44px; padding: 0 8px; border-radius: var(--radius-row); outline: none; }
  .row:hover { background: var(--accent-sky-soft); }
  .row.paused { opacity: 0.7; }
  .name { flex: 1; min-width: 0; display: grid; }
  .text { font: 500 16px/1.25 var(--font-text); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .rhythm { color: var(--ink-secondary); }
  .actions { display: none; }
  .row:hover .actions { display: flex; }
  .strip { display: grid; grid-template-columns: repeat(14, 12px); gap: 2px; flex: none; }
  .cell { width: 12px; height: 18px; display: grid; place-items: center; padding: 0; border: none; background: none; }
  .cell span { width: 7px; height: 7px; transform: rotate(45deg); border-radius: 1.5px; background: var(--journal-divider); }
  .cell.due span { background: none; border: 1.5px solid var(--line-default); }
  .cell.done span { background: var(--accent-sky); border: none; }
  .cell.today { cursor: pointer; border-radius: 4px; background: var(--accent-sky-soft); }
  .cell.today span { width: 8px; height: 8px; border: 1.5px solid var(--accent-sky-deep); }
  .cell.today.done span { background: var(--accent-sky); }
  .status { width: 56px; flex: none; text-align: right; color: var(--ink-secondary); }
  .status.behind { color: var(--ritual-deep); font-weight: 700; }
  .edit { display: grid; gap: 8px; padding: 10px 12px; background: var(--bg-surface); border: 2px solid var(--accent-sky); border-radius: var(--radius-row); }
  input { height: 32px; border: none; outline: none; background: none; user-select: text; }
  input:focus-visible { box-shadow: none; }
  .buttons { display: flex; align-items: center; gap: 6px; }
  .buttons button { padding: 3px 10px; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: var(--bg-surface); cursor: pointer; font-weight: 700; color: var(--ink-secondary); }
  .buttons button:hover { background: var(--accent-sky-soft); border-color: var(--accent-sky); }
  .hint { color: var(--ink-secondary); }
</style>
