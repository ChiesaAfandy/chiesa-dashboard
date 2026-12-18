<script lang="ts">
  // A centre tool (Search, Capture): drawn over the middle of Home, between
  // the columns and above the dock. It takes no lane, so the peeks and panels
  // on both sides stay open under it (docs/foundation.md).
  import { pageCtx } from '../../boot.svelte';
  import { findPage } from '../../state/modules.svelte';
  import { ui } from '../../state/ui.svelte';

  const found = $derived(ui.tool ? findPage(ui.tool.module, ui.tool.page) : undefined);
</script>

{#if found?.page.panel}
  <div data-surface="tool" data-frame="own" style="display: contents">
    {#key `${found.module.def.id}:${found.page.id}`}<found.page.panel ctx={pageCtx} />{/key}
  </div>
{/if}
