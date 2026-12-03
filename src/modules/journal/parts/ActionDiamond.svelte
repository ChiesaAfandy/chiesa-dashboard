<script lang="ts">
  // A small diamond button for row actions (move, nest, tag, cancel, edit), with a Phosphor icon and,
  // from 1.2.0, its word under it (rule R-visible, report 28 Nov: no names hidden in tooltips).
  import Icon from '../../../ui/Icon.svelte';
  let { icon, title, label, active = false, onclick }: { icon: string; title: string; label?: string; active?: boolean; onclick: () => void } = $props();
</script>

<button class="act" class:active class:labelled={!!label} {title} aria-label={title} tabindex="-1" onclick={(event) => { event.stopPropagation(); onclick(); }}>
  <span class="d"><span><Icon name={icon} size={16} weight="bold" /></span></span>
  {#if label}<small>{label}</small>{/if}
</button>

<style>
  .act { position: relative; display: grid; justify-items: center; min-width: 28px; padding: 0; border: none; background: none; cursor: pointer; color: var(--ink-secondary); }
  .act.labelled { min-width: 44px; padding: 0 2px; }
  .d { position: relative; width: 28px; height: 28px; }
  .act small { font: 600 12px/1.2 var(--font-text); white-space: nowrap; }
  .d::before {
    content: '';
    position: absolute;
    inset: 4px;
    transform: rotate(45deg);
    background: var(--bg-surface);
    border: 1px solid var(--line-default);
    border-radius: 3px;
    transition: background var(--motion-fast), border-color var(--motion-fast), transform var(--press-out) var(--ease-press);
  }
  .act:active .d::before { transform: rotate(45deg) scale(0.86); transition-duration: var(--press-in); }
  .d > span { position: relative; display: grid; place-items: center; height: 100%; }
  .act:hover .d::before, .active .d::before { background: var(--accent-sky-soft); border-color: var(--accent-sky); }
  .act:hover, .active { color: var(--accent-sky-deep); }
</style>
