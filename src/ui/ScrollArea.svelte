<script lang="ts">
  // A list that scrolls inside a fixed-size container. While the list is
  // short, the footer (the open line) sits right under it; once it is full,
  // the footer stays at the bottom and the list scrolls. A soft fade shows
  // the edge where there is more; the thin scrollbar shows on hover.
  import type { Snippet } from 'svelte';

  let { children, footer }: { children: Snippet; footer?: Snippet } = $props();

  let scroller = $state<HTMLDivElement>();
  let above = $state(false);
  let below = $state(false);

  function measure() {
    if (!scroller) return;
    above = scroller.scrollTop > 2;
    below = scroller.scrollTop + scroller.clientHeight < scroller.scrollHeight - 2;
  }

  $effect(() => {
    if (!scroller) return;
    const resize = new ResizeObserver(measure);
    resize.observe(scroller);
    const content = new MutationObserver(measure);
    content.observe(scroller, { subtree: true, childList: true, characterData: true });
    measure();
    return () => {
      resize.disconnect();
      content.disconnect();
    };
  });
</script>

<div class="area">
  <div class="wrap">
    <div class="scroller" bind:this={scroller} onscroll={measure}>{@render children()}</div>
    {#if above}<div class="fade top"></div>{/if}
    {#if below}<div class="fade bottom"></div>{/if}
  </div>
  {#if footer}<div class="footer">{@render footer()}</div>{/if}
</div>

<style>
  .area { flex: 1; min-height: 0; display: flex; flex-direction: column; }
  .wrap { position: relative; flex: 0 1 auto; min-height: 0; display: flex; }
  .scroller {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    margin-right: -14px;
    padding-right: 14px;
    scrollbar-width: thin;
    scrollbar-color: transparent transparent;
  }
  .scroller:hover { scrollbar-color: color-mix(in srgb, var(--accent-sky) 70%, transparent) transparent; }
  .fade { position: absolute; left: 0; right: 0; height: 28px; pointer-events: none; }
  .fade.top { top: 0; background: linear-gradient(var(--journal-paper), transparent); }
  .fade.bottom { bottom: 0; background: linear-gradient(transparent, var(--journal-paper)); }
  .footer { flex: none; padding-top: var(--space-2); }
</style>
