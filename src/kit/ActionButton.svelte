<script lang="ts">
  // One action as a quiet 32 px button (rule R-clear, decided 30 Nov, option D): the icon alone when it
  // can't be misread (✓ # ✎ ↑ ↓ ✕), icon + word when it could mean several things. Quiet until hovered;
  // `on` when it applies (Priority 3, On the month). The tooltip names it (title → the Tooltip part).
  import type { Snippet } from 'svelte';
  import Icon from '../ui/Icon.svelte';

  let { icon, word, caret = false, on = false, title, onclick, glyph }: {
    icon?: string;
    word?: string;
    caret?: boolean;
    on?: boolean;
    title: string;
    onclick: () => void;
    /** A drawn glyph instead of an icon (a journal mark, a rank). */
    glyph?: Snippet;
  } = $props();
</script>

<button class="act" class:on class:wide={!!word} {title} aria-label={word ? undefined : title} aria-pressed={on || undefined} tabindex="-1"
  onclick={(event) => { event.stopPropagation(); onclick(); }}>
  <span class="ic">{#if glyph}{@render glyph()}{:else if icon}<Icon name={icon} size={16} weight="bold" />{/if}</span>
  {#if word}<span class="w">{word}</span>{/if}
  {#if caret}<Icon name="caret-down" size={12} weight="bold" />{/if}
</button>

<style>
  .act { flex: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-width: 32px; height: 32px; padding: 0; border: 1px solid transparent; border-radius: var(--radius-button); background: none; cursor: pointer; color: var(--ink-secondary); font: 600 13px/1 var(--font-text); white-space: nowrap; transition: background var(--motion-fast), border-color var(--motion-fast), color var(--motion-fast), transform var(--press-out) var(--ease-press); }
  .act:active { transform: scale(0.94); transition-duration: var(--press-in); }
  .act.wide { padding: 0 10px 0 8px; }
  .act:hover { border-color: var(--line-default); background: var(--bg-surface); color: var(--accent-sky-deep); }
  .act.on { border-color: var(--accent-sky); background: var(--accent-sky-soft); color: var(--accent-sky-deep); }
  .ic { width: 16px; height: 16px; display: grid; place-items: center; }
</style>
