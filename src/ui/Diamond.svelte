<script lang="ts">
  // The diamond: the app's button shape (dock, menu, satellites, marks).
  // The square is turned 45°; what is inside stays upright.
  import type { Snippet } from 'svelte';

  let {
    size = 72,
    tone = 'glass',
    label = '',
    title = '',
    disabled = false,
    onclick,
    children,
  }: {
    /** Width of the whole diamond, corner to corner. */
    size?: number;
    tone?: 'glass' | 'sky' | 'soft' | 'ink' | 'purple' | 'red' | 'lilac';
    /** Small text under the icon. */
    label?: string;
    title?: string;
    disabled?: boolean;
    onclick?: () => void;
    children?: Snippet;
  } = $props();
</script>

<button
  class="diamond {tone}"
  style:--size="{size}px"
  data-hit="diamond"
  aria-label={title || label}
  {title}
  {disabled}
  {onclick}
>
  <span class="content">
    {@render children?.()}
    {#if label}<span class="label-s label">{label}</span>{/if}
  </span>
</button>

<style>
  .diamond {
    position: relative;
    width: var(--size);
    height: var(--size);
    padding: 0;
    border: none;
    background: none;
    cursor: pointer;
    color: var(--ink-primary);
    flex: none;
  }
  /* The turned square. Its side is size ÷ √2 so the corners touch the box. */
  .diamond::before {
    content: '';
    position: absolute;
    inset: 14.65%;
    transform: rotate(45deg);
    border-radius: calc(var(--size) * 0.09);
    background: var(--bg-surface);
    border: 1px solid var(--line-soft);
    box-shadow: var(--shadow-card);
    transition: box-shadow var(--motion-fast), background var(--motion-fast), transform var(--motion-fast);
  }
  .content {
    position: relative;
    display: grid;
    place-items: center;
    gap: 2px;
    height: 100%;
    align-content: center;
  }
  .label { white-space: nowrap; }

  .sky::before { background: var(--accent-sky); border-color: var(--accent-sky); }
  .sky, .ink, .purple, .red { color: var(--ink-on-fill); }
  .soft::before { background: var(--accent-sky-soft); border-color: var(--accent-sky); }
  .ink::before { background: var(--ink-primary); border-color: var(--ink-primary); }
  .purple::before { background: var(--ritual-purple); border-color: var(--ritual-purple); }
  .red::before { background: var(--signal-red); border-color: var(--signal-red); }
  .lilac { color: var(--ritual-deep); }
  .lilac::before { background: var(--ritual-soft); border-color: var(--ritual-purple); }

  .diamond:hover:not(:disabled)::before { box-shadow: var(--shadow-glow); transform: rotate(45deg) translate(-1px, -1px); }
  .diamond:active:not(:disabled)::before { background: var(--accent-sky); border-color: var(--accent-sky-deep); }
  .diamond:focus-visible { box-shadow: none; }
  .diamond:focus-visible::before { box-shadow: var(--focus-ring); }
  .diamond:disabled { cursor: default; color: var(--ink-placeholder); }
</style>
