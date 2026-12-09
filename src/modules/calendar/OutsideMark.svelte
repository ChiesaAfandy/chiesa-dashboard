<script lang="ts">
  // An outside calendar's mark (R12 D9–D10): its letter in an outlined chip of its colour.
  // Hollow on purpose: journal things are filled, outside things are outlined.
  import type { DateItem } from '../../core/modules';

  let { item, size = 20 }: { item: DateItem; size?: number } = $props();
</script>

{#if item.outside}
  <i class="mark" class:free={item.outside.free} style:--c={item.outside.colour} style:--s="{size}px" title={item.outside.name}>{item.outside.mark}</i>
{/if}

<style>
  .mark { flex: none; display: inline-grid; place-items: center; min-width: var(--s); height: var(--s); padding: 0 3px; border: 1.5px solid color-mix(in srgb, var(--c), var(--text-strong) var(--tag-lift)); border-radius: var(--radius-chip); background: var(--bg-surface); font: 800 var(--type-label)/1 var(--font-text); font-style: normal; color: color-mix(in srgb, var(--c), var(--text-strong) var(--tag-lift)); }
  .mark.free { border-style: dashed; }
</style>
