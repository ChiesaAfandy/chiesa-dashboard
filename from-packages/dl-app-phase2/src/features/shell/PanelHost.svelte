<script lang="ts">
  // The Panel: a 680 × 770 paper container over the left column. Its tabs are
  // the open module's pages. Each page brings its own content; a page that is
  // not built yet says so.
  import { loaded, pageCtx } from '../../boot.svelte';
  import { ui } from '../../state/ui.svelte';

  const module = $derived(loaded.modules.find((m) => m.def.id === ui.panel?.module));
  const page = $derived(module?.pages.find((p) => p.id === ui.panel?.page));
</script>

{#if ui.panel && module && page}
  <section class="panel" data-hit aria-label="{module.def.name} · {page.name}">
    <div class="tabs">
      {#each module.pages as tab}
        <button class="tab label-s" class:active={tab.id === page.id}
          onclick={() => (ui.panel = { module: module.def.id, page: tab.id })}>{tab.name}</button>
      {/each}
      <button class="close label-s" onclick={() => (ui.panel = null)}>✕ Close <kbd>Esc</kbd></button>
    </div>
    <hr />

    {#if page.panel}
      <page.panel ctx={pageCtx} date={ui.panel.date} />
    {:else}
      <h1 class="title-l">{page.name}</h1>
      <div class="empty">
        <p class="label-m">{module.def.name} · {page.name} is not built yet</p>
        <p class="label-s">It arrives in a later phase. The menu and the tabs already come from the module list.</p>
      </div>
    {/if}
  </section>
{/if}

<style>
  .panel {
    position: absolute;
    left: 72px;
    top: 24px;
    width: 680px;
    height: 770px;
    padding: 20px 24px;
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
    background: var(--journal-paper);
    border: 1px solid var(--journal-border);
    border-radius: var(--radius-paper);
    box-shadow: var(--shadow-panel);
    animation: rise var(--motion-base) ease-out;
  }
  .tabs { display: flex; gap: var(--space-1); align-items: center; }
  .tab, .close {
    height: 30px;
    padding: 0 12px;
    background: var(--bg-surface);
    border: 1px solid var(--line-default);
    border-radius: var(--radius-row);
    cursor: pointer;
    font-weight: 700;
    color: var(--ink-secondary);
  }
  .tab { min-width: 76px; }
  .tab:hover, .close:hover { background: var(--accent-sky-soft); border-color: var(--accent-sky); }
  .tab.active { color: var(--ink-on-fill); background: var(--accent-sky); border-color: var(--accent-sky); }
  .close { margin-left: auto; border-radius: 15px; color: var(--ink-primary); }
  kbd { margin-left: 6px; font: 500 11px var(--font-text); color: var(--accent-sky-deep); }
  hr { width: 100%; margin: 0; border: none; border-top: 1px solid var(--journal-divider); }
  h1 { margin: 0; }
  .empty {
    display: grid;
    gap: 6px;
    justify-items: center;
    padding: 28px;
    border: 1px dashed var(--line-default);
    border-radius: 12px;
  }
  .empty p { margin: 0; }
  .empty .label-s { color: var(--ink-secondary); }
  @keyframes rise { from { opacity: 0; transform: translateY(8px); } }
</style>
