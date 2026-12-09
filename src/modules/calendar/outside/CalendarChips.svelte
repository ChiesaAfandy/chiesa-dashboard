<script lang="ts">
  // One chip per outside calendar on the Calendar's pages (R12 D14): a click hides that
  // calendar here, another shows it again; remembered. Home follows Show on Home instead.
  // The Journal chip comes first (1.9.0 D): filled, like journal things; it hides the journal's lines here.
  import { change, markOf, outside, refreshOnOpen, setJournalHidden } from './feeds.svelte';
  import { onMount } from 'svelte';
  import { arrowGroup } from '../../../ui/arrowGroup';

  let { large = false }: { large?: boolean } = $props();
  onMount(refreshOnOpen); // opening the Calendar fetches copies older than 5 minutes (D5)
</script>

<span class="chips" class:large use:arrowGroup role="group" aria-label="Calendars shown">
    <button class="chip journal" class:off={outside.journalHidden} aria-pressed={!outside.journalHidden}
      title="{outside.journalHidden ? 'Show' : 'Hide'} the Journal on the Calendar" onclick={() => void setJournalHidden(!outside.journalHidden).catch(() => {})}>
      <i>J</i>Journal
    </button>
    {#each outside.feeds as feed (feed.id)}
      <button class="chip" class:off={feed.hidden} style:--c={feed.colour} aria-pressed={!feed.hidden}
        title="{feed.hidden ? 'Show' : 'Hide'} {feed.name} on the Calendar" onclick={() => void change(feed.id, { hidden: !feed.hidden }).catch(() => {})}>
        <i>{markOf(feed)}</i>{feed.name}
      </button>
    {/each}
  </span>

<style>
  .chips { display: inline-flex; align-items: center; gap: 4px; }
  .chip { display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 10px 0 6px; border: none; border-radius: 16px; background: none; cursor: pointer; font: 700 var(--type-label) var(--font-text); color: var(--ink-primary); transition: background var(--motion-fast), color var(--motion-fast); }
  .chip:hover { background: var(--bg-canvas); }
  .chip:active { transform: scale(var(--press-scale)); transition-duration: var(--press-in); }
  .chip:focus-visible { outline: none; box-shadow: var(--focus-ring); }
  .chip i { display: grid; place-items: center; min-width: 20px; height: 20px; padding: 0 3px; border: 1.5px solid color-mix(in srgb, var(--c), var(--text-strong) var(--tag-lift)); border-radius: var(--radius-chip); background: color-mix(in srgb, var(--c) 14%, var(--bg-surface)); font: 800 var(--type-label)/1 var(--font-text); font-style: normal; color: color-mix(in srgb, var(--c), var(--text-strong) var(--tag-lift)); }
  .journal i { border-color: var(--accent-sky); background: var(--accent-sky); color: var(--ink-on-fill); }
  .chip.off { color: var(--ink-placeholder); text-decoration: line-through; }
  .chip.off i, .journal.off i { border-color: var(--line-strong); background: none; color: var(--ink-placeholder); }
  .large .chip { font-size: var(--type-label); }
</style>
