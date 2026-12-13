<script lang="ts">
  // The red "Not saved" chip, top right: a write to the journal folder failed
  // (disk full, folder gone, file locked). The text is kept in the app and
  // tried again every 30 s. Nothing typed is lost.
  // Safe saves: if the file was changed in another app (Obsidian) before a retry worked,
  // it is never written over. The chip then stops trying and offers Copy my version
  // (the dashboard's text, to paste where you want it) and Drop my version (logged first).
  import { changedText, dropChanged, retryable, safety } from '../../state/safety.svelte';
  import { pageCtx } from '../../boot.svelte';
  import Icon from '../../ui/Icon.svelte';

  let open = $state(false);
  let copied = $state(false);
  const files = $derived(safety.unsaved.map((u) => u.path.split('/').pop()).join(', '));
  const anyChanged = $derived(safety.unsaved.some((u) => u.changed));

  async function copyMine() {
    await navigator.clipboard.writeText(changedText()).catch(() => {});
    copied = true;
  }
</script>

{#if safety.unsaved.length}
  <div class="chip" data-hit role="alert">
    <button class="main" onclick={() => (open = !open)}>
      <span class="dot"></span>Not saved · {safety.unsaved.length} {safety.unsaved.length === 1 ? 'file' : 'files'} · {retryable() ? 'trying again' : 'changed in another app'}
    </button>
    {#if open}
      <div class="more">
        <p>{files}</p>
        <p class="why">{safety.unsaved.at(-1)?.reason}</p>
        {#if retryable()}
          <p class="why">Your changes are kept in the app until the file can be written. Check the disk and the journal folder.</p>
        {/if}
        <div class="actions">
          {#if anyChanged}
            <button class="btn small" onclick={copyMine}><Icon name="copy" size={16} />{copied ? 'Copied' : 'Copy my version'}</button>
            <button class="btn small" onclick={() => { dropChanged(); copied = false; }}>Drop my version</button>
          {/if}
          <button class="btn small" onclick={() => pageCtx.prefs.openFolder('logs')}>Open the log folder</button>
        </div>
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
  .actions { display: flex; flex-wrap: wrap; gap: 8px; }
  .actions .btn { gap: 6px; }
</style>
