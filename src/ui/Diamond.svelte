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
    keycap = false,
    below = false,
    hit = true,
    expanded,
    pressed,
    tabindex,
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
    /** The Keycap edge under the diamond (R2/R3): pressing pushes the key down. */
    keycap?: boolean;
    /** The label sits under the diamond instead of inside (the dock and shelves, R3). */
    below?: boolean;
    /** Clickable through the overlay (false while hidden). */
    hit?: boolean;
    /** For a diamond that opens a menu (Home): aria-expanded. */
    expanded?: boolean;
    /** For a toggle (Hide, Overlay): aria-pressed. */
    pressed?: boolean;
    tabindex?: number;
    onclick?: (event: MouseEvent) => void;
    children?: Snippet;
  } = $props();
</script>

<button
  class="diamond {tone}"
  class:keycap
  class:below
  style:--size="{size}px"
  data-hit={hit ? 'diamond' : undefined}
  aria-expanded={expanded}
  aria-pressed={pressed}
  aria-haspopup={expanded === undefined ? undefined : 'true'}
  tabindex={tabindex}
  aria-label={title || label}
  {title}
  {disabled}
  {onclick}
>
  <span class="content">
    {@render children?.()}
    {#if label && !below}<span class="label-s label">{label}</span>{/if}
  </span>
  {#if label && below}<span class="label-s label under">{label}</span>{/if}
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
    transition: transform var(--press-out) var(--ease-press);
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
  .ink::before { background: var(--fill-strong); border-color: var(--fill-strong); }
  .purple::before { background: var(--ritual-purple); border-color: var(--ritual-purple); }
  .red::before { background: var(--signal-red); border-color: var(--signal-red); }
  .lilac { color: var(--ritual-deep); }
  .lilac::before { background: var(--ritual-soft); border-color: var(--ritual-purple); }

  /* Keycap (Figma R3 · Dock B, measured): sharp corners, a darker copy of the square 3 px lower
     (4 px on big keys) is the key's edge; pressing moves the face onto it. */
  .keycap { isolation: isolate; --edge: max(3px, calc(var(--size) * 0.038)); }
  .keycap::before, .keycap::after { border-radius: 1.5px; }
  .keycap::before { box-shadow: var(--shadow-key); }
  .keycap.sky::before { box-shadow: var(--shadow-key-sky); }
  .keycap::after {
    content: '';
    position: absolute;
    inset: 14.65%;
    z-index: -1;
    transform: translateY(var(--edge)) rotate(45deg);
    background: var(--line-default);
  }
  .keycap.sky::after, .keycap.soft::after { background: var(--action-edge); }
  .keycap.red::after { background: var(--signal-red-deep); }
  .keycap.ink::after { background: var(--ink-deep); }
  .keycap.purple::after { background: var(--ritual-250); }
  .keycap.purple::before { box-shadow: 0 10px 26px color-mix(in srgb, var(--ritual-purple) 38%, transparent); }
  .purple .under { color: var(--ritual-deep); font-weight: 700; }
  .keycap::before { transition: transform var(--press-out) var(--ease-press), box-shadow var(--press-out) var(--ease-press), background var(--motion-fast); }
  .keycap .content { transition: transform var(--press-out) var(--ease-press); }
  /* Pressed: the face sinks onto its edge and its shadow tucks in, the icon and word go with it. */
  .keycap:active:not(:disabled)::before { transform: translateY(var(--edge)) rotate(45deg); box-shadow: 0 1px 2px color-mix(in srgb, var(--shadow-tint) 18%, transparent); transition-duration: var(--press-in); }
  .keycap:active:not(:disabled) .content { transform: translateY(var(--edge)); transition-duration: var(--press-in); }
  .keycap.sky:active:not(:disabled)::before { background: var(--accent-sky); }
  /* A label under the key: 6 px below the face's bottom corner (3 px under the edge), 12 px semibold. */
  .under { position: absolute; left: 50%; top: calc(100% + var(--label-gap, 6px)); transform: translateX(-50%); color: var(--ink-secondary); font-weight: 600; line-height: 16px; }
  .sky .under, .soft .under { color: var(--accent-sky-deep); font-weight: 700; }
  .red .under { color: var(--attention); font-weight: 700; }
  .keycap.red::before { box-shadow: 0 4px 14px color-mix(in srgb, var(--attention) 40%, transparent); }

  /* Hover lifts the face a hair; never while pressed (3 Dec: the hover lift was winning over the
     press, so only the words moved down). */
  .diamond:hover:not(:disabled):not(:active)::before { box-shadow: var(--shadow-glow); transform: rotate(45deg) translate(-1px, -1px); }
  .keycap:hover:not(:disabled):not(:active) .content { transform: translateY(-1px); }
  /* A flat diamond (no edge to sink onto) shrinks a little instead. */
  .diamond:not(.keycap):active:not(:disabled) { transform: scale(0.94); transition-duration: var(--press-in); }
  .diamond:not(.keycap):active:not(:disabled)::before { background: var(--accent-sky); border-color: var(--accent-sky-deep); }
  .diamond:focus-visible { box-shadow: none; }
  /* Keyboard focus (compass §11 rule 13): a ring with a gap, so it shows on sky keys too, and
     specific enough that a keycap's own shadow can't hide it (run-through, 21 Nov). */
  .diamond.diamond:focus-visible::before {
    box-shadow: 0 0 0 2px var(--bg-surface), 0 0 0 5px var(--action, var(--accent-sky));
  }
  .diamond:disabled { cursor: default; color: var(--ink-placeholder); }
</style>
