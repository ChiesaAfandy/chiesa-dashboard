<script lang="ts">
  // The red "Not saved" chip, top right: a write to the journal folder failed
  // (disk full, folder gone, file locked). The text is kept in the app and
  // tried again every 30 s; Retry tries now. Nothing typed is lost.
  import { safety } from '../../state/safety.svelte';
  import { pageCtx } from '../../boot.svelte';

  let open = $state(false);
  const files = $derived(safety.unsaved.map((u) => u.path.split('/').pop()).join(', '));
</script>

{#if safety.unsaved.length}
  <div class="chip" data-hit role="alert">
    <button class="main" onclick={() => (open = !open)}>
      <span class="dot"></span>Not saved · {safety.unsaved.length} {safety.unsaved.length === 1 ? 'file' : 'files'} · trying again
    </button>
    {#if open}
      <div class="more">
        <p>{files}</p>
        <p class="why">{safety.unsaved.at(-1)?.reason}</p>
        <p class="why">Your changes are kept in the app until the file can be written. Check the disk and the journal folder.</p>
        <button onclick={() => pageCtx.prefs.openFolder('logs')}>Open the log folder</button>
      </div>
    {/if}
  </div>
{/if}

<style>
  .chip { position: absolute; right: 40px; top: 200px; z-index: 60; max-width: 420px; }
  .main { display: flex; align-items: center; gap: 8px; height: 34px; padding: 0 16px 0 12px; border: 1px solid var(--signal-red); border-radius: 17px; background: var(--surface-card); cursor: pointer; font: 700 13px var(--font-text); color: var(--signal-red); box-shadow: var(--shadow-card); }
  .dot { width: 9px; height: 9px; transform: rotate(45deg); border-radius: 2px; background: var(--signal-red); }
  .more { margin-top: 8px; padding: 12px 14px; border-radius: 12px; background: var(--surface-card); box-shadow: var(--shadow-pop); }
  .more p { margin: 0 0 6px; font: 600 13px var(--font-text); color: var(--ink-primary); }
  .more .why { font-weight: 500; color: var(--ink-secondary); }
  .more button { height: 28px; padding: 0 12px; border: 1px solid var(--line-default); border-radius: 8px; background: var(--bg-surface); cursor: pointer; font: 600 12px var(--font-text); }
</style>
