<script lang="ts">
  import { showTime } from '../../../core/rules/showtime.svelte';
  // The time line: times on the left, a thin line with a node per item, the
  // text on the right. "now" is sky; the next event is highlighted with how
  // soon it is; Close the day is purple.
  import Mark from '../../../ui/Mark.svelte';
  import Tag from '../../../ui/Tag.svelte';
  import type { TimelineItem } from './timeline';

  let { items, compact = false, detail = false }: { items: TimelineItem[]; compact?: boolean; detail?: boolean } = $props();
  // The full page shows more (report 28 Nov 22.51): the end of a range and how long it lasts, and the
  // lines written under it.
  const length = (from: string, to: string) => {
    const [fh, fm] = from.split('.').map(Number); const [th, tm] = to.split('.').map(Number);
    const m = th * 60 + tm - (fh * 60 + fm);
    return m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60}` : ''}` : `${m} min`;
  };
</script>

<ol class="timeline" class:compact>
  {#each items as item, i (i)}
    <li class="{item.kind}" class:past={item.past} class:waiting={item.waiting} class:next={!!item.soon} class:detail>
      <span class="time">{showTime(item.time)}{#if detail && item.entry?.endTime}<small>to {showTime(item.entry.endTime)}</small>{/if}</span>
      <span class="node"><i></i></span>
      {#if item.kind === 'now'}
        <span class="nowline"></span><span class="soon">now</span>
      {:else}
        <span class="text">
          {#if item.kind === 'mood' || item.kind === 'note' || item.kind === 'moved'}<span class="mark"><Mark mark={item.kind} size={12} /></span>{/if}<span class="words">{item.text}{#if item.kind === 'moved' && item.entry?.link} → {item.entry.link}{/if}</span>
        </span>
        {#if detail && item.entry?.endTime}<span class="len">{length(item.time, item.entry.endTime)}</span>{/if}
        {#if detail && item.entry?.mark === 'task'}<span class="len">task</span>{/if}
        {#if item.soon}<span class="soon">{item.soon}</span>{/if}
        {#if item.kind === 'ritual'}<span class="aside">{item.text.startsWith('Start') ? 'monthly ritual' : item.text === 'Close the day' ? 'evening ritual' : 'weekly ritual'}</span>{/if}
        {#if item.kind === 'reminder'}<span class="aside">reminder</span>{/if}
        {#if item.kind === 'end'}<span class="aside ends">ends</span>{/if}
        {#if item.entry?.tag && item.entry.tag !== 'me' && !compact}<Tag tag={item.entry.tag} faint={item.past && !item.waiting} />{/if}
      {/if}
    </li>
    {#if detail && item.children?.length}
      {#each item.children as child (child.id)}
        <li class="child"><span class="time"></span><span class="node"></span><span class="text"><span class="mark"><Mark mark={child.mark === 'task' ? (child.state === 'done' ? 'done' : 'task') : child.mark} size={11} /></span><span class="words">{child.text}</span></span></li>
      {/each}
    {/if}
  {/each}
</ol>

<style>
  /* The sign sits in its own slot, centred on the line (report 28 Nov 22.33: the note's dash sat low). */
  .mark { flex: none; display: grid; place-items: center; width: 14px; color: var(--ink-secondary); }
  .timeline { position: relative; margin: 0; padding: 0; list-style: none; display: grid; gap: 4px; }
  .timeline::before { content: ''; position: absolute; left: 65px; top: 14px; bottom: 14px; width: 1.5px; background: var(--line-default); }
  li { position: relative; display: flex; align-items: center; gap: 12px; min-height: 28px; padding-right: 8px; border-radius: var(--radius-row); font: 500 15px/1.3 var(--font-text); }
  .compact li { min-height: 30px; }
  .time { width: 62px; flex: none; white-space: nowrap; text-align: right; font: 500 12px var(--font-text); color: var(--ink-secondary); font-variant-numeric: tabular-nums; }
  .node { width: 12px; flex: none; display: grid; place-items: center; }
  .node i { width: 6px; height: 6px; border-radius: 50%; background: var(--ink-secondary); }
  .event .node i { width: 10px; height: 10px; background: var(--bg-surface); border: 1.5px solid var(--ink-primary); }
  .done .node i, .now .node i, .ritual .node i { width: 8px; height: 8px; border-radius: 1.5px; transform: rotate(45deg); }
  .done .node i { background: var(--line-strong); }
  .now .node i { width: 10px; height: 10px; background: var(--accent-sky); }
  .ritual .node i { width: 10px; height: 10px; background: var(--ritual-purple); }
  .mood .node i { background: var(--journal-mood); }
  .end .node i { width: 8px; height: 1.5px; border-radius: 0; background: var(--line-strong); }
  .end .text, .aside.ends { color: var(--ink-secondary); }
  .end { font-size: 14px; }
  .lights .node i { background: var(--bg-surface); border: 1.5px solid var(--line-default); }
  .text { flex: 1; min-width: 0; display: flex; align-items: center; gap: 6px; }
  .words { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .timeline:not(.compact) .words { white-space: normal; overflow-wrap: anywhere; }
  .mood .text { color: var(--journal-mood); }
  .done .text, .moved .text { color: var(--ink-placeholder); }
  .ritual .text { color: var(--ritual-deep); }
  .past.event:not(.waiting) .text { color: var(--ink-secondary); }
  .now .time { color: var(--accent-sky-deep); font-weight: 700; }
  .nowline { flex: 1; height: 1.5px; background: var(--accent-sky); }
  .soon { font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .aside { font: 500 12px var(--font-text); color: var(--ritual-deep); }
  .next { background: var(--accent-sky-soft); }
  .detail { min-height: 34px; }
  .detail .time { width: 62px; display: grid; justify-items: end; line-height: 1.25; }
  .time small { font: 500 12px var(--font-text); color: var(--ink-placeholder); }
  .len { font: 600 12px var(--font-text); color: var(--ink-secondary); white-space: nowrap; }
  .child { min-height: 24px; font-size: 14px; color: var(--ink-secondary); }
  .child .text { padding-left: 4px; }
</style>
