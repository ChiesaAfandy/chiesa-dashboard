<script lang="ts">
  // Close the week has one place: the Book spread (CloseWeekBook) on the Month page. The dock's
  // reminder opens the small version, which lands there.
  import { onMount } from 'svelte';
  import type { RitualProps } from '../../core/modules';

  let { ctx }: RitualProps = $props();
  onMount(() => ctx.openFull('month', ctx.today, 'weekClose'));
</script>
