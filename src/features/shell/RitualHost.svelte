<script lang="ts">
  // Shows the open ritual (Close the day, Quiet days). Rituals come from the
  // modules, like pages do.
  import { pageCtx } from '../../boot.svelte';
  import { loaded } from '../../state/modules.svelte';
  import { ui } from '../../state/ui.svelte';

  const ritual = $derived(
    ui.ritual ? loaded.modules.flatMap((m) => m.rituals).find((r) => r.id === ui.ritual!.id) : undefined,
  );
</script>

{#if ui.ritual && ritual}
  {#key `${ui.ritual.id}:${ui.ritual.date ?? ''}`}
    <ritual.panel ctx={pageCtx} date={ui.ritual.date} dates={ui.ritual.dates} />
  {/key}
{/if}
