<script lang="ts">
  // "This month" on top of the Month page (R9 §9, decided 29 Nov): the Focus, one of your intentions
  // ("Be … so that …"), and the Targets, the month's milestones as real lines with a tick.
  // The method: the intention is the compass, the goals are landmarks, the tasks the steps.
  import { getMeta } from '../../../core/format';
  import type { PageContext } from '../../../core/modules';
  import { monthPlace } from '../../../core/places';
  import Icon from '../../../ui/Icon.svelte';
  import Popover from '../../../kit/Popover.svelte';
  import JournalRow from './JournalRow.svelte';
  import { monthTargets } from '../lists';
  import { writeDate } from '../../../core/dates';

  let { ctx, month }: { ctx: PageContext; month: string } = $props();
  const place = $derived(monthPlace(month));
  const doc = $derived(ctx.page(place));
  const focus = $derived(doc ? (getMeta(doc, 'focus') ?? '') : '');
  const targets = $derived(monthTargets(doc));
  const intentions = $derived(ctx.prefs.shared.intentions);

  let choosing = $state(false);
  let writing = $state<string | null>(null);
  let editing = $state<string | null>(null);
  function pickFocus(text: string) {
    choosing = false;
    if (text !== focus) void ctx.run('month.focus', { month, text });
  }
  function addTarget() {
    if (writing?.trim()) void ctx.run('month.target', { month, text: writing });
    writing = null;
  }
</script>

<div class="box">
  <div class="line">
    <span class="what">Focus</span>
    <span class="focus" class:empty={!focus}>{focus || 'None yet'}</span>
    <span class="anchor">
      <button class="key" onclick={() => (choosing = !choosing)}>{focus ? 'Change' : 'Pick one'}<Icon name="caret-down" size={12} weight="bold" /></button>
      {#if choosing}
        <Popover title="This month's focus" width={380} onclose={() => (choosing = false)}>
          {#each intentions as text (text)}
            <button class="option" class:current={text === focus} onclick={() => pickFocus(text)}>{text}</button>
          {:else}
            <p class="none">No intentions yet.</p>
          {/each}
          {#if focus}<button class="option quiet" onclick={() => pickFocus('')}>No focus</button>{/if}
        </Popover>
      {/if}
    </span>
  </div>
  <div class="targets">
    <span class="what">Targets</span>
    <div class="list" data-rows role="list">
      {#each targets as { entry } (entry.id)}
        <JournalRow {entry} date={place} {ctx} editing={editing === entry.id} onedit={(on) => (editing = on ? entry.id! : null)} />
      {/each}
      {#if writing !== null}
        <div class="write">
          <!-- svelte-ignore a11y_autofocus -->
          <input bind:value={writing} placeholder="a milestone for {writeDate(new Date(`${month}-01T12:00:00`), 'month')}…" autofocus
            onkeydown={(e) => { if (e.key === 'Enter') addTarget(); if (e.key === 'Escape') writing = null; }} />
          <button class="key main" onclick={addTarget}>Add</button>
        </div>
      {:else}
        <button class="key add" onclick={() => (writing = '')}><Icon name="plus" size={12} weight="bold" />Add a target</button>
      {/if}
    </div>
  </div>
</div>

<style>
  .box { flex: none; display: grid; gap: 4px; margin: -4px 0 10px; padding: 8px 10px 8px 0; border: 1px solid var(--line-default); border-radius: var(--radius-row); }
  .line, .targets { display: flex; align-items: flex-start; gap: 12px; }
  .line { align-items: center; min-height: 32px; }
  .what { width: 62px; flex: none; padding-top: 2px; text-align: right; font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .targets .what { padding-top: 12px; }
  .focus { flex: 1; min-width: 0; font: 400 19px/1.25 var(--font-hand); color: var(--ink-primary); }
  .focus.empty { font: 500 14px var(--font-text); color: var(--ink-placeholder); }
  .anchor { position: relative; flex: none; }
  .list { flex: 1; min-width: 0; display: grid; gap: 2px; }
  .key { display: inline-flex; align-items: center; gap: 4px; height: 32px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-secondary); }
  .key:hover, .key.main { border-color: var(--accent-sky); color: var(--accent-sky-deep); }
  .key.add { justify-self: start; margin: 4px 0 2px; border-style: dashed; border-color: var(--accent-sky); color: var(--accent-sky-deep); }
  .write { display: flex; gap: 8px; align-items: center; padding: 4px 0; }
  .write input { flex: 1; min-width: 0; height: 32px; padding: 0 8px; border: 1px solid var(--accent-sky); border-radius: var(--radius-chip); background: var(--bg-surface); color: var(--ink-primary); font: 500 15px var(--font-text); }
  .option { display: block; width: 100%; padding: 8px 10px; border: 0; border-radius: var(--radius-chip); background: none; cursor: pointer; text-align: left; font: 400 17px/1.25 var(--font-hand); color: var(--ink-primary); }
  .option:hover, .option.current { background: var(--accent-sky-soft); }
  .option.quiet { font: 600 13px var(--font-text); color: var(--ink-secondary); }
  .none { margin: 6px 4px; font: 500 13px var(--font-text); color: var(--ink-secondary); }
</style>
