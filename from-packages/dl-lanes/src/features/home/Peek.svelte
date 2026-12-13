<script lang="ts">
  // The peek (level 1, Figma "Home · quick view"): a glass pager under the
  // Home widgets. Its pages come from the modules (the Journal's Timeline,
  // Day, Month, Future, Someday, Routines…); ‹ n/N › flips through them,
  // "Open panel ›" goes up a level to the matching Panel page.
  // One per lane: `ui.lanes[side].quick` holds its open page as "module:page".
  import { loaded, pageCtx } from '../../boot.svelte';
  import { ui, type Side } from '../../state/ui.svelte';
  import LevelBar from '../../ui/LevelBar.svelte';

  let { side }: { side: Side } = $props();
  const key = $derived(ui.lanes[side].quick);

  // Only the open module's pages: the Journal's peek flips through the Journal, the Calendar's through the Calendar.
  const openModule = $derived(key?.split(':')[0]);
  const pages = $derived(loaded.modules.filter((m) => m.def.id === openModule).flatMap((m) => m.peeks.map((page) => ({ module: m.def.id, page, key: `${m.def.id}:${page.id}` }))));
  const index = $derived(Math.max(0, pages.findIndex((p) => p.key === key)));
  const current = $derived(pages[index]);

  const go = (to: string) => (ui.quick = to);
  const flip = (by: number) => go(pages[(index + by + pages.length) % pages.length].key);
</script>

{#if key !== null && current && !ui.adding && !ui.ritual}
  <section class="quick" style:height="{current.page.height ?? 330}px" data-hit aria-label="Quick view · {current.page.name}">
    <header>
      <LevelBar ctx={pageCtx} level={1} module={openModule} />
      <button class="close" onclick={() => (ui.lanes[side].quick = null)}>✕ Close <kbd>Esc</kbd></button>
    </header>

    {#if pages.length > 1}
      <nav class="pages" aria-label="Pages">
        {#each pages as p (p.key)}<button class:on={p.key === current.key} onclick={() => go(p.key)}>{p.page.name}</button>{/each}
      </nav>
    {/if}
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
  .close { margin-left: auto; display: inline-flex; align-items: center; gap: 8px; height: 28px; padding: 0 8px 0 12px; border: 1px solid var(--line-default); border-radius: 14px; background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-primary); }
  kbd { padding: 2px 5px; border-radius: 5px; background: var(--accent-sky-soft); font: 700 12px/1 var(--font-text); color: var(--accent-sky-deep); }
  .pages { display: flex; gap: 4px; margin-top: 10px; }
  .pages button { height: 24px; padding: 0 10px; border: none; border-radius: 12px; background: #f4f6fb; cursor: pointer; font: 700 11px var(--font-text); color: var(--ink-secondary); }
  .pages button.on { background: var(--ink-primary); color: var(--ink-on-fill); }
  .body { flex: 1; min-height: 0; overflow: hidden; padding-top: 12px; }
  footer { display: flex; justify-content: flex-end; align-items: center; gap: 8px; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  footer button { width: 28px; height: 28px; border: 1px solid var(--line-default); border-radius: 14px; background: var(--bg-surface); cursor: pointer; }
  @keyframes rise { from { opacity: 0; transform: translateY(8px); } }
</style>
