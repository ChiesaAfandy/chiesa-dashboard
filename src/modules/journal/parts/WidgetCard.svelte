<script lang="ts">
  // A widget in the Book's right column (Figma "Book widget"): a glass card
  // with an icon, a title, a small note on the right and four rows.
  import type { Snippet } from 'svelte';
  import Icon from '../../../ui/Icon.svelte';

  let { icon, title, note, children, aside }: { icon: string; title: string; note?: string; children: Snippet; aside?: Snippet } = $props();
</script>

<section class="widget">
  <header>
    <Icon name={icon} size={20} />
    <h2>{title}</h2>
    <span class="note">{#if aside}{@render aside()}{:else}{note}{/if}</span>
  </header>
  <div class="rows">{@render children()}</div>
</section>

<style>
  .widget { height: 258px; padding: 20px 24px; background: rgb(255 255 255 / 0.92); border: 1px solid var(--line-default); border-radius: var(--radius-glass); box-shadow: var(--shadow-card); }
  header { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; color: var(--ink-primary); }
  h2 { margin: 0; font: 500 21px/1.2 var(--font-title); }
  .note { margin-left: auto; font: 500 12px var(--font-text); color: var(--ink-secondary); }
  .rows { display: grid; gap: 4px; }
</style>
