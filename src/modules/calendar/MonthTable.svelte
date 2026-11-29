<script lang="ts">
  import { showTime } from '../../core/rules/showtime.svelte';
  // A month as a table (Figma 119/120): a band with the day names (from the
  // attendance boards), then 6 weeks of cells. Each cell: the diamond date,
  // the first lines of that day, "+n more"; ✓ when the day was closed; today
  // sky with a TODAY chip; the picked day ringed. Click picks, click again opens.
  import { shortDate } from '../../core/rules/time';
  import DateMark from './DateMark.svelte';
  import { monthCells, shortLine, type DayInfo } from './items';

  let {
    month,
    today,
    days,
    picked,
    rowHeight = 90,
    lines = 2,
    onpick,
  }: {
    month: string;
    today: string;
    days: Record<string, DayInfo>;
    picked?: string;
    /** 0 = the six weeks share the height there is (the panel: the last week was cut off, report 30 Nov 01.19). */
    rowHeight?: number;
    lines?: number;
    onpick: (date: string) => void;
  } = $props();

  const NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
</script>

<div class="table" class:fill={!rowHeight} style:--row="{rowHeight}px" role="grid" aria-label="Month">
  {#each NAMES as n, i}<span class="name" class:weekend={i >= 5} class:sat={i === 5} class:sun={i === 6}>{n}</span>{/each}
  {#each monthCells(month) as date, i (date)}
    {@const day = days[date]}
    {@const items = day?.items ?? []}
    {@const other = date.slice(0, 7) !== month}
    <button class="cell" class:other class:weekend={i % 7 >= 5} class:today={date === today} class:picked={date === picked} onclick={() => onpick(date)} title={shortDate(date)}>
      <span class="top">
        <DateMark num={Number(date.slice(8))} today={date === today && !other} closed={!other && day?.closed} dim={other || date < today} size={26} />
        {#if date === today && !other}<span class="chip">TODAY</span>{/if}
      </span>
      {#if !other}
        {#each items.slice(0, lines) as item (item.title + (item.time ?? ''))}
          <span class="line" class:ritual={item.ritual}>
            {#if item.time}<b>{showTime(item.time)}</b>{:else}<i class="task"></i>{/if}<span>{item.time ? item.title : shortLine(item)}</span>
          </span>
        {/each}
        {#if items.length > lines}<span class="more">+{items.length - lines} more</span>{/if}
      {/if}
    </button>
  {/each}
</div>

<style>
  .table { display: grid; grid-template-columns: repeat(7, 1fr); grid-auto-rows: var(--row); grid-template-rows: 28px; border: 1px solid var(--line-soft); border-radius: 12px; overflow: hidden; background: var(--bg-surface); }
  .table.fill { flex: 1 1 auto; min-height: 0; grid-template-rows: 28px repeat(6, minmax(0, 1fr)); grid-auto-rows: auto; }
  .fill .cell { min-height: 0; overflow: hidden; gap: 0; padding-top: 3px; padding-bottom: 2px; }
  .name { display: grid; place-items: center; background: var(--day-head); border-bottom: 1px solid var(--line-soft); font: 800 12px var(--font-text); color: var(--ink-secondary); }
  .name.weekend { background: var(--day-weekend-head); }
  .name.sat { color: var(--day-weekend-text); }
  .name.sun { color: var(--day-weekend-text); } /* like Saturday: red only means late (R4c 8) */
  .cell { display: flex; flex-direction: column; align-items: stretch; gap: 1px; min-width: 0; padding: 4px 8px; border: none; border-left: 1px solid var(--line-soft); border-top: 1px solid var(--line-soft); background: none; cursor: pointer; text-align: left; font: inherit; color: inherit; overflow: hidden; }
  .cell:nth-child(7n + 8) { border-left: none; }
  .cell.weekend { background: var(--day-weekend); }
  .cell.today { background: var(--accent-sky-soft); }
  .cell.picked { box-shadow: inset 0 0 0 2px var(--accent-sky-deep); border-radius: 4px; }
  .cell.other { background: var(--surface-faint); }
  .cell.other :global(.mark) { opacity: 0.45; }
  .cell:hover:not(.other) { background: var(--accent-sky-soft); }
  .top { display: flex; align-items: center; justify-content: space-between; margin: -2px 0 0 -4px; }
  .chip { padding: 1px 6px; border-radius: 4px; background: var(--accent-sky); font: 900 12px/1.5 var(--font-text); color: var(--ink-on-fill); letter-spacing: 0.4px; }
  .line { display: flex; align-items: center; gap: 5px; min-width: 0; font: 600 12px/1.45 var(--font-text); color: var(--ink-primary); }
  .line span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .line b { flex: none; font: 800 12px var(--font-text); color: var(--accent-sky-deep); }
  .line.ritual, .line.ritual b { color: var(--ritual-deep); }
  .task { flex: none; width: 6px; height: 6px; margin: 0 2px; transform: rotate(45deg); border: 1.3px solid var(--ink-secondary); border-radius: 1px; }
  .more { font: 700 12px var(--font-text); color: var(--ink-placeholder); }
</style>
