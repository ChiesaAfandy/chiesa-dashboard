<script lang="ts">
  // A small heading inside a journal list ("Top 3", "Log", "December").
  import type { Snippet } from 'svelte';
  let { title, note = '', children }: { title: string; note?: string; children?: Snippet } = $props();
</script>

<h2>{title}{#if note}<span>{note}</span>{/if}{@render children?.()}</h2>

<style>
  h2 { display: flex; align-items: baseline; gap: 8px; margin: 12px 0 2px; font: 600 13px/1.3 var(--font-text); color: var(--ink-secondary); }
  h2:first-child { margin-top: 0; }
  span { font-weight: 500; color: var(--ink-placeholder); }
</style>
