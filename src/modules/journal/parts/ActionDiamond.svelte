<script lang="ts">
  // A small diamond button for row actions (Top 3, move, cancel, tag, edit), with a Phosphor icon.
  import Icon from '../../../ui/Icon.svelte';
  let { icon, title, active = false, onclick }: { icon: string; title: string; active?: boolean; onclick: () => void } = $props();
</script>

<button class="act" class:active {title} aria-label={title} tabindex="-1" onclick={(event) => { event.stopPropagation(); onclick(); }}>
  <span><Icon name={icon} size={13} weight="bold" /></span>
</button>

<style>
  .act { position: relative; width: 28px; height: 28px; padding: 0; border: none; background: none; cursor: pointer; color: var(--ink-secondary); }
  .act::before {
    content: '';
    position: absolute;
    inset: 4px;
    transform: rotate(45deg);
    background: var(--bg-surface);
    border: 1px solid var(--line-default);
    border-radius: 3px;
    transition: background var(--motion-fast), border-color var(--motion-fast);
  }
  .act span { position: relative; display: grid; place-items: center; }
  .act:hover::before, .active::before { background: var(--accent-sky-soft); border-color: var(--accent-sky); }
  .act:hover, .active { color: var(--accent-sky-deep); }
</style>
