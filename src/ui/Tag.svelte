<script lang="ts">
  // A life-area tag chip: FX · Wo · Tm · Fnb · Me, tinted in its own colour.
  // Colours come from settings (Figma: 20 high, radius 6, fill 10%, border 45%).
  import { tagOf } from '../state/settings.svelte';

  let { tag, faint = false }: { tag: string; faint?: boolean } = $props();
  const info = $derived(tagOf(tag));
</script>

<span class="tag" class:me={tag === 'me'} class:faint style:--tag={info?.color ?? 'var(--ink-secondary)'} title={info?.name ?? tag}>
  {info?.short ?? tag}
</span>

<style>
  .tag {
    flex: none;
    display: inline-flex;
    align-items: center;
    height: 20px;
    padding: 0 8px;
    border-radius: var(--radius-chip);
    color: color-mix(in srgb, var(--tag), var(--text-strong) var(--tag-lift));
    border: 1px solid color-mix(in srgb, var(--tag) 45%, transparent);
    background: color-mix(in srgb, var(--tag) 10%, transparent);
    font: 500 12px/1 var(--font-text);
  }
  .me { background: color-mix(in srgb, var(--tag) 14%, transparent); }
  .faint { opacity: 0.55; }
</style>
