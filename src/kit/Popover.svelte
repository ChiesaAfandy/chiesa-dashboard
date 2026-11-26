<script lang="ts">
  import { stageZoom } from '../ui/stage';
  // A small card that opens next to a row (move, tag, Top 3 is full).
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
    // Fixed to the screen, so a scrolling list can't cut it off. It opens
    // under its row, or above it when there is no room below.
    // Screen pixels → stage pixels (the stage is zoomed to fit the monitor).
    const z = stageZoom();
    const anchor = node.parentElement!.getBoundingClientRect();
    node.style.position = 'fixed';
    // Right-aligned to its anchor, unless that runs off the left edge: then left-aligned.
    if (anchor.right / z - 8 - node.offsetWidth < 8) node.style.left = `${Math.max(8, anchor.left / z)}px`;
    else node.style.right = `${(window.innerWidth - anchor.right) / z + 8}px`;
    const height = node.offsetHeight;
    const below = anchor.bottom / z + 4;
    node.style.top = `${below + height > window.innerHeight / z - 16 ? Math.max(16, anchor.top / z - height - 4) : below}px`;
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
    position: fixed;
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
