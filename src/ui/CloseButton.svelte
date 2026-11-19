<script lang="ts">
  // "✕ Close Esc" on a peek or panel. With two sides open, only the one Esc
  // closes next shows the Esc key; the other says just "✕ Close".
  import type { PageContext } from '../core/modules';

  let { ctx, module, onclick }: { ctx: PageContext; module: string | undefined; onclick: () => void } = $props();
  const esc = $derived(ctx.view.esc === module);
</script>

<button class="close" {onclick} title={esc ? 'Esc closes this one' : undefined}>✕ Close{#if esc}<kbd>Esc</kbd>{/if}</button>

<style>
  .close { margin-left: auto; display: inline-flex; align-items: center; gap: 8px; height: 28px; padding: 0 12px; border: 1px solid var(--line-default); border-radius: 14px; background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-primary); white-space: nowrap; }
  .close:has(kbd) { padding-right: 8px; }
  .close:hover { border-color: var(--accent-sky); }
  kbd { padding: 2px 5px; border-radius: 5px; background: var(--accent-sky-soft); font: 700 12px/1 var(--font-text); color: var(--accent-sky-deep); }
</style>
