<script lang="ts">
  // The Calendar's panel (level 2, Figma 119/122): glass, 840 × 834, over the
  // half of Home its widget is on (Settings → Home layout). Top row: the level
  // control (‹ Peek ◆◆◇ Full page ›) and Close. Then the title, ‹ Today ›
  // and the Month · Week · Agenda · Activity tabs.
  import type { Snippet } from 'svelte';
  import type { PageContext } from '../../core/modules';
  import LevelBar from '../../ui/LevelBar.svelte';

  let {
    ctx,
    view,
    title,
    date,
    nav,
    children,
  }: {
    ctx: PageContext;
    view: 'month' | 'week' | 'agenda' | 'activity';
    title: string;
    /** The date the view is on; the tabs keep it when switching. */
    date: string;
    nav?: { back: () => void; today: () => void; next: () => void; atToday: boolean };
    children: Snippet;
  } = $props();

  const VIEWS = [
    { id: 'month', name: 'Month' },
    { id: 'week', name: 'Week' },
    { id: 'agenda', name: 'Agenda' },
    { id: 'activity', name: 'Activity' },
  ] as const;
  const side = $derived(ctx.sideOf('calendar'));
</script>

<section class="calendar" class:right={side === 'right'} data-hit aria-label="Calendar · {view}">
  <div class="top">
    <LevelBar {ctx} level={2} module="calendar" />
    <button class="close" onclick={() => ctx.close('calendar')}>✕ Close <kbd>Esc</kbd></button>
  </div>
  <header>
    <span class="icon" aria-hidden="true"></span>
    <h2>{title}</h2>
    {#if nav}
      <span class="navs">
        <button class="round" onclick={nav.back} aria-label="Before">‹</button>
        <button class="round wide" disabled={nav.atToday} onclick={nav.today}>Today</button>
        <button class="round" onclick={nav.next} aria-label="After">›</button>
      </span>
    {/if}
    <span class="grow"></span>
    <div class="tabs" role="tablist">
      {#each VIEWS as v}
        <button role="tab" aria-selected={v.id === view} class:on={v.id === view} onclick={() => ctx.open('calendar', v.id, date)}>{v.name}</button>
      {/each}
    </div>
  </header>
  <div class="body">{@render children()}</div>
</section>

<style>
  .calendar {
    position: absolute;
    left: 72px;
    top: 24px;
    width: 840px;
    height: 834px;
    display: flex;
    flex-direction: column;
    padding: 0 24px;
    background: rgb(255 255 255 / 0.96);
    border: 1px solid var(--line-default);
    border-radius: var(--radius-glass);
    box-shadow: var(--shadow-panel);
    animation: rise var(--motion-base) ease-out;
  }
  .calendar.right { left: auto; right: 72px; }
  .top { flex: none; display: flex; align-items: center; justify-content: space-between; height: 56px; border-bottom: 1px solid var(--journal-divider); }
  header { flex: none; display: flex; align-items: center; gap: 4px; height: 56px; }
  .navs { display: flex; gap: 4px; margin-left: 14px; }
  .icon { width: 14px; height: 14px; margin: 0 8px 0 4px; transform: rotate(45deg); border: 1.5px solid var(--ink-primary); border-radius: 2px; }
  h2 { margin: 0; font: 500 21px/1 var(--font-title); white-space: nowrap; }
  .grow { flex: 1; }
  .tabs { display: flex; gap: 4px; }
  .tabs button { min-width: 68px; padding: 0 12px; height: 30px; border: 1px solid var(--line-default); border-radius: var(--radius-row); background: rgb(255 255 255 / 0.92); cursor: pointer; font: 600 12px var(--font-text); color: var(--ink-secondary); }
  .tabs button:hover { border-color: var(--accent-sky); background: var(--accent-sky-soft); }
  .tabs button.on { color: var(--ink-on-fill); background: var(--accent-sky); border-color: var(--accent-sky); font-weight: 700; }
  .round { width: 30px; height: 30px; border: 1px solid var(--line-default); border-radius: 15px; background: var(--bg-surface); cursor: pointer; font: 600 15px var(--font-text); color: var(--ink-primary); }
  .round.wide { width: 60px; font-size: 12px; }
  .round:disabled { color: var(--ink-placeholder); cursor: default; }
  .round:hover:not(:disabled) { border-color: var(--accent-sky); background: var(--accent-sky-soft); }
  .close { display: inline-flex; align-items: center; gap: 8px; height: 30px; margin-left: 8px; padding: 0 8px 0 12px; border: 1px solid var(--line-default); border-radius: 15px; background: var(--bg-surface); cursor: pointer; font: 700 12px var(--font-text); color: var(--ink-primary); }
  kbd { padding: 2px 5px; border-radius: 5px; background: var(--accent-sky-soft); font: 700 12px/1 var(--font-text); color: var(--accent-sky-deep); }
  .body { flex: 1; min-height: 0; position: relative; }
  @keyframes rise { from { opacity: 0; transform: translateY(8px); } }
</style>
