<script lang="ts">
  // The toast: one dark pill above the dock, with Undo when the action can be taken back.
  import { ui, undoLast } from '../state/ui.svelte';
  import Icon from './Icon.svelte';
  // Commands write "✓ Moved"; the check is drawn as an icon (compass §11 rule 9).
  const done = $derived(ui.toast?.text.startsWith('✓') ?? false);
  const words = $derived(ui.toast?.text.replace(/^✓\s*/, '') ?? '');
</script>

{#if ui.toast}
  <div class="toast label-m" data-hit data-neutral role="status">
    {#if done}<Icon name="check-circle" size={16} weight="fill" />{/if}
    <span>{words}</span>
    {#if ui.toast.action}
      <button class="label-m" onclick={() => { ui.toast?.action?.run(); ui.toast = null; }}>{ui.toast.action.label}</button>
    {/if}
    {#if ui.toast.undo}
      <button class="label-m" onclick={undoLast}>Undo</button>
    {/if}
  </div>
{/if}

<style>
  .toast {
    position: absolute;
    left: 50%;
    bottom: 276px;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    gap: var(--space-3);
    padding: 7px 8px 7px 16px;
    max-width: 640px;
    min-height: 36px;
    color: var(--ink-on-fill);
    background: var(--fill-strong);
    border-radius: var(--radius-toast);
    box-shadow: var(--shadow-pop);
    animation: rise var(--motion-slow) ease-out;
  }
  span { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; padding-right: 8px; }
  button {
    padding: 2px 12px;
    color: var(--ink-on-fill); /* white on the navy pill in both themes (report 26 Nov: the dark sky-soft was unreadable) */
    font-weight: 700;
    background: transparent;
    border: 1px solid var(--accent-sky);
    border-radius: 12px;
    cursor: pointer;
  }
  button:hover { background: var(--accent-sky); color: var(--ink-on-fill); }
  @keyframes rise { from { opacity: 0; transform: translate(-50%, 8px); } }
</style>
