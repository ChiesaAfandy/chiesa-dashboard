<script lang="ts">
  import { showTime } from '../../../core/rules/showtime.svelte';
  import Mark from '../../../ui/Mark.svelte';
  // One journal line: mark, time, text, where it went, tag. Used everywhere a
  // line is shown (Today card, Quick view, Day page). Clicking a task's mark
  // ticks it; clicking the text calls `onopen` when given.
  import type { Snippet } from 'svelte';
  import type { Entry } from '../../../core/model';
  import { monthName, shortDate } from '../../../core/rules/time';
  import Tag from '../../../ui/Tag.svelte';

  let {
    entry,
    rank,
    highlight = false,
    today = '',
    ontoggle,
    onopen,
    wentLabel,
    actions,
    focused = '',
  }: {
    entry: Entry;
    /** Opened from Search: the line is marked for a moment. */
    highlight?: boolean;
    /** 1, 2 or 3 for a Top 3 row: the numbered diamond and the highlight. */
    rank?: number;
    /** Needed to name months ("December") in "→ moved to" labels. */
    today?: string;
    ontoggle?: () => void;
    onopen?: () => void;
    /** Replaces the "→ Fri 21" label (Someday: "now in November"). */
    wentLabel?: string;
    /** Shown on the right, before the tag (the hover diamonds). */
    actions?: Snippet;
    /** Focus time under the task: "◷ 1 h 15 so far". */
    focused?: string;
  } = $props();

  const isTask = $derived(entry.mark === 'task');
  const canToggle = $derived(isTask && (entry.state === 'open' || entry.state === 'done'));
  const muted = $derived(entry.state === 'done' || entry.state === 'moved' || entry.state === 'scheduled');
  const wentTo = $derived.by(() => {
    if (wentLabel) return wentLabel;
    const link = entry.link;
    if (!link || (entry.state !== 'moved' && entry.state !== 'scheduled')) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(link)) return `→ ${shortDate(link)}`;
    if (/^\d{4}-\d{2}$/.test(link)) return `→ ${monthName(link, today || link)}`;
    return `→ ${link}`;
  });
</script>

<div
  class="row"
  class:top={rank}
  class:found={highlight}
  class:muted
  class:cancelled={entry.state === 'cancelled'}
  class:mood={entry.mark === 'mood'}
  class:focusline={entry.mark === 'focus'}
>
  {#if canToggle}
    <button class="mark" class:done={entry.state === 'done'} class:ranked={rank} onclick={ontoggle}
      aria-label="{entry.state === 'done' ? 'Mark not done' : 'Mark done'}: {entry.text}" tabindex={rank ? 0 : -1}>
      <span class="shape"></span>
      {#if rank}<span class="number">{rank}</span>{/if}
    </button>
  {:else}
    <span class="mark glyph" aria-hidden="true">
      <Mark mark={isTask && entry.state === 'cancelled' ? 'cancelled' : isTask ? 'moved' : entry.mark} />
    </span>
  {/if}

  {#if entry.time}<span class="time label-s">{entry.endTime ? `${showTime(entry.time)}–${showTime(entry.endTime)}` : showTime(entry.time)}</span>{/if}
  {#if onopen}
    <button class="text open" onclick={onopen} tabindex="-1">{entry.text}</button>
  {:else}
    <span class="text">{entry.text}</span>
  {/if}

  {#if actions}<span class="actions">{@render actions()}</span>{/if}
  {#if focused}<span class="focused label-s">{focused}</span>{/if}
  {#if wentTo}<span class="went label-s">{wentTo}</span>{/if}
  {#if entry.moved}
    <span class="moved label-s" class:often={entry.moved >= 3}>moved {entry.moved}×</span>
  {/if}
  {#if entry.tag}<Tag tag={entry.tag} />{/if}
</div>

<style>
  /* Opened from Search: marked, then it fades to normal (flow review S2). */
  .found { animation: found 2.4s ease-out; }
  @keyframes found { 0%, 40% { background: var(--accent-sky-soft); box-shadow: inset 3px 0 0 var(--accent-sky); } }
  .row {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    min-height: 40px;
    padding: 0 var(--space-2) 0 var(--space-1);
    border-radius: var(--radius-row);
    font: 500 19px/1.3 var(--font-text);
  }
  .row.top { background: var(--accent-sky-soft); border-radius: 10px; }
  .text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: left; }
  button.text { padding: 0; border: none; background: none; font: inherit; cursor: pointer; }
  .muted .text { color: var(--ink-placeholder); }
  .cancelled .text { color: var(--ink-placeholder); text-decoration: line-through; }
  .mood .text, .mood .glyph { color: var(--journal-mood); }
  .focused { flex: none; color: var(--accent-sky-deep); white-space: nowrap; }
  .focusline { min-height: 28px; padding-left: 36px; font-size: 15px; }
  .focusline .text, .focusline .glyph { color: var(--accent-sky-deep); }
  .focusline .mark { width: 20px; height: 20px; }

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
  .glyph { color: var(--ink-secondary); font: 500 21px/1 var(--font-title); }

  /* The task diamond: outline = open, filled = done. */
  .shape {
    width: 9px;
    height: 9px;
    transform: rotate(45deg);
    border: 1.5px solid var(--ink-primary);
    border-radius: 2px;
    transition: background var(--motion-fast), border-color var(--motion-fast);
  }
  button.mark:hover .shape { border-color: var(--accent-sky); background: var(--accent-sky-soft); }
  .done .shape { background: var(--line-strong); border-color: var(--line-strong); }

  /* Top 3: a bigger sky diamond with the number inside. */
  .ranked .shape { width: 15px; height: 15px; border-color: var(--accent-sky); background: var(--accent-sky); border-radius: 3px; }
  .ranked.done .shape { background: var(--line-strong); border-color: var(--line-strong); }
  .number { position: absolute; color: var(--ink-on-fill); font: 500 12px/1 var(--font-text); }

  .time { flex: none; min-width: 44px; white-space: nowrap; text-align: center; padding: 2px 6px; font-size: 12px; color: var(--accent-sky-deep); background: var(--accent-sky-soft); border-radius: var(--radius-chip); font-weight: 700; }
  .went, .moved { flex: none; color: var(--ink-secondary); font-size: 12px; }
  .went { color: var(--accent-sky-deep); font-weight: 600; }
  .moved.often { color: var(--signal-red); }
  .actions { flex: none; display: flex; gap: 2px; }
</style>
