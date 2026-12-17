<script lang="ts">
  // The hover list (foundation D9's long form, D16; Figma "HL · Hover list", picked 17 Dec): what's
  // behind a count on Home. A sky head with white words (D4's white-on-sky: bold, a thin deep-sky
  // edge), the body by theme (white with a sky edge in light, the tooltip's navy in dark), rows of
  // time · tag · name, then "+N more". Shown only by Tooltips.svelte; nothing in it is clickable.
  import type { HoverRows } from './hoverList';

  let { list }: { list: HoverRows } = $props();
</script>

<div class="list">
  <div class="head">{list.head}</div>
  <div class="rows">
    {#each list.rows as row, n (n)}
      <div class="row">
        <span class="time">{row.when}</span>
        {#if row.outside}<i class="bar" style:--c={row.outside.colour}></i>
        {:else if row.colour}<i class="mark" style:--c={row.colour}></i>
        {:else}<i></i>{/if}
        <span class="name">{row.title}{#if row.outside}<span class="from">&nbsp;· {row.outside.name}</span>{/if}</span>
      </div>
    {/each}
    {#if list.more}<div class="row"><span></span><i></i><span class="more">+{list.more} more</span></div>{/if}
  </div>
</div>

<style>
  .list {
    width: 320px;
    overflow: hidden;
    background: var(--hover-list-body);
    border: 1px solid var(--hover-list-edge);
    border-radius: 8px;
    box-shadow: var(--shadow-pop);
    font: 600 var(--type-label) / 20px var(--font-text);
    color: var(--hover-list-ink);
  }
  .head {
    padding: 6px 12px;
    background: var(--action);
    color: var(--text-on-action);
    font: 800 var(--type-scan) / 20px var(--font-text);
    -webkit-text-stroke: 1px var(--on-sky-edge);
    paint-order: stroke fill;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .rows { display: grid; padding: 8px 12px 10px; }
  .row { display: grid; grid-template-columns: 62px 12px minmax(0, 1fr); align-items: center; column-gap: 8px; }
  .time { color: var(--ink-secondary); font-variant-numeric: tabular-nums; white-space: nowrap; }
  i { justify-self: center; }
  .mark { width: 7px; height: 7px; transform: rotate(45deg); border-radius: 1px; background: var(--c); box-shadow: 0 0 0 1px var(--hover-list-mark-edge); }
  .bar { width: 4px; height: 12px; border-radius: 1px; background: color-mix(in srgb, var(--c), var(--text-strong) var(--tag-lift)); box-shadow: 0 0 0 1px var(--hover-list-mark-edge); }
  .name { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .from { color: var(--ink-secondary); }
  .more { color: var(--accent-sky-deep); }
</style>
