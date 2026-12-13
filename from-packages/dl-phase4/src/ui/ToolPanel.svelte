<script lang="ts">
  // The glass container of the Tools (Figma "Capture · Panel", "Search ·
  // Panel", "Focus"): an icon and title, a small grey note, Close (Esc), a
  // divider, then the tool. Where it sits is the caller's (`place`).
  import type { Snippet } from 'svelte';
  import Icon from './Icon.svelte';

  let {
    icon,
    title,
    note = '',
    tone = 'glass',
    place,
    onclose,
    children,
  }: {
    icon: string;
    title: string;
    note?: string;
    /** "glass" (white, Capture and Search) or "paper" (Focus, beside the journal). */
    tone?: 'glass' | 'paper';
    /** CSS for left / top / width, e.g. "left: 580px; top: 715px; width: 760px". */
    place: string;
    onclose: () => void;
    children: Snippet;
  } = $props();
</script>

<section class="tool {tone}" style={place} data-hit aria-label={title}>
  <header>
    <span class="icon"><Icon name={icon} size={18} /></span>
    <h2>{title}</h2>
    {#if note}<span class="note label-s">{note}</span>{/if}
    <span class="grow"></span>
    <button class="close" onclick={onclose}>✕ Close <kbd>Esc</kbd></button>
  </header>
  {@render children()}
</section>

<style>
  .tool {
    position: absolute;
    display: flex;
    flex-direction: column;
    padding: 14px 24px 18px;
    background: rgb(255 255 255 / 0.97);
    border: 1px solid var(--line-default);
    border-radius: var(--radius-glass);
    box-shadow: var(--shadow-panel);
    animation: rise var(--motion-base) ease-out;
  }
  .tool.paper { background: var(--journal-paper); border-color: var(--journal-border); }
  header { flex: none; display: flex; align-items: center; gap: 10px; height: 44px; margin-bottom: 14px; border-bottom: 1px solid var(--journal-divider); padding-bottom: 8px; }
  .icon { display: grid; color: var(--accent-sky); }
  h2 { margin: 0; font: 500 21px/1 var(--font-title); color: var(--ink-primary); }
  .note { color: var(--ink-secondary); }
  .grow { flex: 1; }
  .close { height: 30px; padding: 0 6px 0 12px; border: 1px solid var(--line-default); border-radius: 15px; background: var(--bg-surface); cursor: pointer; font: 600 12px var(--font-text); color: var(--ink-primary); }
  .close:hover { border-color: var(--accent-sky); }
  kbd { margin-left: 6px; padding: 1px 6px; border-radius: 6px; background: var(--accent-sky-soft); font: 700 10px var(--font-text); color: var(--accent-sky-deep); }
</style>
