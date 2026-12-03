<script lang="ts">
  import { showTime } from '../../../core/rules/showtime.svelte';
  import Mark from '../../../ui/Mark.svelte';
  // One journal line: mark, time, text, where it went, tag. Used everywhere a
  // line is shown (Today card, Quick view, Day page). Clicking a task's mark
  // ticks it; clicking the text calls `onopen` when given.
  import { untrack, type Snippet } from 'svelte';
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
    ontag,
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
    /** A click on the tag: change it (report 26 Nov). */
    ontag?: () => void;
  } = $props();

  const isTask = $derived(entry.mark === 'task');
  const isEvent = $derived(entry.mark === 'event');
  // Events can be ticked too (report 27 Nov): it happened. Their mark stays a circle.
  const canToggle = $derived((isTask || isEvent) && (entry.state === 'open' || entry.state === 'done'));
  const muted = $derived(entry.state === 'done' || entry.state === 'moved' || entry.state === 'scheduled');
  // Ticked just now (not on opening a page full of done lines): the mark pops once (3 Dec).
  let was = untrack(() => entry.state);
  let pop = $state(false);
  let popTimer: ReturnType<typeof setTimeout> | undefined;
  $effect(() => {
    const now = entry.state;
    if (now === 'done' && was === 'open') {
      pop = true;
      clearTimeout(popTimer);
      popTimer = setTimeout(() => (pop = false), 520);
    } else if (now !== 'done') pop = false;
    was = now;
    return () => clearTimeout(popTimer);
  });
  const wentTo = $derived.by(() => {
    if (wentLabel) return wentLabel;
    const link = entry.link;
    if (!link || (entry.state !== 'moved' && entry.state !== 'scheduled')) return '';
    if (/^\d{4}-\d{2}-\d{2}$/.test(link)) return `→ ${shortDate(link, today)}`;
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
    <button class="mark" class:done={entry.state === 'done'} class:pop class:ranked={rank} class:event={isEvent} onclick={ontoggle}
      aria-label="{entry.state === 'done' ? 'Mark not done' : 'Mark done'}: {entry.text}" tabindex={rank ? 0 : -1}>
      <span class="shape" class:circle={isEvent}></span>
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
    <span class="moved label-s" class:often={entry.moved >= 3 && entry.state === 'open'}>moved {entry.moved}×</span>
  {/if}
  <!-- The usual tag (Me) isn't shown; only the others are (R6 finding 4: "Me" on every line was noise). -->
  {#if entry.tag && entry.tag !== 'me'}
    {#if ontag}<button class="tagbtn" title="Change the tag (#)" aria-label="Change the tag" tabindex="-1" onclick={(e) => { e.stopPropagation(); ontag(); }}><Tag tag={entry.tag} /></button>
    {:else}<Tag tag={entry.tag} />{/if}
  {/if}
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
  /* Long lines wrap so they can be read (report 26 Nov); Home's card limits them with --row-lines. */
  .text {
    flex: 1; min-width: 0; padding-block: 6px; text-align: left; overflow-wrap: anywhere;
    display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: var(--row-lines, none); line-clamp: var(--row-lines, none); overflow: hidden;
  }
  .tagbtn { position: relative; flex: none; display: grid; place-items: center; padding: 0; border: 0; background: none; border-radius: var(--radius-chip); cursor: pointer; }
  /* A 32 px area around the small tag (30 Nov). */
  .tagbtn::after { content: ''; position: absolute; inset: -6px -4px; }
  .tagbtn { transition: transform var(--press-out) var(--ease-press); }
  .tagbtn:hover { box-shadow: 0 0 0 2px var(--accent-sky); }
  .tagbtn:active { transform: scale(0.94); transition-duration: var(--press-in); }
  button.text { padding: 0; border: none; background: none; font: inherit; cursor: pointer; }
  .text { transition: color var(--motion-base) ease; }
  .muted .text { color: var(--ink-placeholder); }
  /* Done reads at a glance (report 26 Nov): struck through, and a tick in a filled diamond. */
  /* As in the Bullet Journal (report 27 Nov): done changes only the mark, the words stay readable;
     only a line that no longer matters (cancelled) is struck through. */
  .row:has(.mark.done) .text { color: var(--ink-secondary); }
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
    position: relative;
    width: 9px;
    height: 9px;
    transform: rotate(45deg);
    border: 1.5px solid var(--ink-primary);
    border-radius: 2px;
    transition: background var(--motion-fast), border-color var(--motion-fast), transform var(--press-out) var(--ease-press);
  }
  /* Press: the mark sinks a little. Ticked: it pops (a small overshoot), the tick draws in and a
     faint outline of the shape spreads out and fades, once (3 Dec: "felt a bit meh"). */
  button.mark:active .shape { transform: rotate(45deg) scale(0.78); transition-duration: var(--press-in); }
  button.mark.event:active .shape { transform: scale(0.78); }
  .pop .shape { animation: pop 340ms var(--ease-press); }
  .pop.event .shape { animation-name: pop-round; }
  .pop .shape::after { animation: tick 260ms var(--ease-press) 90ms backwards; }
  .pop::before {
    content: ''; position: absolute; left: 50%; top: 50%; width: 14px; height: 14px; margin: -7px 0 0 -7px;
    border: 1.5px solid var(--accent-sky); border-radius: 3px; transform: rotate(45deg); opacity: 0; pointer-events: none;
    animation: spread 460ms var(--ease-press);
  }
  .pop.event::before { border-radius: 50%; animation-name: spread-round; }
  @keyframes pop { 0% { transform: rotate(45deg) scale(0.6); } 55% { transform: rotate(45deg) scale(1.18); } 100% { transform: rotate(45deg) scale(1); } }
  @keyframes pop-round { 0% { transform: scale(0.6); } 55% { transform: scale(1.18); } 100% { transform: scale(1); } }
  @keyframes tick { from { opacity: 0; transform: scale(0.3); } }
  @keyframes spread { 0% { opacity: 0.7; transform: rotate(45deg) scale(0.8); } 100% { opacity: 0; transform: rotate(45deg) scale(2.3); } }
  @keyframes spread-round { 0% { opacity: 0.7; transform: scale(0.8); } 100% { opacity: 0; transform: scale(2.3); } }
  .shape.circle { width: 11px; height: 11px; transform: none; border-radius: 50%; }
  .done .shape.circle { width: 15px; height: 15px; border-radius: 50%; }
  .done .shape.circle::after { transform: rotate(45deg); margin: -5px 0 0 -1.5px; }
  button.mark:not(.done):not(.ranked):hover .shape { border-color: var(--accent-sky); background: var(--accent-sky-soft); }
  /* A done mark under the pointer stays filled (it was turning pale, so a fresh tick looked empty), a shade deeper. */
  button.mark.done:hover .shape { background: var(--accent-sky-deep); border-color: var(--accent-sky-deep); }
  .done .shape { width: 14px; height: 14px; background: var(--accent-sky); border-color: var(--accent-sky); border-radius: 3px; }
  .done .shape::after {
    content: ''; position: absolute; left: 50%; top: 50%; width: 3px; height: 7px; margin: -5px 0 0 -2px;
    border: solid var(--ink-on-fill); border-width: 0 2px 2px 0; transform: rotate(0deg);
  }

  /* Top 3: a bigger sky diamond with the number inside. */
  /* Whole pixels and an even size, so the number sits in the middle (30 Nov: 1 and 2 looked off-centre). */
  .ranked .shape { width: 16px; height: 16px; border: 0; background: var(--accent-sky); border-radius: 3px; }
  .ranked.done .shape { background: var(--accent-sky); border-color: var(--accent-sky); }
  .ranked.done .number { display: none; }
  /* A numbered Top 3 mark under the pointer stays filled, a shade deeper, so the number still reads. */
  button.mark.ranked:hover .shape { background: var(--accent-sky-deep); }
  .number { position: absolute; inset: 0; display: grid; place-items: center; color: var(--ink-on-fill); font: 700 12px/1 var(--font-text); font-variant-numeric: tabular-nums; }

  .time { flex: none; min-width: 44px; white-space: nowrap; text-align: center; padding: 2px 6px; font-size: 12px; color: var(--accent-sky-deep); background: var(--accent-sky-soft); border-radius: var(--radius-chip); font-weight: 700; }
  .went, .moved { flex: none; color: var(--ink-secondary); font-size: 12px; }
  .went { color: var(--accent-sky-deep); font-weight: 600; }
  .moved.often { color: var(--signal-red); }
  .actions { flex: none; display: flex; gap: 2px; }
</style>
