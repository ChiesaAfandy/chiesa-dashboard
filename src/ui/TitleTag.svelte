<script lang="ts">
  // The title tag of a card or page: navy, with the offset accent shadow (R2 "Keycap"
  // decision kept the tag from B). A label, not a button (R4b, audit E1): the card
  // itself opens its sheet, so the title is no second way in. The shadow takes the
  // module skin's accent (sky, Focus violet).
  import Icon from './Icon.svelte';
  let { text, mark = 'diamond', size = 'card' }: { text: string; mark?: 'diamond' | 'clock'; size?: 'card' | 'page' } = $props();
</script>

<span class="title-tag {size}">{#if mark === 'clock'}<Icon name="timer" size={18} weight="bold" />{:else}<span class="diamond" aria-hidden="true"></span>{/if}{text}</span>

<style>
  .title-tag {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    padding: 5px 18px 5px 16px;
    color: var(--ink-on-fill);
    background: var(--ink-primary);
    border-radius: 6px 12px 6px 12px;
    box-shadow: 4px 6px 0 var(--action);
    font: 500 19px/1.35 var(--font-title);
    white-space: nowrap;
  }
  .page { font-size: 20px; padding-right: 20px; }
  .diamond { width: 11px; height: 11px; transform: rotate(45deg); border: 1.5px solid currentColor; border-radius: 2px; }
</style>
