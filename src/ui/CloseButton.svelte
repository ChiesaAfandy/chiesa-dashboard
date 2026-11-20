<script lang="ts">
  // "Close Esc" (with the x icon) on every sheet and full page (a Keycap button, ui/controls.css).
  // With two sides open, only the one Esc closes next shows the Esc key.
  import type { PageContext } from '../core/modules';
  import Icon from './Icon.svelte';

  let { ctx, module, onclick }: { ctx: PageContext; module: string | undefined; onclick: () => void } = $props();
  const esc = $derived(ctx.view.esc === module);
</script>

<button class="btn small close" {onclick} title={esc ? 'Esc closes this one' : undefined}><Icon name="x" size={13} weight="bold" />Close{#if esc}<kbd>Esc</kbd>{/if}</button>

<style>
  .close { margin-left: auto; }
  .close:has(kbd) { padding-right: 7px; }
</style>
