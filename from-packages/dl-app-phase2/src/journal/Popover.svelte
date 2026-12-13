<script lang="ts">
  // A small card that opens under a row (move, tag, Top 3 is full).
  // Clicking outside or Esc closes it.
  import type { Snippet } from 'svelte';
  let { title, onclose, children, width = 300 }: { title: string; onclose: () => void; children: Snippet; width?: number } = $props();

  function outside(node: HTMLElement) {
    const onDown = (event: PointerEvent) => {
      if (!node.contains(event.target as Node)) onclose();
    };
    // Wait a tick so the click that opened it does not close it.
    const timer = setTimeout(() => document.addEventListener('pointerdown', onDown, true));
    // Keys go to the card (so Esc closes only the card), and back to the row after.
    const before = document.activeElement as HTMLElement | null;
    node.focus({ preventScroll: true });
    // Inside a scrolling list: bring the whole card into view.
    requestAnimationFrame(() => node.scrollIntoView?.({ block: 'nearest' }));
    return {
      destroy: () => {
        clearTimeout(timer);
        document.removeEventListener('pointerdown', onDown, true);
        if (before?.isConnected) before.focus({ preventScroll: true });
      },
    };
  }

  function onkeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onclose();
    }
  }
</script>

<div class="pop" style:width="{width}px" use:outside {onkeydown} role="dialog" aria-label={title} tabindex="-1">
  <p class="title label-m">{title}</p>
  {@render children()}
</div>

<style>
  .pop {
    position: absolute;
    right: 8px;
    top: calc(100% + 4px);
    z-index: 20;
    display: grid;
    gap: 4px;
    padding: 12px;
    background: var(--bg-surface);
    border: 1px solid var(--line-soft);
    border-radius: 12px;
    box-shadow: var(--shadow-pop);
    animation: rise var(--motion-fast) ease-out;
  }
  .pop:focus-visible { box-shadow: var(--shadow-pop); }
  .title { margin: 0 4px 4px; }
  @keyframes rise { from { opacity: 0; transform: translateY(-4px); } }
</style>
