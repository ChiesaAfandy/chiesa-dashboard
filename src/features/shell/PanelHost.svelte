<script lang="ts">
  // The Panel: a 680 × 770 paper container over the left column. Its tabs are
  // the open module's pages. Each page brings its own content; a page that is
  // not built yet says so. One host per Home side (lane): the Journal's panel
  // on the left can stay open beside the Calendar's on the right.
  import { findPage, pageCtx } from '../../boot.svelte';
  import { ui, type Side } from '../../state/ui.svelte';
  import CloseButton from '../../ui/CloseButton.svelte';

  let { side }: { side: Side } = $props();
  const open = $derived(ui.lanes[side].panel);
  const found = $derived(open ? findPage(open.module, open.page) : undefined);
  const module = $derived(found?.module);
  const page = $derived(found?.page);
</script>

{#if open && module && page?.panel && page.frame === 'own'}
  <div data-surface="panel:{side}" style="display: contents">
    {#key `${module.def.id}:${page.id}`}<page.panel ctx={pageCtx} date={open.date} />{/key}
  </div>
{:else if open && module && page}
  <section class="panel" data-hit data-surface="panel:{side}" aria-label="{module.def.name} · {page.name}" style:view-transition-name="level-{module.def.id}">
    <div class="tabs">
      {#each module.pages as tab}
        <button class="tab" class:active={tab.id === page.id}
          onclick={() => (ui.panel = { module: module.def.id, page: tab.id })}>{tab.name}</button>
      {/each}
      <CloseButton ctx={pageCtx} module={module.def.id} onclick={() => (ui.lanes[side].panel = null)} />
    </div>
    <hr />

    {#if page.panel}
      <page.panel ctx={pageCtx} date={open.date} />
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
    left: var(--zone-edge);
    top: var(--zone-top);
    width: 680px;
    height: var(--zone-panel-height);
    padding: 22px 25px 20px;
    display: flex;
    flex-direction: column;
    gap: 16px;
    background: var(--journal-paper);
    border: 1px solid var(--journal-border);
    border-radius: var(--radius-paper);
    box-shadow: var(--shadow-panel);
    animation: rise var(--motion-base) ease-out;
  }
  /* Figma: tabs 76 × 30, radius 8; Close is a 101 × 30 pill. */
  .tabs { display: flex; gap: 4px; align-items: center; }
  .tab {
    height: 30px;
    padding: 0 12px;
    background: rgb(255 255 255 / 0.92);
    border: 1px solid var(--line-default);
    border-radius: var(--radius-row);
    cursor: pointer;
    font: 600 12px/1 var(--font-text);
    color: var(--ink-secondary);
  }
  .tab { min-width: 76px; }
  .tab:hover { background: var(--accent-sky-soft); border-color: var(--accent-sky); }
  .tab.active { color: var(--ink-on-fill); background: var(--accent-sky); border-color: var(--accent-sky); font-weight: 700; }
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
