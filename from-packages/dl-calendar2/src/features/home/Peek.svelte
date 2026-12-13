<script lang="ts">
  // The peek (level 1, Figma "Home · quick view"): a glass pager under the
  // Home widgets. Its pages come from the modules (the Journal's Timeline,
  // Day, Month, Future, Someday, Routines…); ‹ n/N › flips through them,
  // "Open panel ›" goes up a level to the matching Panel page.
  // `ui.quick` holds the open page as "module:page".
  import { loaded, pageCtx } from '../../boot.svelte';
  import { ui } from '../../state/ui.svelte';

  // Only the open module's pages: the Journal's peek flips through the Journal, the Calendar's through the Calendar.
  const openModule = $derived(ui.quick?.split(':')[0]);
  const pages = $derived(loaded.modules.filter((m) => m.def.id === openModule).flatMap((m) => m.peeks.map((page) => ({ module: m.def.id, page, key: `${m.def.id}:${page.id}` }))));
  const index = $derived(Math.max(0, pages.findIndex((p) => p.key === ui.quick)));
  const current = $derived(pages[index]);

  const flip = (by: number) => (ui.quick = pages[(index + by + pages.length) % pages.length].key);
</script>

{#if ui.quick !== null && current && !ui.adding && !ui.ritual}
  <section class="quick" style:height="{current.page.height ?? 330}px" data-hit aria-label="Quick view · {current.page.name}">
    <header>
      <span class="level" aria-label="Level 1 of 3"><i class="on"></i><i></i><i></i></span>
      <button class="grow" onclick={() => pageCtx.open(current.module, current.page.panel)}>Open panel ›</button>
      <button class="close" onclick={() => (ui.quick = null)}>✕ Close <kbd>Esc</kbd></button>
    </header>

    <div class="body">
      {#key current.key}<current.page.component ctx={pageCtx} id={current.page.id} />{/key}
    </div>

    {#if pages.length > 1}
      <footer>
        <button onclick={() => flip(-1)} aria-label="Previous page">‹</button>
        <span>{index + 1} / {pages.length}</span>
        <button onclick={() => flip(1)} aria-label="Next page">›</button>
      </footer>
    {/if}
  </section>
{/if}

<style>
  .quick {
    position: relative;
    height: 330px;
    display: flex;
    flex-direction: column;
    padding: 12px 18px 12px 20px;
    background: rgb(255 255 255 / 0.94);
    border: 1px solid var(--line-soft);
    border-radius: var(--radius-glass);
    box-shadow: var(--shadow-card);
    animation: rise var(--motion-base) ease-out;
  }
  header { display: flex; align-items: center; gap: 10px; }
  .level { display: flex; gap: 4px; }
  .level i { width: 7px; height: 7px; transform: rotate(45deg); border: 1px solid var(--line-default); background: var(--bg-surface); border-radius: 1px; }
  .level i.on { background: var(--accent-sky); border-color: var(--accent-sky); }
  .grow { height: 28px; padding: 0 12px; border: 1px solid rgb(51 185 238 / 0.6); border-radius: 14px; background: var(--accent-sky-soft); cursor: pointer; font: 600 12px var(--font-text); color: var(--accent-sky-deep); }
  .close { margin-left: auto; display: inline-flex; align-items: center; gap: 8px; height: 28px; padding: 0 8px 0 12px; border: 1px solid var(--line-default); border-radius: 14px; background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-primary); }
  kbd { padding: 2px 5px; border-radius: 5px; background: var(--accent-sky-soft); font: 700 12px/1 var(--font-text); color: var(--accent-sky-deep); }
  .body { flex: 1; min-height: 0; overflow: hidden; padding-top: 12px; }
  footer { display: flex; justify-content: flex-end; align-items: center; gap: 8px; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  footer button { width: 28px; height: 28px; border: 1px solid var(--line-default); border-radius: 14px; background: var(--bg-surface); cursor: pointer; }
  @keyframes rise { from { opacity: 0; transform: translateY(8px); } }
</style>
