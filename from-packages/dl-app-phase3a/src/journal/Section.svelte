<script lang="ts">
  // A small heading inside a journal list ("Top 3", "Log", "December").
  import type { Snippet } from 'svelte';
  let { title, note = '', children }: { title: string; note?: string; children?: Snippet } = $props();
</script>

<h2 class="label-m">{title}{#if note}<span>{note}</span>{/if}{@render children?.()}</h2>

<style>
  h2 { display: flex; align-items: baseline; gap: 8px; margin: 14px 4px 4px; color: var(--ink-secondary); }
  h2:first-child { margin-top: 0; }
  span { font-weight: 500; color: var(--ink-placeholder); }
</style>
