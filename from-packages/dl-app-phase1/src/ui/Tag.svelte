<script lang="ts">
  // A life-area tag chip: FX · Wo · Tm · Fnb · Me. Colours come from settings.
  import { tagOf } from '../state/settings.svelte';

  let { tag }: { tag: string } = $props();
  const info = $derived(tagOf(tag));
</script>

<span class="tag label-s" style:--tag={info?.color ?? 'var(--ink-secondary)'} title={info?.name ?? tag}>
  {info?.short ?? tag}
</span>

<style>
  .tag {
    flex: none;
    padding: 1px 8px;
    border-radius: var(--radius-chip);
    color: var(--tag);
    border: 1px solid color-mix(in srgb, var(--tag) 45%, transparent);
    background: color-mix(in srgb, var(--tag) 12%, white);
    font-weight: 700;
  }
</style>
