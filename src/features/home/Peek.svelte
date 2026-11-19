<script lang="ts">
  import CloseButton from '../../ui/CloseButton.svelte';
  // The peek (level 1, Figma "Home · quick view"): a glass pager under the
  // Home widgets. Its pages come from the modules (the Journal's Timeline,
  // Day, Month, Future, Someday, Routines…) as tabs; ← → flip through them
  // on the side Esc would close. "Open panel ›" goes up a level to the
  // matching Panel page. With both sides open, "⇄ linked" says they follow
  // each other's day (click to unlink).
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

  function onkeydown(event: KeyboardEvent) {
    if (!key || pages.length < 2 || ui.esc !== openModule || event.ctrlKey || event.altKey || event.metaKey) return;
    const target = event.target as HTMLElement;
    if (target.closest('input, textarea, [contenteditable]')) return; // typing: arrows move the cursor
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      flip(event.key === 'ArrowLeft' ? -1 : 1);
    }
  }
</script>

<svelte:window {onkeydown} />

{#if key !== null && current && !ui.adding && !ui.ritual}
  <section class="quick" data-surface="peek:{side}" data-skin={key?.split(':')[0]} style:flex-basis="{current.page.height ?? 330}px" style:view-transition-name="level-{openModule}" data-hit aria-label="Quick view · {current.page.name}">
    <header>
      <LevelBar ctx={pageCtx} level={1} module={openModule} />
      {#if pageCtx.linked.applies}
        <button class="link" class:off={!pageCtx.linked.on} onclick={() => pageCtx.linked.toggle()}
          title={pageCtx.linked.on ? 'Both sides follow the day you pick · click to unlink' : 'Click to link: both sides follow the day you pick'}>⇄ {pageCtx.linked.on ? 'linked' : 'unlinked'}</button>
      {/if}
      <CloseButton ctx={pageCtx} module={openModule} onclick={() => (ui.lanes[side].quick = null)} />
    </header>

    {#if pages.length > 1}
      <nav class="pages" aria-label="Pages">
        {#each pages as p (p.key)}<button class:on={p.key === current.key} onclick={() => go(p.key)}>{p.page.name}</button>{/each}
        {#if ui.esc === openModule}<span class="keys" aria-hidden="true" title="← → flip the pages">← →</span>{/if}
      </nav>
    {/if}
    <div class="body">
      {#key current.key}<current.page.component ctx={pageCtx} id={current.page.id} />{/key}
    </div>

  </section>
{/if}

<style>
  .quick {
    position: relative;
    /* Its page's height, but it gives way (down to 200) when the column has less room (the Focus card by the clock). */
    flex: 0 1 330px;
    min-height: var(--zone-peek-min);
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
  .pages { display: flex; gap: 4px; margin-top: 10px; }
  .pages button { height: 24px; padding: 0 10px; border: none; border-radius: 12px; background: #f4f6fb; cursor: pointer; font: 700 11px var(--font-text); color: var(--ink-secondary); }
  .keys { margin-left: auto; align-self: center; font: 600 11px var(--font-text); color: var(--ink-placeholder); }
  .pages button.on { background: var(--ink-primary); color: var(--ink-on-fill); }
  .body { flex: 1; min-height: 0; overflow: hidden; padding-top: 12px; }
  .link { height: 24px; padding: 0 10px; border: 1px solid rgb(51 185 238 / 0.5); border-radius: 12px; background: var(--accent-sky-soft); cursor: pointer; font: 700 11px var(--font-text); color: var(--accent-sky-deep); }
  .link.off { border-color: var(--line-default); background: var(--bg-surface); color: var(--ink-secondary); }
  @keyframes rise { from { opacity: 0; transform: translateY(8px); } }
</style>
