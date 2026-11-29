<script lang="ts">
  import Icon from '../../../ui/Icon.svelte';
  // The Someday widget (Book, Routines page): four ideas, shuffled on request.
  import type { PageProps } from '../../../core/modules';
  import WidgetCard from '../parts/WidgetCard.svelte';
  import { someday } from '../lists';

  let { ctx }: PageProps = $props();
  $effect(() => {
    void ctx.ensurePage('someday');
  });
  const ideas = $derived(someday(ctx.page('someday')).ideas);
  let seed = $state(0);
  const shown = $derived([...ideas].sort((a, b) => ((a.line * 7919 + seed) % 97) - ((b.line * 7919 + seed) % 97)).slice(0, 4));
</script>

<WidgetCard icon="cloud" title="Someday">
  {#snippet aside()}{ideas.length} ideas · <button class="shuffle" onclick={() => (seed += 13)}>Shuffle <Icon name="shuffle" size={12} weight="bold" /></button>{/snippet}
  {#each shown as { entry } (entry.id)}
    <div class="row"><span class="text">{entry.text}</span><button class="plan" onclick={() => ctx.openFull('someday')}>Plan it…</button></div>
  {:else}
    <p class="none">No ideas yet.</p>
  {/each}
</WidgetCard>

<style>
  .row { display: flex; align-items: center; gap: 12px; min-height: 44px; font: 500 14px var(--font-text); }
  .text { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  /* The look stays a link; the click area is 32 px tall (30 Nov). */
  .shuffle { position: relative; display: inline-flex; align-items: center; gap: 4px; padding: 0; border: none; background: none; cursor: pointer; font: 600 12px var(--font-text); color: var(--accent-sky-deep); }
  .plan { flex: none; height: 32px; padding: 0 10px; border: 1px solid var(--line-default); border-radius: var(--radius-chip); background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--accent-sky-deep); }
  .plan:hover { border-color: var(--accent-sky); }
  .none { margin: 6px 0; font: 500 13px var(--font-text); color: var(--ink-secondary); }
  .shuffle::after { content: ''; position: absolute; inset: -8px -6px; }
</style>
