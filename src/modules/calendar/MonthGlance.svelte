<script lang="ts">
  // The month as small diamonds (Activity, Figma 121 left): deeper sky = more
  // done that day, ✓ = closed, the picked day ringed. Days to come are faint.
  import DateMark from './DateMark.svelte';
  import { monthCells } from './items';

  let {
    month,
    today,
    counts,
    closed = [],
    picked,
    size = 34,
    onpick,
  }: {
    month: string;
    today: string;
    /** Actions that matter, per day. */
    counts: Record<string, number>;
    closed?: string[];
    picked?: string;
    size?: number;
    onpick: (date: string) => void;
  } = $props();

  const shade = (n = 0) => (n === 0 ? 0 : n < 4 ? 1 : n < 8 ? 2 : n < 11 ? 3 : 4);
</script>

<div class="glance" style:--s="{size}px">
  {#each ['M', 'T', 'W', 'T', 'F', 'S', 'S'] as n, i}<span class="wd" class:sun={i === 6}>{n}</span>{/each}
  {#each monthCells(month) as date (date)}
    {#if date.slice(0, 7) === month}
      <button class="cell" class:later={date > today} onclick={() => onpick(date)} disabled={date > today}>
        <DateMark num={Number(date.slice(8))} {size} picked={date === picked} closed={closed.includes(date)} tight shade={date > today ? 0 : shade(counts[date])} dim={date > today} />
      </button>
    {:else}<span></span>{/if}
  {/each}
</div>
<p class="legend">less {#each [0, 1, 2, 3, 4] as s}<DateMark num="" size={14} shade={s} />{/each} more</p>

<style>
  .glance { display: grid; grid-template-columns: repeat(7, 1fr); justify-items: center; row-gap: 6px; }
  .wd { font: 800 var(--type-label) var(--font-text); color: var(--ink-placeholder); }
  .wd.sun { color: var(--ink-secondary); } /* red only means late (R4c 8); the weekend tint marks Sunday */
  .cell { border: none; background: none; padding: 0; cursor: pointer; }
  .cell:disabled { cursor: default; }
  .legend { display: flex; align-items: center; gap: 4px; margin: 10px 0 0; font: 600 var(--type-label) var(--font-text); color: var(--ink-placeholder); }
</style>
