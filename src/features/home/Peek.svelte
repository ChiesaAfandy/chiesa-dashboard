<script lang="ts">
  import Icon from '../../ui/Icon.svelte';
  // The small sheet (level 1; R3 decision A): floats from its card over what is
  // below it, as tall as its page (or the room there is). Its pages come from the modules (the Journal's Timeline,
  // Day, Month, Future, Someday, Routines…) as tabs; ← → flip through them
  // on the side Esc would close. "Open panel ›" goes up a level to the
  // matching Panel page. With both sides open, "⇄ linked" says they follow
  // each other's day (click to unlink).
  // One per lane: `ui.lanes[side].quick` holds its open page as "module:page".
  import { pageCtx } from '../shell/context.svelte';
  import { loaded } from '../../state/modules.svelte';
  import { ui, type Side } from '../../state/ui.svelte';
  import Tabs from '../../ui/Tabs.svelte';

  /** `room`: how tall it may be (it floats; Home measures the space under or above its card). */
  let { side, room }: { side: Side; room: number } = $props();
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
  <section class="quick" data-surface="peek:{side}" data-skin={key?.split(':')[0]} style:max-height="{Math.max(200, Math.min(current.page.height ?? 330, room))}px" style:view-transition-name="level-{openModule}" data-hit aria-label="Quick view · {current.page.name}">
    <!-- One header row (audit R4c 2): the tabs, then Expand and Close as keys with tooltips. -->
    <header>
      {#if pages.length > 1}
        <Tabs label="Pages" items={pages.map((p) => ({ id: p.key, name: p.page.name }))} value={current.key} onselect={go} />
      {:else}
        <h2 class="name">{current.page.name}</h2>
      {/if}
      <span class="grow"></span>
      {#if pageCtx.linked.applies}
        <button class="btn small icon" aria-pressed={pageCtx.linked.on} onclick={() => pageCtx.linked.toggle()}
          title={pageCtx.linked.on ? 'Linked: both sides follow the day you pick' : 'Link: both sides follow the day you pick'}><Icon name="arrows-left-right" size={14} weight="bold" /></button>
      {/if}
      {#if pageCtx.level.can(2, openModule)}
        <button class="btn small icon" title="Expand" onclick={() => pageCtx.level.go(2, openModule)}><Icon name="arrows-out-simple" size={14} weight="bold" /></button>
      {/if}
      <button class="btn small icon" title={ui.esc === openModule ? 'Close (Esc)' : 'Close'} onclick={() => (ui.lanes[side].quick = null)}><Icon name="x" size={14} weight="bold" /></button>
    </header>
    <div class="body">
      {#key current.key}<current.page.component ctx={pageCtx} id={current.page.id} />{/key}
    </div>

  </section>
{/if}

<style>
  .quick {
    position: relative;
    display: flex;
    flex-direction: column;
    padding: 12px 18px 12px 20px;
    background: var(--surface-card);
    border: 1px solid var(--line-soft);
    border-radius: var(--radius-glass);
    box-shadow: var(--shadow-card);
    animation: rise var(--motion-base) ease-out;
  }
  /* A Journal quick view is paper like the Journal's panels and the Today card (report 30 Nov 01.25: it was blue). */
  .quick[data-skin='journal'] { background: var(--journal-paper); border-color: var(--journal-border); }
  /* As tall as its content, up to its page's height or the room there is (audit R4c 3; Apple HIG popovers). */
  .quick { interpolate-size: allow-keywords; transition: height var(--motion-base) ease-out; }
  header { display: flex; align-items: center; gap: 6px; }
  .grow { flex: 1; }
  .name { margin: 0; font: 600 14px var(--font-title); color: var(--text-strong); }
  .icon { width: 30px; padding: 0; }
  .body { flex: 1 1 auto; min-height: 0; overflow: auto; padding-top: 12px; }
  @keyframes rise { from { opacity: 0; transform: translateY(8px); } }
</style>
