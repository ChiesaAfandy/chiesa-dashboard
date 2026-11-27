<script lang="ts">
  // Close the day has one place since 1.2.0: the Book spread (CloseDayBook), with its diamond in the
  // same spot as on the Day page (decided 28 Nov). Anything that still opens the small panel version
  // (the evening prompt, the dock) lands there.
  import { onMount } from 'svelte';
  import type { RitualProps } from '../../core/modules';

  let { ctx, date }: RitualProps = $props();
  onMount(() => ctx.openFull('day', date ?? ctx.today, 'closeDay'));
</script>
