<script lang="ts">
  // The Panel: a 680 × 770 paper container over the left column. Its tabs are
  // the open module's pages. Each page brings its own content; a page that is
  // not built yet says so. One host per Home side (lane): the Journal's panel
  // on the left can stay open beside the Calendar's on the right.
  import { pageCtx } from '../../boot.svelte';
  import { findPage } from '../../state/modules.svelte';
  import { ui, type Side } from '../../state/ui.svelte';
  import CloseButton from '../../ui/CloseButton.svelte';
  import Tabs from '../../ui/Tabs.svelte';

  let { side }: { side: Side } = $props();
  const open = $derived(ui.lanes[side].panel);
  const found = $derived(open ? findPage(open.module, open.page) : undefined);
  const module = $derived(found?.module);
  const page = $derived(found?.page);
</script>

{#if open && module && page?.panel && page.frame === 'own'}
  <div data-surface="panel:{side}" data-frame="own" style="display: contents">
    {#key `${module.def.id}:${page.id}`}<page.panel ctx={pageCtx} date={open.date} />{/key}
  </div>
{:else if open && module && page}
  <section class="panel" data-hit data-surface="panel:{side}" aria-label="{module.def.name} · {page.name}" style:view-transition-name="level-{module.def.id}">
    <div class="tabs">
      <Tabs label="{module.def.name} pages" items={module.pages.map((t) => ({ id: t.id, name: t.name }))} value={page.id} onselect={(id) => { ui.panel = { module: module.def.id, page: id }; }} />
      <span class="grow"></span>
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
  .grow { flex: 1; }
  .tabs { display: flex; gap: 4px; align-items: center; }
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
