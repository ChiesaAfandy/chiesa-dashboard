<script lang="ts">
  // The frame every ritual uses: purple (red when late), a title, the step
  // diamonds, the step's content, and a footer with the buttons.
  import type { Snippet } from 'svelte';

  let {
    title,
    meta = '',
    step = 0,
    steps = 0,
    late = false,
    onclose,
    children,
    footer,
  }: {
    title: string;
    meta?: string;
    /** 1-based; 0 = no step diamonds. */
    step?: number;
    steps?: number;
    late?: boolean;
    onclose: () => void;
    children: Snippet;
    footer: Snippet;
  } = $props();
</script>

<section class="ritual" class:late data-hit aria-label={title}>
  <header>
    <div>
      <h2 class="title-m">{title}</h2>
      {#if meta}<p class="meta label-s">{meta}</p>{/if}
    </div>
    {#if steps > 1}
      <div class="steps" aria-label="Step {step} of {steps}">
        {#each Array(steps) as _, i}<span class="step" class:done={i < step - 1} class:now={i === step - 1}></span>{/each}
        <span class="label-s">{step} of {steps}</span>
      </div>
    {/if}
  </header>
  <div class="body">{@render children()}</div>
  <footer>
    <button class="later label-s" onclick={onclose}>Not now · Esc</button>
    <span class="buttons">{@render footer()}</span>
  </footer>
</section>

<style>
  .ritual {
    --tone: var(--ritual-purple);
    --tone-soft: var(--ritual-soft);
    --tone-deep: var(--ritual-deep);
    position: absolute;
    left: 72px;
    bottom: 280px;
    width: 560px;
    max-height: 560px;
    display: flex;
    flex-direction: column;
    background: var(--journal-paper);
    border: 1.5px solid var(--tone);
    border-radius: var(--radius-paper);
    box-shadow: var(--shadow-panel);
    overflow: hidden;
    animation: rise var(--motion-base) ease-out;
  }
  .late { --tone: var(--signal-red); --tone-soft: var(--signal-red-soft); --tone-deep: var(--signal-red); }
  header { display: flex; align-items: flex-start; justify-content: space-between; gap: 16px; padding: 18px 24px 14px; background: var(--tone-soft); }
  h2 { margin: 0; color: var(--tone-deep); }
  .meta { margin: 2px 0 0; color: var(--ink-secondary); }
  .steps { display: flex; align-items: center; gap: 6px; color: var(--tone-deep); padding-top: 6px; }
  .step { width: 9px; height: 9px; transform: rotate(45deg); border: 1.5px solid var(--tone); border-radius: 2px; }
  .step.done { background: var(--tone); }
  .step.now { background: var(--tone); box-shadow: 0 0 0 3px var(--bg-surface); }
  .body { flex: 1; min-height: 0; overflow-y: auto; padding: 16px 24px; display: grid; gap: 12px; align-content: start; scrollbar-width: thin; }
  footer { display: flex; align-items: center; justify-content: space-between; padding: 12px 24px 16px; border-top: 1px solid var(--journal-divider); }
  .later { padding: 0; border: none; background: none; color: var(--ink-secondary); cursor: pointer; }
  .later:hover { color: var(--ink-primary); }
  .buttons { display: flex; gap: 8px; }
  .buttons :global(button) {
    height: 34px;
    padding: 0 16px;
    border-radius: var(--radius-button);
    border: 1px solid var(--line-default);
    background: var(--bg-surface);
    font: 700 13px var(--font-text);
    color: var(--ink-primary);
    cursor: pointer;
  }
  .buttons :global(button.primary) { color: var(--ink-on-fill); background: var(--tone); border-color: var(--tone); }
  .buttons :global(button:hover) { box-shadow: var(--shadow-card); }
  @keyframes rise { from { opacity: 0; transform: translateY(8px); } }
</style>
