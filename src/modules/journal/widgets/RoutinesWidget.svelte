<script lang="ts">
  // The Routines widget (Book, Timeline page; 1.2.9): today's reminders and habits, the same chips as
  // the Day page's strip, one tap to tick; a missed habit asks for another day here too.
  import type { PageProps } from '../../../core/modules';
  import TodayStrip from '../parts/TodayStrip.svelte';
  import WidgetCard from '../parts/WidgetCard.svelte';

  let { ctx }: PageProps = $props();
</script>

<WidgetCard icon="repeat" title="Today's routines">
  {#snippet aside()}<button class="open" onclick={() => ctx.openFull('routines')}>Routines ›</button>{/snippet}
  <TodayStrip {ctx} date={ctx.today} bare empty="Nothing to tick today." />
</WidgetCard>

<style>
  /* The look stays a link; the click area is 32 px tall (30 Nov). */
  .open { position: relative; display: inline-flex; align-items: center; gap: 4px; padding: 0; border: none; background: none; cursor: pointer; font: 600 12px var(--font-text); color: var(--accent-sky-deep); }
  .open::after { content: ''; position: absolute; inset: -8px -6px; }
</style>
