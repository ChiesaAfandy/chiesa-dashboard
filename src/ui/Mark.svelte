<script lang="ts">
  // The journal's signifiers, drawn as one family (compass §11 rule 9; audit I3):
  //   task ◇ · done ◆ · event ○ · note – · mood = · moved › · cancelled ✕ · focus (timer)
  // The characters stay in the Markdown files (that is the journal's notation);
  // on screen they are drawn here, so they look the same in every font.
  import Icon from './Icon.svelte';
  let { mark, size = 14 }: { mark: string; size?: number } = $props();
</script>

<span class="mark {mark}" style:--s="{size}px" aria-hidden="true">
  {#if mark === 'focus'}<Icon name="timer" size={size + 2} weight="bold" />
  {:else if mark === 'moved'}<Icon name="caret-right" size={size} weight="bold" />
  {:else if mark === 'cancelled'}<Icon name="x" size={size} weight="bold" />{/if}
</span>

<style>
  .mark { position: relative; display: inline-grid; place-items: center; width: var(--s); height: var(--s); flex: none; color: currentColor; }
  .task::before, .done::before { content: ''; width: 62%; height: 62%; transform: rotate(45deg); border: 1.6px solid currentColor; border-radius: 1.5px; }
  .done::before { background: currentColor; }
  .event::before { content: ''; width: 70%; height: 70%; border: 1.6px solid currentColor; border-radius: 50%; }
  .note::before { content: ''; width: 70%; height: 1.8px; background: currentColor; border-radius: 1px; }
  .mood::before, .mood::after { content: ''; position: absolute; left: 15%; right: 15%; height: 1.8px; background: currentColor; border-radius: 1px; }
  .mood::before { top: 34%; }
  .mood::after { bottom: 34%; }
</style>
