<script lang="ts">
  // Start the month has one place since 1.2.6: the Book spread (MonthStartBook), opened from the
  // Month page's diamond. Anything that still opens the small panel version (the dock's reminder on
  // the 1st) lands there.
  import { onMount } from 'svelte';
  import type { RitualProps } from '../../core/modules';

  let { ctx, date }: RitualProps = $props();
  onMount(() => ctx.openFull('month', date ?? `${ctx.today.slice(0, 7)}-01`, 'monthStart'));
</script>
