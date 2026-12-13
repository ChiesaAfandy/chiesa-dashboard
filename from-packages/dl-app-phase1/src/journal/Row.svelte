<script lang="ts">
  // One journal line: mark, text, tag. Used by the Today card, the Quick view,
  // and later every journal page. Clicking a task's mark ticks it.
  import type { Entry } from '../core/model';
  import Tag from '../ui/Tag.svelte';

  let {
    entry,
    rank,
    ontoggle,
  }: {
    entry: Entry;
    /** 1, 2 or 3 for a Top 3 row: shows the numbered diamond and the highlight. */
    rank?: number;
    ontoggle?: () => void;
  } = $props();

  const isTask = $derived(entry.mark === 'task');
  const canToggle = $derived(isTask && (entry.state === 'open' || entry.state === 'done'));
  const muted = $derived(entry.state === 'done' || entry.state === 'moved' || entry.state === 'scheduled');
</script>

<div class="row" class:top={rank} class:muted class:cancelled={entry.state === 'cancelled'} class:mood={entry.mark === 'mood'}>
  {#if isTask && canToggle}
    <button class="mark" class:done={entry.state === 'done'} class:ranked={rank} onclick={ontoggle}
      aria-label={entry.state === 'done' ? 'Mark not done' : 'Mark done'}>
      <span class="shape"></span>
      {#if rank}<span class="number">{rank}</span>{/if}
    </button>
  {:else}
    <span class="mark glyph">
      {#if isTask && entry.state === 'cancelled'}✕{:else if isTask}›{:else if entry.mark === 'event'}<span class="ring"></span>{:else if entry.mark === 'mood'}={:else}–{/if}
    </span>
  {/if}

  {#if entry.time}<span class="time label-s">{entry.time}</span>{/if}
  <span class="text">{entry.text}</span>

  {#if entry.moved}
    <span class="moved label-s" class:often={entry.moved >= 3}>moved {entry.moved}×</span>
  {/if}
  {#if entry.tag}<Tag tag={entry.tag} />{/if}
</div>

<style>
  .row {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    min-height: 40px;
    padding: 0 var(--space-2) 0 var(--space-1);
    border-radius: var(--radius-row);
    font: 500 17px/1.3 var(--font-text);
  }
  .row.top { background: var(--accent-sky-soft); }
  .text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .muted .text { color: var(--ink-placeholder); }
  .cancelled .text { color: var(--ink-placeholder); text-decoration: line-through; }
  .mood .text, .mood .glyph { color: var(--journal-mood); }

  .mark {
    position: relative;
    flex: none;
    width: 36px;
    height: 36px;
    display: grid;
    place-items: center;
    padding: 0;
    border: none;
    background: none;
    border-radius: var(--radius-row);
  }
  button.mark { cursor: pointer; }
  .glyph { color: var(--ink-secondary); font-size: 18px; }

  /* The task diamond: outline = open, filled = done. */
  .shape {
    width: 11px;
    height: 11px;
    transform: rotate(45deg);
    border: 1.5px solid var(--ink-primary);
    border-radius: 2px;
    transition: background var(--motion-fast), border-color var(--motion-fast);
  }
  button.mark:hover .shape { border-color: var(--accent-sky); background: var(--accent-sky-soft); }
  .done .shape { background: var(--line-strong); border-color: var(--line-strong); }

  /* Top 3: a bigger sky diamond with the number inside. */
  .ranked .shape { width: 17px; height: 17px; border-color: var(--accent-sky); background: var(--accent-sky); border-radius: 3px; }
  .ranked.done .shape { background: var(--line-strong); border-color: var(--line-strong); }
  .number { position: absolute; color: var(--ink-on-fill); font: 700 11px/1 var(--font-text); }

  .ring { display: block; width: 10px; height: 10px; border: 1.5px solid var(--ink-primary); border-radius: 50%; }
  .time { flex: none; padding: 1px 7px; color: var(--accent-sky-deep); background: var(--accent-sky-soft); border-radius: var(--radius-chip); font-weight: 700; }
  .moved { flex: none; color: var(--ink-secondary); }
  .moved.often { color: var(--signal-red); }
</style>
